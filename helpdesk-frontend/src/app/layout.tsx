import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "College Helpdesk AI Chatbot",
  description: "AI-powered chatbot for university students. Get instant answers about admissions, fees, campus facilities, placements, and more.",
  keywords: ["College", "Helpdesk", "Chatbot", "AI", "University", "Student Support", "FAQ"],
  authors: [{ name: "HelpDesk Team" }],
  icons: {
    icon: "/logo.svg",
  },
  openGraph: {
    title: "College Helpdesk AI Chatbot",
    description: "AI-powered chatbot for university students. Get instant answers to your questions.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
