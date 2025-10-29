


import React, { useState, useEffect, useRef } from 'react';
import { CloseIcon } from './icons';
import { UniversityStory } from '../App';

interface StoryViewerProps {
    storySet: UniversityStory;
    onClose: () => void;
}

const StoryViewer: React.FC<StoryViewerProps> = ({ storySet, onClose }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isClosing, setIsClosing] = useState(false);
    const timerRef = useRef<number | null>(null);

    const handleClose = () => {
        if (timerRef.current) clearTimeout(timerRef.current);
        setIsClosing(true);
        setTimeout(onClose, 300);
    };

    const goToNext = () => {
        if (currentIndex < storySet.stories.length - 1) setCurrentIndex(prev => prev + 1);
        else handleClose();
    };
    const goToPrev = () => {
        if (currentIndex > 0) setCurrentIndex(prev => prev - 1);
    };

    useEffect(() => {
        timerRef.current = window.setTimeout(goToNext, 5000);
        return () => { if (timerRef.current) clearTimeout(timerRef.current); };
    }, [currentIndex, storySet.stories.length]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => e.key === 'Escape' && handleClose();
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    const currentStory = storySet.stories[currentIndex];

    return (
        <div className={`fixed inset-0 z-[100] flex items-center justify-center bg-bg-primary/70 backdrop-blur-sm transition-opacity duration-300 ${isClosing ? 'opacity-0' : 'opacity-100'}`}>
            <div className={`relative w-full max-w-sm h-[90vh] max-h-[800px] rounded-2xl overflow-hidden bg-bg-secondary flex flex-col transition-transform duration-300 ${isClosing ? 'scale-95' : 'scale-100'}`}>
                <img src={currentStory.imageUrl} alt="Story content" className="absolute inset-0 w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>

                <div className="relative z-10 p-4">
                    <div className="flex gap-2">
                        {storySet.stories.map((_, index) => (
                            <div key={index} className="flex-1 h-1 bg-white/30 rounded-full overflow-hidden">
                                <div className="h-full bg-white" style={{ width: '100%', transformOrigin: 'left', transform: index === currentIndex ? 'scaleX(1)' : (index < currentIndex ? 'scaleX(1)' : 'scaleX(0)'), transition: index === currentIndex ? 'transform 5s linear' : 'none' }}></div>
                            </div>
                        ))}
                    </div>
                    <div className="flex items-center gap-3 mt-3">
                        <img src={storySet.crest} alt={storySet.name} className="w-10 h-10 rounded-full object-cover border-2 border-white/20" />
                        <span className="font-bold text-white">{storySet.name}</span>
                        <span className="text-gray-400 text-sm">{currentStory.timestamp}</span>
                    </div>
                </div>
                
                <div className="relative z-10 mt-auto p-4 text-white text-shadow">
                    {currentStory.caption}
                </div>

                <button onClick={handleClose} className="absolute top-4 right-4 z-20 text-white/80 hover:text-white transition-colors" aria-label="Close stories">
                    <CloseIcon className="w-6 h-6" />
                </button>
                <div className="absolute top-0 left-0 bottom-0 w-1/2 z-10" onClick={goToPrev} role="button" aria-label="Previous story"></div>
                <div className="absolute top-0 right-0 bottom-0 w-1/2 z-10" onClick={goToNext} role="button" aria-label="Next story"></div>
            </div>
        </div>
    );
};

export default StoryViewer;