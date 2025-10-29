import React from 'react';

const daveTips = [
    "AI suggestion: Connect with PRODS who share your 'Deep Learning' interest for new opportunities!",
    "Your Ambidex Score is trending up! Keep completing your daily tasks.",
    "A high Employer Compatibility Score makes your profile stand out to recruiters.",
    "Remember to update your goals. It helps the AI find better matches for you!",
    "Active PRODS get 3x more connection suggestions. Stay engaged!"
];

const DaveAvatar: React.FC = () => {
    // Select a random tip to display
    const randomTip = daveTips[Math.floor(Math.random() * daveTips.length)];

    return (
        <div className="dave-avatar-container fixed bottom-8 right-8 group animate-dave-float hidden lg:block" aria-label="Dave, your productivity guide">
            {/* Speech Bubble */}
            <div className="dave-speech-bubble absolute bottom-full right-0 mb-4 w-64 p-3 rounded-lg text-sm text-gray-200 shadow-lg">
                <p>{randomTip}</p>
                <div className="absolute top-full right-6 w-0 h-0 border-x-8 border-x-transparent border-t-8 border-t-[rgba(10,10,26,0.8)]"></div>
            </div>
            
            {/* Avatar SVG */}
            <svg width="100" height="100" viewBox="0 0 100 100" className="drop-shadow-lg">
                <defs>
                    <linearGradient id="dave-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" style={{ stopColor: '#00ffff', stopOpacity: 1 }} />
                        <stop offset="100%" style={{ stopColor: '#ff00ff', stopOpacity: 1 }} />
                    </linearGradient>
                    <filter id="dave-glow" x="-50%" y="-50%" width="200%" height="200%">
                        <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="blur" />
                        <feMerge>
                            <feMergeNode in="blur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                </defs>
                
                {/* Body/Shoulders */}
                <path d="M 20 100 C 20 60, 80 60, 80 100 Z" fill="rgba(10, 10, 26, 0.5)" stroke="rgba(255, 255, 255, 0.1)" strokeWidth="1" />
                
                {/* Head */}
                <circle cx="50" cy="45" r="25" fill="rgba(10, 10, 26, 0.5)" stroke="rgba(255, 255, 255, 0.1)" strokeWidth="1" />
                
                {/* Visor/Eye Line */}
                <rect x="35" y="42" width="30" height="5" rx="2.5" fill="url(#dave-gradient)" filter="url(#dave-glow)" />
            </svg>
        </div>
    );
};

export default DaveAvatar;
