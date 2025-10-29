


import React, { useState, useRef, useEffect } from 'react';
// FIX: The type `LiveSession` is not an exported member of the `@google/genai` package.
import { GoogleGenAI, Part, LiveServerMessage, Modality, Blob as GenAI_Blob } from "@google/genai";
import { SparkleIcon, SendIcon, ImageIcon, CloseIcon, UserIcon, MicrophoneIcon, StopIcon } from './icons';

interface AIMessage {
  role: 'user' | 'model';
  parts: Part[];
}

// --- Audio Helper Functions from @google/genai docs ---
function decode(base64: string) {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
}

async function decodeAudioData(
    data: Uint8Array,
    ctx: AudioContext,
    sampleRate: number,
    numChannels: number,
): Promise<AudioBuffer> {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

    for (let channel = 0; channel < numChannels; channel++) {
        const channelData = buffer.getChannelData(channel);
        for (let i = 0; i < frameCount; i++) {
            channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
        }
    }
    return buffer;
}

function encode(bytes: Uint8Array) {
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
}

function createBlob(data: Float32Array): GenAI_Blob {
    const l = data.length;
    const int16 = new Int16Array(l);
    for (let i = 0; i < l; i++) {
        int16[i] = data[i] * 32768;
    }
    return {
        data: encode(new Uint8Array(int16.buffer)),
        mimeType: 'audio/pcm;rate=16000',
    };
}


const fileToBase64 = (file: File): Promise<string> => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = error => reject(error);
});

const markdownToHtml = (text: string) => {
    let html = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-text-primary">$1</strong>');
    html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
    html = html.replace(/```(\w+)?\n([\s\S]*?)```/gs, '<pre class="bg-bg-primary/50 p-3 rounded-lg my-2 text-sm"><code>$2</code></pre>');
    html = html.replace(/`([^`]+)`/g, '<code class="bg-bg-primary/50 px-1 py-0.5 rounded text-accent-secondary">$1</code>');
    html = html.replace(/^\s*-\s+(.*)/gm, '<li class="ml-4">$1</li>');
    html = html.replace(/<\/li>\n<li/g, '</li><li');
    if (/<li>/.test(html)) {
        html = `<ul class="list-disc pl-5 space-y-1">${html}</ul>`;
    }
    html = html.replace(/\n/g, '<br />');
    return html;
};

const SuperIntelligenceSection: React.FC = () => {
    const [messages, setMessages] = useState<AIMessage[]>([]);
    const [input, setInput] = useState('');
    const [image, setImage] = useState<{ data: string; mimeType: string; } | null>(null);
    const [isThinkingMode, setIsThinkingMode] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [isSessionActive, setIsSessionActive] = useState(false);
    // FIX: Using `any` for the session promise ref since `LiveSession` type is not available for import.
    const sessionPromiseRef = useRef<Promise<any> | null>(null);
    const inputAudioContextRef = useRef<AudioContext | null>(null);
    const outputAudioContextRef = useRef<AudioContext | null>(null);
    const mediaStreamRef = useRef<MediaStream | null>(null);
    const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
    const nextStartTimeRef = useRef<number>(0);
    const outputSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

    const fileInputRef = useRef<HTMLInputElement>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        setMessages([{
            role: 'model',
            parts: [{ text: "Welcome to Super Intelligence. I can analyze content, generate ideas, understand images, and engage in complex reasoning. How can I assist you today?" }]
        }]);
    }, []);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isLoading]);

    const cleanupSession = () => {
        if (sessionPromiseRef.current) {
// FIX: The `session.close()` method should be called without arguments as per Gemini API guidelines.
            sessionPromiseRef.current.then(session => session.close());
            sessionPromiseRef.current = null;
        }
        if (mediaStreamRef.current) {
            mediaStreamRef.current.getTracks().forEach(track => track.stop());
            mediaStreamRef.current = null;
        }
        if (scriptProcessorRef.current) {
            scriptProcessorRef.current.disconnect();
            scriptProcessorRef.current = null;
        }
        if (inputAudioContextRef.current && inputAudioContextRef.current.state !== 'closed') {
            inputAudioContextRef.current.close();
            inputAudioContextRef.current = null;
        }
        if (outputAudioContextRef.current && outputAudioContextRef.current.state !== 'closed') {
            outputAudioContextRef.current.close();
            outputAudioContextRef.current = null;
        }
        outputSourcesRef.current.forEach(source => source.stop());
        outputSourcesRef.current.clear();
        nextStartTimeRef.current = 0;
        setIsSessionActive(false);
        setError(null);
    };

    const stopSession = async () => {
        cleanupSession();
    };
    
    // Cleanup on unmount
    useEffect(() => {
        return () => {
            cleanupSession();
        };
    }, []);

    const startSession = async () => {
        setError(null);
        try {
            const apiKey = process.env.API_KEY; if (!apiKey) throw new Error("API key not found.");
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaStreamRef.current = stream;

            inputAudioContextRef.current = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 16000 });
            outputAudioContextRef.current = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 24000 });
            nextStartTimeRef.current = 0;

            const ai = new GoogleGenAI({ apiKey });
            
            setMessages(prev => [...prev, { role: 'model', parts: [{ text: "Listening... speak now."}]}]);
            
            sessionPromiseRef.current = ai.live.connect({
                model: 'gemini-2.5-flash-native-audio-preview-09-2025',
                callbacks: {
                    onopen: () => {
                        const source = inputAudioContextRef.current!.createMediaStreamSource(stream);
                        scriptProcessorRef.current = inputAudioContextRef.current!.createScriptProcessor(4096, 1, 1);
                        scriptProcessorRef.current.onaudioprocess = (audioProcessingEvent) => {
                            const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
                            const pcmBlob = createBlob(inputData);
                            sessionPromiseRef.current?.then((session) => {
                                session.sendRealtimeInput({ media: pcmBlob });
                            });
                        };
                        source.connect(scriptProcessorRef.current);
                        scriptProcessorRef.current.connect(inputAudioContextRef.current!.destination);
                    },
                    onmessage: async (message: LiveServerMessage) => {
                        const base64EncodedAudioString = message.serverContent?.modelTurn?.parts[0]?.inlineData.data;
                        if (base64EncodedAudioString) {
                            nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputAudioContextRef.current!.currentTime);
                            const audioBuffer = await decodeAudioData(decode(base64EncodedAudioString), outputAudioContextRef.current!, 24000, 1);
                            const source = outputAudioContextRef.current!.createBufferSource();
                            source.buffer = audioBuffer;
                            source.connect(outputAudioContextRef.current!.destination);
                            source.addEventListener('ended', () => { outputSourcesRef.current.delete(source); });
                            source.start(nextStartTimeRef.current);
                            nextStartTimeRef.current += audioBuffer.duration;
                            outputSourcesRef.current.add(source);
                        }
                        if (message.serverContent?.interrupted) {
                            outputSourcesRef.current.forEach(source => { source.stop(); outputSourcesRef.current.delete(source); });
                            nextStartTimeRef.current = 0;
                        }
                    },
                    onerror: (e: ErrorEvent) => {
                        console.error('Session error:', e);
                        setError("A connection error occurred. Please try again.");
                        cleanupSession();
                    },
                    onclose: (e: CloseEvent) => {
                        cleanupSession();
                    },
                },
                config: {
                    responseModalities: [Modality.AUDIO],
                    speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } },
                    systemInstruction: 'You are a friendly and helpful conversational assistant named Ambi.',
                },
            });

            setIsSessionActive(true);

        } catch (err) {
            console.error('Failed to start session:', err);
            setError("Could not access microphone. Please ensure permissions are granted and try again.");
            cleanupSession();
        }
    };


    const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const base64Data = await fileToBase64(file);
            setImage({ data: base64Data, mimeType: file.type });
        }
    };

    const handleSend = async () => {
        if ((!input.trim() && !image) || isLoading || isSessionActive) return;

        const userParts: Part[] = [];
        if (image) {
            userParts.push({ inlineData: { data: image.data, mimeType: image.mimeType } });
        }
        if (input.trim()) {
            userParts.push({ text: input });
        }

        const userMessage: AIMessage = { role: 'user', parts: userParts };
        const newMessages = [...messages, userMessage];
        setMessages(newMessages);
        setInput('');
        setImage(null);
        setIsLoading(true);
        setError(null);

        try {
            const apiKey = process.env.API_KEY;
            if (!apiKey) throw new Error("API key not found.");
            const ai = new GoogleGenAI({ apiKey });

            const modelConfig = isThinkingMode
                ? { model: 'gemini-2.5-pro', config: { thinkingConfig: { thinkingBudget: 32768 } } }
                : { model: 'gemini-2.5-flash', config: {} };

            // Exclude the initial welcome message from the history for better context
            const history = messages.slice(1).map(msg => ({
                role: msg.role,
                parts: msg.parts
            }));

            const response = await ai.models.generateContent({
                model: modelConfig.model,
                contents: [...history, { role: 'user', parts: userParts }],
                ...modelConfig.config,
            });

            setMessages(prev => [...prev, { role: 'model', parts: [{ text: response.text }] }]);
        } catch (err) {
            console.error(err);
            setError("An error occurred while processing your request. Please check your configuration and try again.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <section id="ai-tools" className="py-20 sm:py-28">
            <div className="container mx-auto px-4">
                <div className="max-w-4xl mx-auto h-[80vh] min-h-[700px] max-h-[900px] rounded-3xl aura-glass shadow-2xl flex flex-col" style={{ boxShadow: '0 25px 50px -12px var(--glow-secondary)' }}>
                    <div className="p-4 border-b border-glass-border text-center">
                        <h1 className="text-3xl font-bold font-orbitron text-text-primary">Super Intelligence</h1>
                        <p className="text-sm text-text-secondary">Your unified AI workspace for complex tasks.</p>
                    </div>
                    
                    <div className="flex-grow p-4 overflow-y-auto custom-scrollbar">
                        <div className="space-y-6">
                            {messages.map((msg, index) => (
                                <div key={index} className={`flex gap-4 items-start ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    {msg.role === 'model' && <div className="w-8 h-8 flex-shrink-0 rounded-full bg-accent-secondary/20 flex items-center justify-center"><SparkleIcon className="w-5 h-5 text-accent-secondary"/></div>}
                                    <div className={`p-4 rounded-xl text-sm max-w-lg ${msg.role === 'user' ? 'ai-chat-bubble-user' : 'ai-chat-bubble-ai'}`}>
                                        {msg.parts.map((part, partIndex) => {
                                            if ('text' in part && part.text) {
                                                return <div key={partIndex} dangerouslySetInnerHTML={{ __html: markdownToHtml(part.text) }} />;
                                            }
                                            if ('inlineData' in part && part.inlineData) {
                                                return <img key={partIndex} src={`data:${part.inlineData.mimeType};base64,${part.inlineData.data}`} alt="User upload" className="rounded-lg max-w-full h-auto mt-2" />;
                                            }
                                            return null;
                                        })}
                                    </div>
                                    {msg.role === 'user' && <div className="w-8 h-8 flex-shrink-0 rounded-full bg-accent-primary/20 flex items-center justify-center"><UserIcon className="w-5 h-5 text-accent-primary"/></div>}
                                </div>
                            ))}
                            {isLoading && (
                                <div className="flex gap-4 items-start justify-start">
                                    <div className="w-8 h-8 flex-shrink-0 rounded-full bg-accent-secondary/20 flex items-center justify-center"><SparkleIcon className="w-5 h-5 text-accent-secondary animate-spin"/></div>
                                    <div className="p-4 rounded-xl ai-chat-bubble-ai flex items-center space-x-2">
                                        <span className="w-2 h-2 bg-text-secondary rounded-full animate-pulse"></span>
                                        <span className="w-2 h-2 bg-text-secondary rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></span>
                                        <span className="w-2 h-2 bg-text-secondary rounded-full animate-pulse" style={{animationDelay: '0.4s'}}></span>
                                    </div>
                                </div>
                            )}
                            {error && <div className="p-4 rounded-lg bg-red-500/10 text-red-400 text-sm text-center">{error}</div>}
                            <div ref={messagesEndRef} />
                        </div>
                    </div>

                    <div className="p-4 border-t border-glass-border bg-bg-secondary/50">
                        {image && (
                            <div className="relative w-24 h-24 mb-2 p-1 border border-glass-border rounded-lg">
                                <img src={`data:${image.mimeType};base64,${image.data}`} className="w-full h-full object-cover rounded"/>
                                <button onClick={() => setImage(null)} className="absolute -top-2 -right-2 bg-bg-primary rounded-full p-1"><CloseIcon className="w-4 h-4"/></button>
                            </div>
                        )}
                        <div className="flex items-end gap-2">
                            <input type="file" accept="image/*" onChange={handleImageChange} ref={fileInputRef} className="hidden" />
                            <button onClick={() => fileInputRef.current?.click()} disabled={isSessionActive} className="p-3 rounded-lg bg-bg-primary/50 hover:bg-accent-primary/20 text-text-secondary hover:text-accent-primary transition-colors disabled:opacity-50"><ImageIcon className="w-5 h-5"/></button>
                            <button onClick={isSessionActive ? stopSession : startSession} className={`p-3 rounded-lg transition-colors ${isSessionActive ? 'bg-red-500/20 text-red-400' : 'bg-bg-primary/50 hover:bg-accent-primary/20 text-text-secondary hover:text-accent-primary'}`}>
                                {isSessionActive ? <StopIcon className="w-5 h-5 text-red-500" /> : <MicrophoneIcon className="w-5 h-5"/>}
                            </button>
                            <textarea
                                value={input}
                                onChange={e => setInput(e.target.value)}
                                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                                placeholder={isSessionActive ? "Voice session active..." : "Ask Super Intelligence..."}
                                rows={1}
                                disabled={isSessionActive}
                                className="w-full flex-grow px-4 py-2.5 bg-bg-primary/50 border border-transparent rounded-lg text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-accent-primary transition-all resize-none disabled:opacity-50"
                                style={{ height: 'auto', minHeight: '46px', maxHeight: '150px' }}
                                onInput={e => {
                                    const target = e.target as HTMLTextAreaElement;
                                    target.style.height = 'auto';
                                    target.style.height = `${target.scrollHeight}px`;
                                }}
                            />
                             <button onClick={handleSend} disabled={isLoading || isSessionActive || (!input.trim() && !image)} className="p-3 rounded-lg bg-accent-primary text-bg-primary disabled:opacity-50 transition-colors transform hover:scale-110"><SendIcon className="w-5 h-5"/></button>
                        </div>
                        <div className="flex justify-end items-center mt-3">
                            <label htmlFor="thinking-mode" className="flex items-center gap-2 cursor-pointer text-sm font-semibold text-text-secondary">
                                <SparkleIcon className={`w-4 h-4 transition-colors ${isThinkingMode ? 'text-accent-secondary' : ''}`} />
                                Thinking Mode
                                <div className="relative">
                                    <input type="checkbox" id="thinking-mode" checked={isThinkingMode} onChange={e => setIsThinkingMode(e.target.checked)} className="sr-only"/>
                                    <div className="w-10 h-5 bg-bg-primary/50 rounded-full"></div>
                                    <div className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-all duration-300 ${isThinkingMode ? 'transform translate-x-5 bg-accent-secondary' : ''}`}></div>
                                </div>
                            </label>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default SuperIntelligenceSection;
