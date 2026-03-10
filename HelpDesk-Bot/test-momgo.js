const mongoose = require('mongoose');
require('dotenv').config();

console.log('Testing connection...');
console.log('URI:', process.env.MONGODB_URI);

mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log('✅ Connected!');
        process.exit(0);
    })
    .catch((err) => {
        console.log('❌ Error:', err.message);
        process.exit(1);
    });