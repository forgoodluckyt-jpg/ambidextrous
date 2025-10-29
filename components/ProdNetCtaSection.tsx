
import React from 'react';
import { AppView, Profile } from '../App';
import { NetworkIcon } from './icons';

interface ProdNetCtaSectionProps {
    onNavigate: (view: AppView) => void;
    userProfiles: Profile[];
}

const AvatarBubble: React.FC<{ profile: Profile; delay: number; size: string; position: { top?: string; left?: string; right?: string; bottom?: string; } }> = ({ profile, delay, size, position }) => (
    <div
        className="absolute animate-subtle-float"
        style={{
            ...position,
            width: size,
            height: size,
            animationDelay: `${delay}s`,
            animationDuration: `${Math.random() * 5 + 5}s`
        }}
    >
        <img
            src={profile.picture}
            alt={profile.name}
            className="w-full h-full rounded-full object-cover border-2 border-accent-primary/50 shadow-lg"
            style={{ boxShadow: '0 0 20px var(--glow-primary)' }}
        />
    </div>
);

const ProdNetCtaSection: React.FC<ProdNetCtaSectionProps> = ({ onNavigate, userProfiles }) => {
    // Select a few diverse profiles to show
    const featuredProfiles = userProfiles.filter(p => [
        "kenji.tanaka@prodnet.dev",
        "maria.garcia@prodnet.dev",
        "isabella.rossi@prodnet.dev",
        "chloe.fontaine@prodnet.dev"
    ].includes(p.email));

    return (
        <section className="py-20 sm:py-28">
            <div className="container mx-auto px-4">
                <div className="relative max-w-4xl mx-auto p-8 sm:p-12 rounded-3xl aura-glass overflow-hidden text-center">
                    {/* Background visuals */}
                    <div className="absolute inset-0 z-0 opacity-20">
                        {featuredProfiles[0] && <AvatarBubble profile={featuredProfiles[0]} delay={0} size="80px" position={{ top: '10%', left: '5%' }} />}
                        {featuredProfiles[1] && <AvatarBubble profile={featuredProfiles[1]} delay={0.5} size="100px" position={{ top: '20%', right: '8%' }} />}
                        {featuredProfiles[2] && <AvatarBubble profile={featuredProfiles[2]} delay={1} size="60px" position={{ bottom: '15%', left: '15%' }} />}
                        {featuredProfiles[3] && <AvatarBubble profile={featuredProfiles[3]} delay={1.5} size="90px" position={{ bottom: '10%', right: '20%' }} />}
                    </div>

                    <div className="relative z-10">
                        <div className="w-16 h-16 mx-auto mb-4 flex items-center justify-center rounded-full bg-accent-primary/10 text-accent-primary icon-glow">
                            <NetworkIcon className="w-8 h-8"/>
                        </div>
                        <h2 className="text-3xl sm:text-4xl font-bold font-orbitron text-text-primary">
                            Connect with the Vanguard
                        </h2>
                        <p className="mt-4 max-w-2xl mx-auto text-lg text-text-secondary">
                            Join your fellow innovators on ProdNet. Discover, collaborate, and grow with a curated network of professionals pushing the boundaries of technology and productivity.
                        </p>
                        <button
                            onClick={() => onNavigate('prodnet')}
                            className="mt-8 px-8 py-4 font-semibold text-lg text-bg-primary bg-text-primary rounded-xl hover:bg-accent-primary transition-all duration-300 transform hover:scale-105 shadow-lg shadow-accent-primary/20"
                        >
                            Explore ProdNet
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ProdNetCtaSection;
