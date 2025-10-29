
import React, { useState } from 'react';
import { LightbulbIcon, CloseIcon } from './icons';

const knowledgeTips = [
    "Parkinson's Law: 'Work expands to fill the time available.' Set tighter deadlines to boost focus.",
    "The 'Two-Minute Rule': If a task takes less than two minutes, do it immediately to beat procrastination.",
    "The Zeigarnik Effect: We remember unfinished tasks more than finished ones. Use it to your advantage by planning your next step before a break.",
    "Task Batching: Group similar tasks (like answering emails) to minimize context switching and improve efficiency.",
    "The Pomodoro Technique: Work in focused 25-minute intervals with short breaks to maintain high concentration.",
    "Eat The Frog: Tackle your most challenging task first thing in the morning for a massive productivity win."
];

const KnowledgePill: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [currentTip, setCurrentTip] = useState(knowledgeTips[0]);

    const handleToggle = () => {
        if (!isOpen) {
            let newTip = currentTip;
            while(newTip === currentTip) {
                newTip = knowledgeTips[Math.floor(Math.random() * knowledgeTips.length)];
            }
            setCurrentTip(newTip);
        }
        setIsOpen(!isOpen);
    };

    return (
        <div className={`fixed bottom-8 left-8 z-50 transition-all duration-500 ease-in-out ${isOpen ? 'w-full max-w-lg' : 'w-24'}`}>
            <div className={`relative transition-all duration-500 ease-in-out aura-glass ${isOpen ? 'rounded-2xl p-8' : 'rounded-full w-24 h-24 cursor-pointer'}`} onClick={!isOpen ? handleToggle : undefined}>
                {/* Content inside the card */}
                <div className={`transition-opacity duration-300 ${isOpen ? 'opacity-100 delay-300' : 'opacity-0'}`}>
                    <div className="flex justify-between items-center">
                        <h3 className="font-orbitron font-bold text-xl text-text-primary flex items-center gap-2">
                            <div style={{filter: 'drop-shadow(0 0 5px var(--accent-tertiary))'}}>
                                <LightbulbIcon className="w-5 h-5 text-accent-tertiary" />
                            </div>
                            Knowledge Pill
                        </h3>
                        <button onClick={handleToggle} className="text-text-secondary hover:text-text-primary transition-colors" aria-label="Close knowledge pill">
                            <CloseIcon className="w-5 h-5" />
                        </button>
                    </div>
                    <p className="mt-4 text-text-secondary text-lg">{currentTip}</p>
                </div>

                {/* The clickable pill icon */}
                <div className={`absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${isOpen ? 'opacity-0 pointer-events-none' : 'opacity-100'}`} aria-hidden="true">
                    <div style={{filter: 'drop-shadow(0 0 8px var(--accent-tertiary))'}}>
                        <LightbulbIcon className="w-12 h-12 text-accent-tertiary animate-pulse" />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default KnowledgePill;