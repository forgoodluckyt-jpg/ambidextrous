
import React, { useState, useEffect, useRef } from 'react';

const whispers = [
    "Did you know? Consistent focus blocks can increase deep work output by 40%.",
    "Feeling stuck? Try connecting a new PROD to unlock new workflows.",
    "The most successful users review their Productivity Dashboard daily.",
    "Cognitive Flow is learning your peak performance times...",
    "Pro-tip: Use Smart Scheduling to find meeting times without the back-and-forth.",
    "Your next breakthrough is just one task away. Keep going!",
];

const AIBotMascot: React.FC = () => {
    const [message, setMessage] = useState("Hi, I'm Ambi! Click me for tips.");
    const [isMessageVisible, setIsMessageVisible] = useState(false);
    const messageTimerRef = useRef<number | null>(null);
    const mascotRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (mascotRef.current) {
                const { clientX, clientY } = e;
                mascotRef.current.style.transform = `translate(${clientX}px, ${clientY}px)`;
            }
        };
        window.addEventListener('mousemove', handleMouseMove);
        
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            if (messageTimerRef.current) clearTimeout(messageTimerRef.current);
        };
    }, []);

    const handleClick = () => {
        if (messageTimerRef.current) clearTimeout(messageTimerRef.current);
        
        let newMessage = message;
        while (newMessage === message) {
            newMessage = whispers[Math.floor(Math.random() * whispers.length)];
        }
        setMessage(newMessage);
        setIsMessageVisible(true);

        messageTimerRef.current = window.setTimeout(() => setIsMessageVisible(false), 4000);
    };

    return (
        <div 
            ref={mascotRef}
            className="fixed top-0 left-0 z-5 opacity-10 sm:opacity-20 pointer-events-none" 
            style={{ transition: 'transform 1s cubic-bezier(0.2, 1, 0.4, 1)' }}
        >
            <div 
                className="relative w-48 h-48 -translate-x-1/2 -translate-y-1/2 cursor-pointer pointer-events-auto"
                onClick={handleClick}
                aria-label="AI Mascot Ambi"
            >
                {isMessageVisible && (
                    <div className="absolute top-full left-1/2 -translate-x-1/2 mt-4 px-4 py-2 aura-glass rounded-lg text-text-primary text-sm whitespace-nowrap" style={{animation: 'fade-in-out 4s ease-in-out forwards'}}>
                        {message}
                    </div>
                )}
                 <div className="absolute top-0 left-0 w-full h-full animate-[spin_25s_linear_infinite]">
                    <div className="absolute top-0 left-8 w-4 h-8 border border-accent-secondary/50 bg-accent-secondary/10 rounded-sm -rotate-45"></div>
                </div>
                 <div className="absolute top-0 left-0 w-full h-full animate-[spin_18s_linear_infinite_reverse]">
                    <div className="absolute bottom-10 right-0 w-6 h-6 border border-accent-primary/50 bg-accent-primary/10 rounded-full"></div>
                </div>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 aura-glass rounded-2xl animate-[subtle-float_6s_ease-in-out_infinite]">
                    <div className="absolute top-1/2 left-1/2 w-16 h-1.5 -translate-x-1/2 -translate-y-1/2 bg-accent-primary rounded-full" style={{filter: 'blur(2px)'}} />
                    <div className="absolute top-1/2 left-1/2 w-[66px] h-0.5 -translate-x-1/2 -translate-y-1/2 bg-white rounded-full" />
                </div>
            </div>
        </div>
    );
};

/* Fix: Removed invalid @keyframes definition which was causing syntax errors. The animation is already defined in CSS. */

export default AIBotMascot;
