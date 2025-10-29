
import React, { useState } from 'react';
import { Profile, Theme } from '../App';
import { VerifiedBadgeIcon, ShareIcon } from './icons';

interface EIdCardProps {
    profile: Profile;
    theme: Theme;
}

const EIdCard: React.FC<EIdCardProps> = ({ profile, theme }) => {
    if (!profile.eId) return null;

    const [isCopied, setIsCopied] = useState(false);

    const profileUrl = `${window.location.origin}${window.location.pathname}?view=profile&email=${encodeURIComponent(profile.email)}`;

    const bgColor = theme === 'dark' ? '101018' : 'FFFFFF'; // --bg-secondary
    const fgColor = theme === 'dark' ? 'F0F4FF' : '1A202C'; // --text-primary

    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=128x128&data=${encodeURIComponent(profileUrl)}&bgcolor=${bgColor}&color=${fgColor}&margin=1`;

    const handleShare = async () => {
        const shareData = {
            title: `${profile.name}'s Ambidextrous e-ID`,
            text: `Check out my profile on Ambidextrous AI.`,
            url: profileUrl,
        };

        if (navigator.share) {
            try {
                await navigator.share(shareData);
            } catch (err) {
                console.error('Error sharing:', err);
            }
        } else {
            // Fallback to clipboard
            try {
                await navigator.clipboard.writeText(profileUrl);
                setIsCopied(true);
                setTimeout(() => setIsCopied(false), 2000);
            } catch (err) {
                console.error('Failed to copy:', err);
                alert('Failed to copy link to clipboard.');
            }
        }
    };


    return (
        <div className="mt-10 border-t border-glass-border pt-8">
            <h3 className="text-xl font-bold font-orbitron text-center text-text-primary mb-6">Ambidextrous e-ID</h3>
            {/* FIX: Cast style object to React.CSSProperties to allow for CSS custom properties. */}
            <div className="relative p-6 rounded-2xl aura-glass overflow-hidden border border-glass-border transform-gpu transition-all duration-300 hover:shadow-2xl hover:border-accent-primary/50" style={{'--glow-primary': 'rgba(0, 209, 255, 0.5)', boxShadow: '0 0 30px -10px var(--glow-primary)'} as React.CSSProperties}>
                {/* Background holographic effect */}
                <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'linear-gradient(45deg, var(--accent-primary) 25%, transparent 25%), linear-gradient(-45deg, var(--accent-primary) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, var(--accent-primary) 75%), linear-gradient(-45deg, transparent 75%, var(--accent-primary) 75%)', backgroundSize: '20px 20px' }}></div>
                <div className="absolute inset-0 bg-gradient-to-br from-bg-primary via-transparent to-bg-primary opacity-50"></div>
                
                <div className="relative z-10">
                    <div className="flex justify-between items-center border-b border-glass-border pb-3">
                        <h4 className="font-orbitron font-bold text-text-primary tracking-wider">E-IDENTITY</h4>
                        <span className="font-mono text-xs text-accent-secondary">AMB/SYS/V1</span>
                    </div>

                    <div className="mt-4 grid grid-cols-3 gap-4">
                        <div className="col-span-1">
                            <img src={profile.picture} alt={profile.name} className="w-full aspect-square object-cover rounded-lg border-2 border-glass-border" />
                        </div>
                        <div className="col-span-2">
                            <p className="text-xs text-text-secondary">Name</p>
                            <h5 className="text-xl font-bold font-orbitron text-text-primary flex items-center gap-2">{profile.name} {profile.verified && <VerifiedBadgeIcon className="w-5 h-5" />}</h5>

                            <p className="text-xs text-text-secondary mt-3">Title</p>
                            <p className="text-sm text-text-primary">{profile.title}</p>
                            
                            <p className="text-xs text-text-secondary mt-3">ID Number</p>
                            <p className="font-mono text-sm text-accent-primary tracking-widest">{profile.eId.idNumber}</p>
                        </div>
                    </div>
                    
                    <div className="mt-4 grid grid-cols-3 gap-4 font-mono text-xs">
                         <div>
                             <p className="text-text-secondary">ISSUED</p>
                             <p className="text-text-primary">{profile.eId.issuedDate}</p>
                         </div>
                         <div>
                             <p className="text-text-secondary">EXPIRES</p>
                             <p className="text-text-primary">{profile.eId.expiryDate}</p>
                         </div>
                         <div className="flex justify-end items-center gap-2">
                            {isCopied && <span className="text-xs text-accent-primary animate-pulse">Copied!</span>}
                            <button
                                onClick={handleShare}
                                className="p-2 rounded-full text-text-secondary hover:bg-accent-primary/10 hover:text-accent-primary transition-colors"
                                aria-label="Share e-ID"
                                title="Share e-ID"
                            >
                                <ShareIcon className="w-5 h-5" />
                            </button>
                            <a href={profileUrl} target="_blank" rel="noopener noreferrer" title="View Profile Link">
                                <img src={qrCodeUrl} alt={`QR code for ${profile.name}'s profile`} className="w-16 h-16 rounded-sm bg-[var(--bg-secondary)]" />
                            </a>
                         </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EIdCard;