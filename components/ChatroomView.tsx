import React, { useState, useRef, useEffect } from 'react';
import { Chatroom, Profile } from '../App';
import { SendIcon, CloseIcon, CopyIcon, CheckCircleIcon, UserIcon } from './icons';

interface ChatroomViewProps {
    room: Chatroom;
    currentUserProfile: Profile;
    allUserProfiles: Profile[];
    onSendMessage: (roomId: string, text: string) => void;
    onLeave: () => void;
}

const ChatroomView: React.FC<ChatroomViewProps> = ({ room, currentUserProfile, allUserProfiles, onSendMessage, onLeave }) => {
    const [message, setMessage] = useState('');
    const [isCopied, setIsCopied] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [room.messages]);

    const handleSend = (e: React.FormEvent) => {
        e.preventDefault();
        if (message.trim()) {
            onSendMessage(room.id, message.trim());
            setMessage('');
        }
    };
    
    const handleCopyCode = () => {
        navigator.clipboard.writeText(room.id);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
    };

    return (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-bg-primary/70 backdrop-blur-md page-fade-in">
            <div className="w-full max-w-4xl h-[90vh] max-h-[800px] m-4 rounded-3xl aura-glass shadow-2xl flex flex-col">
                <div className="p-4 border-b border-glass-border flex justify-between items-center flex-shrink-0">
                    <div>
                        <h2 className="text-xl font-bold font-orbitron text-text-primary">{room.name}</h2>
                        <div className="flex items-center gap-2 text-xs text-text-secondary">
                            <span>Code: <span className="font-mono text-accent-primary">{room.id}</span></span>
                            <button onClick={handleCopyCode} className="transition-colors">
                                {isCopied ? <CheckCircleIcon className="w-4 h-4 text-green-400" /> : <CopyIcon className="w-4 h-4 hover:text-text-primary" />}
                            </button>
                        </div>
                    </div>
                    <button onClick={onLeave} className="text-text-secondary hover:text-text-primary transition-colors" aria-label="Close chatroom">
                        <CloseIcon className="w-6 h-6" />
                    </button>
                </div>
                
                <div className="flex-grow flex overflow-hidden">
                    <div className="w-2/3 flex flex-col border-r border-glass-border">
                        <div className="flex-grow p-4 overflow-y-auto custom-scrollbar">
                            <div className="flex flex-col gap-1">
                                {room.messages.map((msg, index) => {
                                    const sender = allUserProfiles.find(p => p.email === msg.senderEmail);
                                    if (msg.senderEmail === 'system') {
                                        return <p key={index} className="text-center text-xs text-text-secondary italic my-2">-- {msg.text} --</p>;
                                    }
                                    const isUser = msg.senderEmail === currentUserProfile.email;
                                    return (
                                        <div key={index} className={`flex items-start gap-3 my-2 ${isUser ? 'justify-end' : ''}`}>
                                            {!isUser && <img src={sender?.picture} alt={sender?.name} className="w-8 h-8 rounded-full object-cover flex-shrink-0"/>}
                                            <div className={`p-3 rounded-xl max-w-md break-words ${isUser ? 'user-message-bubble' : 'partner-message-bubble'}`}>
                                                {!isUser && <p className="font-semibold text-xs text-accent-primary mb-1">{sender?.name}</p>}
                                                <p className="text-sm">{msg.text}</p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                             <div ref={messagesEndRef} />
                        </div>
                        <div className="p-4 border-t border-glass-border bg-bg-secondary/50 flex-shrink-0">
                            <form onSubmit={handleSend} className="flex items-center gap-3">
                                <input
                                    type="text"
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    placeholder="Type a message..."
                                    className="w-full bg-bg-primary/50 pl-4 pr-4 py-2.5 rounded-full text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-accent-primary"
                                />
                                <button type="submit" disabled={!message.trim()} className="p-3 rounded-full bg-accent-primary text-bg-primary disabled:opacity-50 transition-colors transform hover:scale-110">
                                    <SendIcon className="w-5 h-5" />
                                </button>
                            </form>
                        </div>
                    </div>
                    <div className="w-1/3 p-4 overflow-y-auto custom-scrollbar">
                        <h3 className="font-bold text-text-primary mb-4 flex items-center gap-2">
                           <UserIcon className="w-5 h-5" /> Participants ({room.participants.length})
                        </h3>
                        <div className="space-y-3">
                            {room.participants.map(email => {
                                const participant = allUserProfiles.find(p => p.email === email);
                                if (!participant) return null;
                                return (
                                    <div key={email} className="flex items-center gap-3">
                                        <img src={participant.picture} alt={participant.name} className="w-8 h-8 rounded-full object-cover" />
                                        <span className="text-sm text-text-secondary truncate">{participant.name}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ChatroomView;
