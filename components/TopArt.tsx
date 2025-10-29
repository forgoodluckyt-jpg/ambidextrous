
import React from 'react';

const TopArt: React.FC = () => {
    return (
        <>
            <svg className="top-art-svg" viewBox="0 0 800 100" preserveAspectRatio="none">
                <defs>
                    <filter id="top-art-glow-filter" x="-50%" y="-50%" width="200%" height="200%">
                        <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blur" />
                        <feMerge>
                            <feMergeNode in="blur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                    <filter id="top-art-glow-filter-pulse" x="-50%" y="-50%" width="200%" height="200%">
                        <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur" />
                         <feMerge>
                            <feMergeNode in="blur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                </defs>
                {/* This path is an approximation of the hand-drawn shape */}
                <path
                    d="M 20 60 C 80 80, 150 85, 250 80 S 400 65, 500 75 S 650 90, 780 60"
                    className="top-art-path"
                />
            </svg>
        </>
    );
};

export default TopArt;