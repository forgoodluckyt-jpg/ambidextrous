import React, { useState, useEffect, useRef } from 'react';
import { CloseIcon, CheckCircleIcon } from './icons';
import { Prod } from './ConnectProdsSection';

const ProdDetailView: React.FC<{ prod: Prod | null; isOpen: boolean; onClose: () => void; }> = ({ prod, isOpen, onClose }) => {
    const [isClosing, setIsClosing] = useState(false);
    const overlayRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => e.key === 'Escape' && handleClose();
        if (isOpen) {
            window.addEventListener('keydown', handleKeyDown);
            overlayRef.current?.focus();
        }
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen]);

    const handleClose = () => {
        setIsClosing(true);
        setTimeout(() => { setIsClosing(false); onClose(); }, 500);
    };

    if (!isOpen && !isClosing) return null;

    const Icon = prod?.icon;

    return (
        <div
            ref={overlayRef}
            className={`fixed inset-0 z-[100] flex items-center justify-center bg-bg-primary/70 backdrop-blur-md transition-opacity duration-500 ${isOpen && !isClosing ? 'opacity-100' : 'opacity-0'}`}
            onClick={handleClose} role="dialog" aria-modal="true" tabIndex={-1}
        >
            {prod && (
                <div 
                    className={`relative w-full max-w-4xl m-4 p-8 rounded-3xl aura-glass transition-all duration-500 ${isOpen && !isClosing ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
                    onClick={(e) => e.stopPropagation()}
                >
                    <button onClick={handleClose} className="absolute top-6 right-6 text-text-secondary hover:text-text-primary transition-colors z-20" aria-label="Close modal">
                        <CloseIcon className="w-6 h-6" />
                    </button>

                    <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
                        <div className="md:col-span-2 flex flex-col items-center text-center">
                            <div className="w-24 h-24 flex items-center justify-center rounded-2xl aura-glass" style={{borderColor: prod.color}}>
                                {Icon && <div style={{ color: prod.color, filter: `drop-shadow(0 0 10px ${prod.color})` }}><Icon className="w-12 h-12" /></div>}
                            </div>
                            <h2 className="mt-4 text-3xl font-bold font-orbitron text-text-primary">{prod.name}</h2>
                            <p className="text-sm font-semibold uppercase tracking-widest" style={{color: prod.color}}>AI MODULE</p>
                            <p className="mt-6 text-text-secondary flex-grow">{prod.description}</p>
                            <button className="w-full mt-6 px-8 py-3 font-semibold text-bg-primary rounded-lg transition-all duration-300 transform hover:scale-105" style={{backgroundColor: prod.color, boxShadow: `0 0 20px ${prod.color}80`}}>
                                Integrate {prod.name}
                            </button>
                        </div>

                        <div className="md:col-span-3">
                             <h3 className="text-xl font-semibold font-orbitron text-text-primary mb-4">Core Features</h3>
                             <ul className="space-y-3">
                                {prod.features.map(feature => (
                                    <li key={feature} className="flex items-start space-x-3">
                                        <div className="flex-shrink-0 mt-1 w-5 h-5 flex items-center justify-center rounded-full bg-accent-primary/20 text-accent-primary">
                                            <CheckCircleIcon className="w-3.5 h-3.5" />
                                        </div>
                                        <span className="text-text-secondary">{feature}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProdDetailView;