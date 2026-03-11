const NodeCache = require('node-cache');
const fs = require('fs');
const path = require('path');
const { GoogleGenAI } = require('@google/genai');
const mongoose = require('mongoose');

// Cache for 1 hour
const responseCache = new NodeCache({ stdTTL: 3600, checkperiod: 600 });

// Track requests per minute
let requestCount = 0;
let lastReset = Date.now();
const MAX_REQUESTS_PER_MINUTE = 10;

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const faqsPath = path.join(__dirname, '../data/faqs.json');

// In-memory session store
const sessions = {};

// FAQ Schema (for dynamic FAQs from database)
const faqSchema = new mongoose.Schema({
    question: { type: String, required: true },
    answer: { type: String, required: true },
    category: { type: String, default: 'General' },
    keywords: [String]
}, { timestamps: true });

let FAQ;
try {
    FAQ = mongoose.model('FAQ');
} catch {
    FAQ = mongoose.model('FAQ', faqSchema);
}

// ============================================
// HELPER FUNCTIONS
// ============================================

// Normalize text for comparison
const normalizeText = (text) => {
    return text.toLowerCase().trim().replace(/[?.,!'"()]/g, '');
};


// Lightweight string similarity (Sorensen-Dice coefficient)
const diceCoefficient = (str1, str2) => {
    if (str1 === str2) return 1;
    if (str1.length < 2 || str2.length < 2) return 0;
    
    let bigrams1 = new Map();
    for (let i = 0; i < str1.length - 1; i++) {
        const bigram = str1.slice(i, i + 2);
        bigrams1.set(bigram, (bigrams1.get(bigram) || 0) + 1);
    }
    
    let intersection = 0;
    let total = str1.length - 1 + str2.length - 1;
    
    for (let i = 0; i < str2.length - 1; i++) {
        const bigram = str2.slice(i, i + 2);
        if (bigrams1.has(bigram) && bigrams1.get(bigram) > 0) {
            intersection++;
            bigrams1.set(bigram, bigrams1.get(bigram) - 1);
        }
    }
    return (2.0 * intersection) / total;
};

// Calculate similarity between two strings using logic
const calculateSimilarity = (str1, str2) => {
    const s1 = normalizeText(str1);
    const s2 = normalizeText(str2);
    
    if (s1 === s2) return 1;
    if (s1.includes(s2) || s2.includes(s1)) return 0.95;

    // Use pure Dice Coefficient for string similarity
    const stringSimilarity = diceCoefficient(s1, s2);
    
    // Tokenize strings conceptually
    const tokenize = (text) => text.split(/\s+/);
    const tokens1 = tokenize(s1);
    const tokens2 = tokenize(s2);
    
    // Filter out common stop words
    const stopWords = new Set(['the', 'is', 'a', 'an', 'what', 'where', 'how', 'can', 'i', 'to', 'for', 'of', 'in', 'on', 'and', 'or', 'are', 'was', 'were', 'do', 'does', 'did', 'about', 'with', 'at', 'by', 'from']);
    
    const meaningful1 = tokens1.filter(w => !stopWords.has(w) && w.length > 2);
    const meaningful2 = tokens2.filter(w => !stopWords.has(w) && w.length > 2);
    
    if (meaningful1.length === 0 || meaningful2.length === 0) return stringSimilarity * 0.5;

    let matchCount = 0;
    for (const w1 of meaningful1) {
        let bestWordScore = 0;
        for (const w2 of meaningful2) {
            const wordSimilarity = diceCoefficient(w1, w2);
            if (wordSimilarity > bestWordScore) {
                bestWordScore = wordSimilarity;
            }
        }
        if (bestWordScore > 0.80) { // Slight allowance for stemming/typos
            matchCount += bestWordScore;
        }
    }
    
    const score = matchCount / Math.max(meaningful1.length, 1);
    const finalScore = (score * 0.5) + (stringSimilarity * 0.5); 
    
    return finalScore;
};


// ============================================
// CHECK FAQ SOURCES
// ============================================

// Check static FAQs (from JSON file)

const checkStaticFAQs = (userMessage) => {
    try {
        if (!fs.existsSync(faqsPath)) {
            console.log('⚠️ FAQs file not found at:', faqsPath);
            return null;
        }
        
        const faqsData = JSON.parse(fs.readFileSync(faqsPath, 'utf8'));
        const normalizedMessage = normalizeText(userMessage);
        
        console.log('🔍 Searching FAQs for:', normalizedMessage.substring(0, 50));
        
        let bestMatch = null;
        let bestScore = 0;
        
        // Structure: { domains: [{ name: "...", questions: [{ query, answer }] }] }
        if (faqsData.domains) {
            for (const domain of faqsData.domains) {
                if (domain.questions && Array.isArray(domain.questions)) {
                    for (const faq of domain.questions) {
                        // Support both structures: query/answer AND q/a
                        const question = faq.query || faq.q || faq.question;
                        const answer = faq.answer || faq.a;
                        
                        if (!question || !answer) continue;
                        
                        const score = calculateSimilarity(userMessage, question);
                        
                        if (score > bestScore) {
                            bestScore = score;
                            bestMatch = {
                                question: question,
                                answer: answer,
                                category: domain.name,
                                source: 'static_faq',
                                score: score
                            };
                        }
                    }
                }
            }
        }
        
        console.log(`📚 Searched all FAQs. Best score: ${bestScore.toFixed(2)}`);
        
        if (bestMatch && bestScore > 0.5) {
            console.log(`✅ Found FAQ match: "${bestMatch.question.substring(0, 40)}..."`);
            return bestMatch;
        }
        
        return null;
        
    } catch (error) {
        console.error('Error checking static FAQs:', error);
        return null;
    }
};


// Check dynamic FAQs (from MongoDB)
const checkDynamicFAQs = async (userMessage) => {
    try {
        if (mongoose.connection.readyState !== 1) {
            return null;
        }
        
        const normalizedMessage = normalizeText(userMessage);
        const words = normalizedMessage.split(' ').filter(w => w.length > 2);
        
        // Search using text search or regex
        let faqs = await FAQ.find({
            $or: [
                { question: { $regex: words.join('|'), $options: 'i' } },
                { keywords: { $in: words } }
            ]
        }).limit(5);
        
        if (faqs.length === 0) {
            // Try broader search
            faqs = await FAQ.find({
                $text: { $search: normalizedMessage }
            }).limit(5);
        }
        
        // Find best match
        let bestMatch = null;
        let bestScore = 0;
        
        for (const faq of faqs) {
            const score = calculateSimilarity(userMessage, faq.question);
            
            if (score > bestScore && score > 0.5) {
                bestScore = score;
                bestMatch = {
                    question: faq.question,
                    answer: faq.answer,
                    category: faq.category,
                    source: 'dynamic_faq',
                    score: score
                };
            }
        }
        
        return bestMatch;
    } catch (error) {
        console.error('Error checking dynamic FAQs:', error);
        return null;
    }
};

// ============================================
// MAIN FUNCTIONS
// ============================================

// Get main menu options
const getMainMenu = () => {
    try {
        const faqsData = JSON.parse(fs.readFileSync(faqsPath, 'utf8'));
        return {
            response: "Welcome to Parul University Helpdesk! How can I assist you today?",
            options: faqsData.domains.map((d, index) => ({
                label: d.name,
                value: `DOMAIN_${index}`
            }))
        };
    } catch {
        return {
            response: "Welcome to Parul University Helpdesk! How can I assist you today?",
            options: [{ label: "Ask a Question", value: "ASK" }]
        };
    }
};

// Call Gemini API (only when needed)
const handleGeminiQuery = async (userMessage) => {
    try {
        const prompt = `User Question: ${userMessage}`;
        const result = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                systemInstruction: "You are the official Parul University Helpdesk AI. Answer the User Question accurately based on general knowledge about Indian universities. If the user asks a completely unrelated, nonsense, or non-educational question (e.g., 'write a poem', 'what is the capital of France'), you MUST reply: 'I am a University Helpdesk bot and can only answer questions related to Parul University. How can I help you with your education today?'. DO NOT hallucinate. Keep it extremely concise without emojis. ALWAYS append at the very end: '\n\nFor more info, contact: +91-2668-260300 or email info@paruluniversity.ac.in'",
                temperature: 0.1,
            }
        });

        let answerText = result.text.trim();
        return {
            response: answerText,
            options: [{ label: "Back to Main Menu", value: "MENU" }],
            source: 'gemini_ai'
        };
    } catch (e) {
        console.error("====== GEMINI API ERROR EXCEPTION ======");
        console.error(e);
        console.error("========================================");
        return {
            response: "Sorry, I am having trouble connecting to my knowledge base right now. Please try again or contact +91-2668-260300.",
            options: [{ label: "Return to Menu", value: "MENU" }],
            source: 'error'
        };
    }
};

// ============================================
// MAIN SERVICE FUNCTION
// ============================================

async function getAiResponse(message, sessionId, type = 'text') {
    try {
        // ===== RATE LIMITING =====
        const now = Date.now();
        if (now - lastReset > 60000) {
            requestCount = 0;
            lastReset = now;
        }

        if (requestCount >= MAX_REQUESTS_PER_MINUTE) {
            return {
                response: "⏳ I'm receiving too many requests. Please wait a moment and try again.",
                options: [{ label: "Try Again", value: "MENU" }],
                source: 'rate_limit'
            };
        }

        requestCount++;
        console.log(`\n📩 New request #${requestCount} this minute: "${message.substring(0, 30)}..."`);

        // ===== SESSION MANAGEMENT =====
        if (!sessions[sessionId]) {
            sessions[sessionId] = { state: 'MAIN_MENU' };
        }
        const session = sessions[sessionId];

        // ===== MENU NAVIGATION =====
        if (message === 'MENU' || message.toUpperCase() === 'MENU') {
            session.state = 'MAIN_MENU';
            console.log('🏠 Returning to main menu');
            return getMainMenu();
        }

        // Handle domain selection
        if (message.startsWith('DOMAIN_')) {
            const index = parseInt(message.split('_')[1]);
            const faqsData = JSON.parse(fs.readFileSync(faqsPath, 'utf8'));
            
            if (faqsData.domains[index]) {
                session.state = 'DOMAIN_SELECTED';
                session.selectedDomain = index;
                
                console.log(`📁 Selected domain: ${faqsData.domains[index].name}`);
                
                // Show domain questions as options
                const domainQuestions = faqsData.domains[index].questions || [];
                
                return {
                    response: `You selected: **${faqsData.domains[index].name}**\n\nHere are some common questions:`,
                    options: [
                        ...domainQuestions.slice(0, 4).map((q, i) => ({
                            label: q.q.substring(0, 30) + (q.q.length > 30 ? '...' : ''),
                            value: `Q_${index}_${i}`
                        })),
                        { label: "Back to Menu", value: "MENU" }
                    ]
                };
            }
        }

        // Handle specific question selection
        if (message.startsWith('Q_')) {
            const [_, domainIdx, questionIdx] = message.split('_').map(Number);
            const faqsData = JSON.parse(fs.readFileSync(faqsPath, 'utf8'));
            
            if (faqsData.domains[domainIdx]?.questions[questionIdx]) {
                const faq = faqsData.domains[domainIdx].questions[questionIdx];
                console.log(`✅ Found answer in static FAQs (score: 1.0)`);
                
                return {
                    response: faq.a,
                    options: [
                        { label: "Ask Another Question", value: `DOMAIN_${domainIdx}` },
                        { label: "Main Menu", value: "MENU" }
                    ],
                    source: 'static_faq',
                    score: 1.0
                };
            }
        }

        // ===== STEP 1: CHECK CACHE =====
        const cacheKey = `chat_${normalizeText(message)}`;
        const cached = responseCache.get(cacheKey);

        if (cached) {
            console.log('✅ Found in CACHE');
            return { ...cached, source: 'cache' };
        }

        // ===== STEP 2: CHECK STATIC FAQs (JSON) =====
        const staticMatch = checkStaticFAQs(message);
        if (staticMatch && staticMatch.score > 0.45) {
            console.log(`✅ Found in STATIC FAQs (score: ${staticMatch.score.toFixed(2)})`);
            
            const result = {
                response: staticMatch.answer,
                options: [{ label: "Back to Menu", value: "MENU" }],
                source: 'static_faq'
            };
            
            responseCache.set(cacheKey, result);
            return result;
        }

        // ===== STEP 3: CHECK DYNAMIC FAQs (MONGODB) =====
        const dynamicMatch = await checkDynamicFAQs(message);
        if (dynamicMatch && dynamicMatch.score > 0.45) {
            console.log(`✅ Found in DATABASE FAQs (score: ${dynamicMatch.score.toFixed(2)})`);
            
            const result = {
                response: dynamicMatch.answer,
                options: [{ label: "Back to Menu", value: "MENU" }],
                source: 'dynamic_faq'
            };
            
            responseCache.set(cacheKey, result);
            return result;
        }

        // ===== STEP 4: CALL GEMINI AI =====
        console.log('🤖 No FAQ found. Calling Gemini AI...');
        const result = await handleGeminiQuery(message);
        
        // Cache the AI response
        responseCache.set(cacheKey, result);
        console.log('💾 Cached AI response');
        
        return result;

    } catch (error) {
        console.error('AI Service Error:', error);
        return {
            response: "Sorry, I encountered an error. Please try again or contact +91-2668-260300.",
            options: [{ label: "Return to Menu", value: "MENU" }],
            source: 'error'
        };
    }
}

module.exports = {
    getAiResponse
};