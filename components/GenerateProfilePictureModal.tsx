
import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { CloseIcon, WandIcon, SparkleIcon, UploadIcon } from './icons';

interface GenerateProfilePictureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPictureGenerated: (pictureDataUrl: string) => void;
  onUploadClick: () => void;
}

type ModalView = 'choice' | 'prompt' | 'loading' | 'result';

const avatarLoadingMessages = [
    "Warming up the AI art engine...",
    "Interpreting your creative vision...",
    "Mixing digital paints...",
    "Focusing the final image...",
    "Your unique avatar is almost ready!",
];

const Loader: React.FC = () => {
    const [message, setMessage] = useState(avatarLoadingMessages[0]);
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        const messageInterval = setInterval(() => {
            setMessage(prev => {
                const currentIndex = avatarLoadingMessages.indexOf(prev);
                const nextIndex = (currentIndex + 1) % avatarLoadingMessages.length;
                return avatarLoadingMessages[nextIndex];
            });
        }, 2500);

        const progressInterval = setInterval(() => {
            setProgress(prev => {
                if (prev >= 95) return 95;
                const increment = Math.random() * 5;
                return Math.min(prev + increment, 95);
            });
        }, 800);

        return () => {
            clearInterval(messageInterval);
            clearInterval(progressInterval);
        };
    }, []);

    return (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-bg-primary/50 backdrop-blur-sm rounded-2xl z-10 p-4">
            <div className="relative w-12 h-12">
                 <SparkleIcon className="w-12 h-12 text-accent-primary animate-[spin_2s_linear_infinite]" />
                 <SparkleIcon className="w-6 h-6 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-accent-secondary animate-[spin_1.5s_linear_infinite_reverse]" />
            </div>
            <p className="mt-4 text-text-primary font-semibold text-center">{message}</p>
            <div className="w-full max-w-xs bg-white/10 rounded-full h-2.5 mt-4 overflow-hidden">
                <div className="bg-gradient-to-r from-accent-primary to-accent-secondary h-2.5 rounded-full transition-all duration-500 ease-linear" style={{ width: `${progress}%` }}></div>
            </div>
        </div>
    );
};

const GenerateProfilePictureModal: React.FC<GenerateProfilePictureModalProps> = ({ isOpen, onClose, onPictureGenerated, onUploadClick }) => {
    const [view, setView] = useState<ModalView>('choice');
    const [prompt, setPrompt] = useState('A professional, futuristic avatar of a tech leader, neon and holographic aesthetic');
    const [generatedImage, setGeneratedImage] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleClose = () => {
        onClose();
        setTimeout(() => {
            setView('choice');
            setGeneratedImage(null);
            setError(null);
        }, 300);
    };

    const handleGenerate = async () => {
        if (!prompt.trim()) {
            setError('Please enter a prompt.');
            return;
        }
        setView('loading');
        setError(null);
        setGeneratedImage(null);

        try {
            const apiKey = process.env.API_KEY;
            if (!apiKey) throw new Error("API key not found.");
            const ai = new GoogleGenAI({ apiKey });

            const response = await ai.models.generateImages({
                model: 'imagen-4.0-generate-001',
                prompt: `Generate a square profile picture avatar based on this description: "${prompt}". The style MUST BE **animated pixel art**, retro, vibrant, and suitable for a social network profile.`,
                config: {
                    numberOfImages: 1,
                    outputMimeType: 'image/png',
                    aspectRatio: '1:1'
                },
            });

            const base64Image = response.generatedImages[0].image.imageBytes;
            setGeneratedImage(`data:image/png;base64,${base64Image}`);
            setView('result');

        } catch (err) {
            console.error("Image generation error:", err);
            setError('Failed to generate image. Please try again.');
            setView('prompt');
        }
    };

    const handleAccept = () => {
        if (generatedImage) {
            onPictureGenerated(generatedImage);
            handleClose();
        }
    };

    if (!isOpen) return null;

    const renderContent = () => {
        switch (view) {
            case 'choice':
                return (
                    <>
                        <h3 className="text-2xl font-bold font-orbitron text-center text-text-primary">Update Picture</h3>
                        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <button onClick={onUploadClick} className="flex flex-col items-center justify-center p-6 bg-accent-primary/10 hover:bg-accent-primary/20 rounded-lg transition-colors">
                                <UploadIcon className="w-8 h-8 text-accent-primary mb-2"/>
                                <span className="font-semibold text-text-primary">Upload Photo</span>
                            </button>
                             <button onClick={() => setView('prompt')} className="flex flex-col items-center justify-center p-6 bg-accent-secondary/10 hover:bg-accent-secondary/20 rounded-lg transition-colors">
                                <WandIcon className="w-8 h-8 text-accent-secondary mb-2"/>
                                <span className="font-semibold text-text-primary">Generate with AI</span>
                            </button>
                        </div>
                    </>
                );
            case 'prompt':
            case 'loading':
            case 'result':
                return (
                    <>
                        <h3 className="text-2xl font-bold font-orbitron text-center text-text-primary">Generate Avatar</h3>
                        <div className="mt-6 space-y-4">
                            <div className="relative aspect-square w-full max-w-sm mx-auto bg-bg-primary/50 border border-glass-border rounded-lg flex items-center justify-center overflow-hidden">
                                {view === 'loading' && <Loader />}
                                {generatedImage && (view === 'result' || view === 'loading') && <img src={generatedImage} alt="Generated avatar" className="object-cover w-full h-full" />}
                                {view === 'prompt' && <p className="text-sm text-text-secondary">Your new avatar will appear here</p>}
                            </div>
                            
                            {view === 'prompt' || view === 'loading' ? (
                                <>
                                    <textarea
                                        value={prompt} onChange={(e) => setPrompt(e.target.value)}
                                        placeholder="Describe your desired avatar..."
                                        rows={3}
                                        className="w-full px-4 py-3 bg-bg-primary/50 border border-glass-border rounded-lg text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-accent-primary transition-all"
                                        disabled={view === 'loading'}
                                    />
                                    {error && <p className="text-sm text-red-400 text-center">{error}</p>}
                                    <button onClick={handleGenerate} disabled={view === 'loading'} className="w-full mt-2 px-8 py-3 font-semibold text-bg-primary bg-accent-primary rounded-lg hover:opacity-90 transition-all disabled:opacity-50">
                                        {view === 'loading' ? 'Generating...' : 'Generate'}
                                    </button>
                                </>
                            ) : (
                                <div className="grid grid-cols-2 gap-4">
                                     <button onClick={() => setView('prompt')} className="w-full px-8 py-3 font-semibold rounded-lg bg-accent-primary/10 hover:bg-accent-primary/20 text-text-primary transition-colors">
                                        Try Again
                                    </button>
                                    <button onClick={handleAccept} className="w-full px-8 py-3 font-semibold text-bg-primary bg-accent-primary rounded-lg hover:opacity-90 transition-colors">
                                        Accept
                                    </button>
                                </div>
                            )}
                        </div>
                    </>
                );
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-bg-primary/70 backdrop-blur-md">
            <div className="fixed inset-0" onClick={handleClose} aria-hidden="true"></div>
            <div className="relative w-full max-w-md m-4 p-8 rounded-3xl aura-glass page-fade-in">
                <button onClick={handleClose} className="absolute top-4 right-4 text-text-secondary hover:text-text-primary transition-colors z-10" aria-label="Close modal">
                    <CloseIcon className="w-6 h-6" />
                </button>
                {renderContent()}
            </div>
        </div>
    );
};

export default GenerateProfilePictureModal;
