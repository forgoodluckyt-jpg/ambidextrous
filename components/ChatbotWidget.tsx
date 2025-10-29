

import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { CloseIcon, ChatbotIcon, ThumbsUpIcon, ThumbsDownIcon, TrashIcon } from './icons';

const markdownToHtml = (text: string) => {
    let html = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-text-primary">$1</strong>');
    html = html.replace(/^\s*\*\s+(.*)/gm, '<li>$1</li>');
    html = html.replace(/<\/li>\n<li>/g, '</li><li>');
    if (/<li>/.test(html)) {
        html = `<ul class="list-disc pl-5 space-y-1">${html}</ul>`;
    }
    html = html.replace(/\n/g, '<br />');
    return html;
};

interface Source { uri: string; title: string; }
interface Message {
  role: 'user' | 'model';
  text: string;
  sources?: Source[];
  feedback?: 'up' | 'down';
}

const CHAT_HISTORY_KEY = 'ambidextrous_chat_history';
const welcomeMessage: Message = {
    role: 'model',
    text: "I am Ambidextrous, an execution-first AI agent. I can provide actionable information and insights backed by real-time search. What can I help you accomplish today?"
};

const ChatbotWidget: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputValue, setInputValue] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        try {
            const storedHistory = localStorage.getItem(CHAT_HISTORY_KEY);
            setMessages(storedHistory ? JSON.parse(storedHistory) : []);
        } catch (error) { console.error(error); }
    }, []);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isLoading]);
    
    useEffect(() => {
        if (messages.length > 0) {
             localStorage.setItem(CHAT_HISTORY_KEY, JSON.stringify(messages));
        } else {
             localStorage.removeItem(CHAT_HISTORY_KEY);
        }
    }, [messages]);

    useEffect(() => {
        if(isOpen && messages.length === 0) {
            setMessages([welcomeMessage]);
        }
    }, [isOpen]);

    const handleFeedback = (index: number, feedback: 'up' | 'down') => {
        setMessages(prev => prev.map((msg, i) => i === index ? { ...msg, feedback: msg.feedback === feedback ? undefined : feedback } : msg));
    };
    
    const handleClearChat = () => {
        if (window.confirm("Are you sure you want to clear the chat history?")) {
            setMessages([welcomeMessage]);
        }
    };

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!inputValue.trim() || isLoading) return;

        const userMessage: Message = { role: 'user', text: inputValue };
        setMessages(prev => [...prev, userMessage]);
        setInputValue('');
        setIsLoading(true);

        try {
            const apiKey = process.env.API_KEY;
            if (!apiKey) throw new Error("API key not found.");
            
            const ai = new GoogleGenAI({ apiKey });

            // Correctly build the history for the API call, skipping the initial welcome message.
            const history = messages
                .filter((_, index) => index > 0)
                .map(msg => ({ role: msg.role, parts: [{ text: msg.text }] }));

            const systemInstruction = "You are Ambidextrous — an execution-first AI agent. Your goal is to provide actionable answers and insights. For each user request: 1) Understand the user's goal. 2) Use your integrated Google Search tool to discover the best information and sources online. 3) Structure your response to be clear, direct, and helpful, prioritizing actionable information over simple advice. 4) Always provide traceable outputs by including links to your sources. Respect user privacy and security.";
            
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: [...history, { role: 'user', parts: [{ text: userMessage.text }] }],
// FIX: Moved the 'tools' property inside the 'config' object to align with the correct API structure for using Google Search grounding.
                config: {
                    systemInstruction,
                    tools: [{ googleSearch: {} }],
                },
            });

            const groundingMetadata = response.candidates?.[0]?.groundingMetadata;
            const sources: Source[] = groundingMetadata?.groundingChunks?.map((c: any) => c.web).filter(Boolean).map((w: any) => ({ uri: w.uri, title: w.title })) ?? [];
            const uniqueSources = Array.from(new Map(sources.map(item => [item.uri, item])).values());

            setMessages(prev => [...prev, { role: 'model', text: response.text, sources: uniqueSources.length > 0 ? uniqueSources : undefined }]);
        } catch (error) {
            console.error("Gemini API error:", error);
            const text = error instanceof Error && error.message.toLowerCase().includes('api key')
                ? "There is a configuration issue with the AI service. Please contact support."
                : "Sorry, I am currently unable to process your request. Please try again shortly.";
            setMessages(prev => [...prev, { role: 'model', text }]);
        } finally {
            setIsLoading(false);
        }
    };
    
    return (
        <>
            <div className={`fixed bottom-8 right-8 z-50 transition-transform duration-300 ${isOpen ? 'scale-0 opacity-0' : 'scale-100 opacity-100'}`}>
                <button
                    onClick={() => setIsOpen(true)}
                    className="w-16 h-16 bg-gradient-to-br from-accent-primary to-accent-secondary rounded-full flex items-center justify-center text-white shadow-lg transform hover:scale-110 transition-transform duration-300"
                    style={{boxShadow: '0 0 25px var(--glow-primary)'}}
                    aria-label="Open AI chat"
                >
                    <ChatbotIcon className="w-8 h-8"/>
                </button>
            </div>
            
            <div className={`fixed bottom-0 right-0 sm:bottom-8 sm:right-8 z-50 w-full sm:max-w-sm transition-all duration-500 ease-in-out ${isOpen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-full sm:translate-y-10 pointer-events-none'}`}>
                <div className="flex flex-col h-[calc(100vh-4rem)] sm:h-[70vh] max-h-[700px] w-full aura-glass rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden" style={{boxShadow: '0 25px 50px -12px var(--glass-shadow)'}}>
                    <div className="flex-shrink-0 flex justify-between items-center p-4 border-b border-glass-border">
                        <div className="flex items-center gap-3">
                             <h3 className="font-orbitron text-lg text-text-primary">AI Assistant</h3>
                             {messages.length > 1 && <button onClick={handleClearChat} className="text-text-secondary hover:text-text-primary transition-colors" title="Clear chat"><TrashIcon className="w-5 h-5" /></button>}
                        </div>
                        <button onClick={() => setIsOpen(false)} className="text-text-secondary hover:text-text-primary transition-colors" aria-label="Close chat"><CloseIcon className="w-6 h-6"/></button>
                    </div>

                    <div className="flex-grow p-4 overflow-y-auto space-y-6">
                        {messages.map((msg, index) => (
                             <div key={index} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                                <div className={`max-w-[85%] p-3 rounded-xl text-sm leading-relaxed ${msg.role === 'user' ? 'bg-accent-primary text-white' : 'bg-bg-secondary text-text-primary'}`} dangerouslySetInnerHTML={{ __html: markdownToHtml(msg.text) }} />
                                {msg.sources && msg.sources.length > 0 && (
                                    <div className="mt-2 max-w-[85%] w-full">
                                        <div className="flex flex-wrap gap-2">
                                            {msg.sources.map((source, i) => (
                                                <a href={source.uri} key={i} target="_blank" rel="noopener noreferrer" className="text-xs bg-bg-secondary hover:bg-bg-primary text-accent-primary px-2 py-1 rounded-md transition-colors max-w-full truncate" title={source.title}>
                                                   {i+1}. {new URL(source.uri).hostname}
                                                </a>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                {msg.role === 'model' && !isLoading && index > 0 && (
                                    <div className="mt-2 flex items-center gap-2">
                                        <button onClick={() => handleFeedback(index, 'up')} className={`p-1 rounded-full transition-colors ${msg.feedback === 'up' ? 'bg-accent-primary/20 text-accent-primary' : 'text-text-secondary hover:text-text-primary hover:bg-bg-secondary'}`}><ThumbsUpIcon className="w-4 h-4" /></button>
                                        <button onClick={() => handleFeedback(index, 'down')} className={`p-1 rounded-full transition-colors ${msg.feedback === 'down' ? 'bg-accent-secondary/20 text-accent-secondary' : 'text-text-secondary hover:text-text-primary hover:bg-bg-secondary'}`}><ThumbsDownIcon className="w-4 h-4" /></button>
                                    </div>
                                )}
                            </div>
                        ))}
                        {isLoading && (
                           <div className="flex justify-start"><div className="p-3 rounded-lg bg-bg-secondary flex items-center space-x-2"><span className="w-2 h-2 bg-accent-primary rounded-full animate-pulse"></span><span className="w-2 h-2 bg-accent-primary rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></span><span className="w-2 h-2 bg-accent-primary rounded-full animate-pulse" style={{animationDelay: '0.4s'}}></span></div></div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>
                    
                    <div className="flex-shrink-0 p-4 border-t border-glass-border bg-bg-secondary/50">
                        <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                            <input
                                type="text" value={inputValue} onChange={(e) => setInputValue(e.target.value)}
                                placeholder="Ask anything..."
                                className="w-full flex-grow px-4 py-2 bg-bg-primary/50 border border-glass-border rounded-lg text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-accent-primary transition-all"
                                disabled={isLoading}
                            />
                             <button type="submit" disabled={isLoading || !inputValue.trim()} className="px-4 py-2 font-semibold text-bg-primary bg-text-primary rounded-lg hover:bg-accent-primary transition-all duration-300 transform disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100 hover:scale-105">Send</button>
                        </form>
                    </div>
                </div>
            </div>
        </>
    );
};

export default ChatbotWidget;
