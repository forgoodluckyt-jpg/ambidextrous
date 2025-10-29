import React, { useState } from 'react';
import { UsersIcon, CloseIcon } from './icons';

interface ChatroomWidgetProps {
    onCreateRoom: () => void;
    onJoinRoom: (roomId: string) => void;
}

const ChatroomWidget: React.FC<ChatroomWidgetProps> = ({ onCreateRoom, onJoinRoom }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [joinCode, setJoinCode] = useState('');

    const handleJoinSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (joinCode.trim()) {
            onJoinRoom(joinCode.trim().toUpperCase());
            setIsModalOpen(false);
            setJoinCode('');
        }
    };

    return (
        <>
            <div className="fixed top-28 left-8 lg:left-[17rem] z-50">
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="w-16 h-16 bg-gradient-to-br from-accent-primary to-accent-secondary rounded-full flex items-center justify-center text-white shadow-lg transform hover:scale-110 transition-transform duration-300"
                    style={{ boxShadow: '0 0 25px var(--glow-primary)' }}
                    aria-label="Open Chatrooms"
                >
                    <UsersIcon className="w-8 h-8" />
                </button>
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-bg-primary/70 backdrop-blur-md page-fade-in">
                    <div className="relative w-full max-w-sm m-4 p-8 rounded-3xl aura-glass">
                        <button onClick={() => setIsModalOpen(false)} className="absolute top-4 right-4 text-text-secondary hover:text-text-primary transition-colors z-10" aria-label="Close modal">
                            <CloseIcon className="w-6 h-6" />
                        </button>

                        <h3 className="text-2xl font-bold font-orbitron text-center text-text-primary">Chat Rooms</h3>
                        <p className="mt-2 text-center text-text-secondary">Create a public room or join one with a code.</p>
                        <p className="mt-1 text-center text-xs text-text-secondary/70 italic">Rooms are public and can be joined by anyone with the code <strong className="text-text-secondary">using this browser</strong>.</p>
                        
                        <button 
                            onClick={() => { onCreateRoom(); setIsModalOpen(false); }}
                            className="w-full mt-6 py-3 font-semibold rounded-lg bg-accent-primary/10 hover:bg-accent-primary/20 text-text-primary transition-colors"
                        >
                            Create New Room
                        </button>

                        <div className="relative flex py-5 items-center">
                            <div className="flex-grow border-t border-glass-border"></div>
                            <span className="flex-shrink mx-4 text-text-secondary text-xs uppercase">Or Join</span>
                            <div className="flex-grow border-t border-glass-border"></div>
                        </div>

                        <form onSubmit={handleJoinSubmit} className="flex items-center gap-2">
                            <input
                                type="text"
                                value={joinCode}
                                onChange={(e) => setJoinCode(e.target.value)}
                                placeholder="Enter Room Code"
                                className="w-full px-4 py-3 bg-bg-primary/50 border border-glass-border rounded-lg text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-accent-primary transition-all uppercase"
                            />
                            <button
                                type="submit"
                                className="px-5 py-3 font-semibold text-bg-primary bg-text-primary rounded-lg hover:bg-accent-primary transition-all disabled:opacity-50"
                                disabled={!joinCode.trim()}
                            >
                                Join
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
};

export default ChatroomWidget;