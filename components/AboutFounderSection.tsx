

import React, { useRef, useEffect } from 'react';
import { AppView, Profile, User } from '../App';
import { USER_PROFILES_DATA } from '../App';

interface AboutFounderSectionProps {
    onNavigate: (view: AppView, profile?: Profile) => void;
    user: User | null;
}

const useIntersectionObserver = (options: IntersectionObserverInit) => {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        }, options);
        
        const currentRef = ref.current;
        if (currentRef) {
            observer.observe(currentRef);
        }

        return () => {
            if (currentRef) {
                observer.unobserve(currentRef);
            }
        };
    }, [options]);

    return ref;
};

const AboutFounderSection: React.FC<AboutFounderSectionProps> = ({ onNavigate, user }) => {
    const founder = USER_PROFILES_DATA.find(p => p.email === "saikaushikrao753@gmail.com");
    const sectionRef = useIntersectionObserver({ threshold: 0.2 });

    if (!founder) return null;

    const handleButtonClick = () => {
        if (user) {
            onNavigate('profile', founder as Profile);
        } else {
            document.getElementById('signup')?.scrollIntoView({ behavior: 'smooth' });
        }
    };
    
    // Split the bio into paragraphs
    const bioParagraphs = founder.bio.split('\n\n');

    return (
        <section id="founder" className="py-20 sm:py-28 bg-bg-secondary">
            <div ref={sectionRef} className="container mx-auto px-4">
                <div className="max-w-4xl mx-auto p-8 sm:p-12 rounded-3xl aura-glass">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
                        <div className="md:col-span-1 flex justify-center scroll-reveal">
                            <div className="relative w-48 h-48">
                                <img src={founder.picture} alt={founder.name} className="w-full h-full rounded-full object-cover border-4 border-accent-secondary shadow-lg pixelated-nft" style={{boxShadow: '0 0 30px var(--glow-secondary)'}} />
                                <div className="absolute inset-0 border-2 border-accent-secondary rounded-full animate-spin-slow opacity-50"></div>
                            </div>
                        </div>
                        <div className="md:col-span-2 text-center md:text-left scroll-reveal" style={{transitionDelay: '200ms'}}>
                            <h2 className="text-3xl sm:text-4xl font-bold font-orbitron text-text-primary">
                                About the Founder
                            </h2>
                            <div className="mt-6 text-left">
                                <p className="font-bold text-xl text-text-primary">{founder.name}</p>
                                <p className="text-sm text-text-secondary">{founder.title}</p>
                            </div>
                             <div className="mt-4 space-y-4 text-text-secondary text-left">
                                {bioParagraphs.map((para, index) => (
                                    <p key={index}>{para}</p>
                                ))}
                            </div>
                            <div className="mt-6 text-left">
                                <button 
                                    onClick={handleButtonClick}
                                    className="px-6 py-2 text-sm font-semibold text-text-primary bg-accent-secondary/10 rounded-lg hover:bg-accent-secondary/20 border border-transparent hover:border-accent-secondary/50 transition-all"
                                >
                                    {user ? 'View Profile on ProdNet' : 'Join ProdNet to Connect'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default AboutFounderSection;