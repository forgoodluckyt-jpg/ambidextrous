
import React, { useState, useEffect } from 'react';
import { AwardIcon, CheckCircleIcon, NetworkIcon, SparkleIcon, CopyIcon } from './icons';
import { Profile } from '../App';

interface AmbidexTokensPageProps { 
    currentUserProfile: Profile;
    onUpdateBalance: (newBalance: number) => void;
}

const rewards = [
    { id: 1, name: "Amazon Gift Card", value: "$10", cost: 1000, img: "https://storage.googleapis.com/aistudio-hosting/workspace-assets/project-aura/reward_amazon_v2.png" },
    { id: 2, name: "Starbucks Voucher", value: "$5", cost: 500, img: "https://storage.googleapis.com/aistudio-hosting/workspace-assets/project-aura/reward_starbucks_v2.png" },
    { id: 3, name: "Uber Credit", value: "$15", cost: 1500, img: "https://storage.googleapis.com/aistudio-hosting/workspace-assets/project-aura/reward_uber_v2.png" },
    { id: 4, name: "Spotify Premium", value: "1 Month", cost: 800, img: "https://storage.googleapis.com/aistudio-hosting/workspace-assets/project-aura/reward_spotify_v2.png" },
];

const COOLDOWN_PERIOD = 24 * 60 * 60 * 1000; // 24 hours in ms
const LAST_MINED_KEY_PREFIX = 'ambidex_last_mined_';

const AmbidexTokensPage: React.FC<AmbidexTokensPageProps> = ({ currentUserProfile, onUpdateBalance }) => {
    const [isCopied, setIsCopied] = useState(false);
    const walletId = `0x${currentUserProfile.email.substring(0, 4)}...${currentUserProfile.email.slice(-4)}`;
    
    const [lastMined, setLastMined] = useState<number | null>(null);
    const [timeLeft, setTimeLeft] = useState(0);
    const [isMining, setIsMining] = useState(false);
    const [minedAmount, setMinedAmount] = useState(0);

    const LAST_MINED_KEY = LAST_MINED_KEY_PREFIX + currentUserProfile.email;

    useEffect(() => {
        const savedLastMined = localStorage.getItem(LAST_MINED_KEY);
        if (savedLastMined) {
            const lastMinedTime = JSON.parse(savedLastMined);
            const timePassed = Date.now() - lastMinedTime;
            if(timePassed < COOLDOWN_PERIOD) {
                setLastMined(lastMinedTime);
                setTimeLeft(COOLDOWN_PERIOD - timePassed);
            }
        }
    }, [LAST_MINED_KEY]);
    
    useEffect(() => {
        if (!lastMined) return;

        const interval = setInterval(() => {
            const timePassed = Date.now() - lastMined;
            const remaining = COOLDOWN_PERIOD - timePassed;
            if (remaining <= 0) {
                setTimeLeft(0);
                setLastMined(null);
                clearInterval(interval);
            } else {
                setTimeLeft(remaining);
            }
        }, 1000);
        return () => clearInterval(interval);
    }, [lastMined]);

    const handleMine = () => {
        if (timeLeft > 0 || isMining) return;
        setIsMining(true);
        setMinedAmount(0);

        setTimeout(() => {
            const amount = Math.floor(Math.random() * 101) + 50;
            onUpdateBalance(currentUserProfile.adtBalance + amount);
            const now = Date.now();
            
            setLastMined(now);
            setMinedAmount(amount);
            localStorage.setItem(LAST_MINED_KEY, JSON.stringify(now));
            
            setIsMining(false);
            setTimeout(() => setMinedAmount(0), 4000);
        }, 2500);
    };

    const formatTime = (ms: number) => {
        const totalSeconds = Math.floor(ms / 1000);
        const hours = Math.floor(totalSeconds / 3600).toString().padStart(2, '0');
        const minutes = Math.floor((totalSeconds % 3600) / 60).toString().padStart(2, '0');
        const seconds = (totalSeconds % 60).toString().padStart(2, '0');
        return `${hours}:${minutes}:${seconds}`;
    };

    const handleCopy = () => {
        navigator.clipboard.writeText(walletId);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
    };

    return (
        <section className="py-20 sm:py-28">
            <div className="container mx-auto px-4">
                <div className="text-center mb-16">
                    <h1 className="text-4xl sm:text-5xl font-bold font-orbitron tracking-wider text-text-primary">Ambidex Tokens</h1>
                    <p className="mt-4 max-w-2xl mx-auto text-lg text-text-secondary">Your productivity growth deserves value.</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-1 space-y-8">
                        <div className="p-6 rounded-2xl aura-glass">
                            <h2 className="text-xl font-bold text-text-primary mb-4">Your Wallet</h2>
                            <p className="text-sm text-text-secondary mb-2">Total Balance</p>
                            <div className="flex items-baseline gap-2">
                                <AwardIcon className="w-8 h-8 text-accent-tertiary" />
                                <span className="text-4xl font-bold font-orbitron text-text-primary">{currentUserProfile.adtBalance.toLocaleString()}</span>
                                <span className="text-lg text-text-secondary">ADT</span>
                            </div>
                            <p className="text-sm text-text-secondary mt-6 mb-2">Wallet ID</p>
                            <div className="flex items-center justify-between p-3 rounded-lg bg-bg-primary/50">
                                <span className="font-mono text-sm truncate text-text-secondary">{walletId}</span>
                                <button onClick={handleCopy} className={`ml-2 transition-colors ${isCopied ? 'text-green-400' : 'text-text-secondary hover:text-text-primary'}`}>
                                    {isCopied ? <CheckCircleIcon className="w-5 h-5" /> : <CopyIcon className="w-5 h-5" />}
                                </button>
                            </div>
                        </div>

                        <div className="p-6 rounded-2xl aura-glass text-center">
                            <h2 className="text-xl font-bold text-text-primary mb-4">Mine ADT</h2>
                            {isMining ? (
                                <>
                                    <SparkleIcon className="w-12 h-12 text-accent-primary mx-auto animate-pulse" />
                                    <p className="mt-4 font-semibold text-text-primary">Mining in progress...</p>
                                    <p className="text-sm text-text-secondary">Securing the network.</p>
                                </>
                            ) : minedAmount > 0 ? (
                                <>
                                    <CheckCircleIcon className="w-12 h-12 text-green-400 mx-auto" />
                                    <p className="mt-4 font-semibold text-text-primary">Success!</p>
                                    <p className="text-sm text-text-secondary">You mined {minedAmount} ADT.</p>
                                </>
                            ) : timeLeft > 0 ? (
                                <>
                                    <p className="text-sm text-text-secondary">Next mining session in:</p>
                                    <p className="text-3xl font-orbitron font-bold text-accent-primary my-2">{formatTime(timeLeft)}</p>
                                    <button disabled className="w-full mt-2 px-6 py-3 font-semibold rounded-lg bg-bg-secondary text-text-secondary cursor-not-allowed">
                                        On Cooldown
                                    </button>
                                </>
                            ) : (
                                <>
                                    <p className="text-sm text-text-secondary">Claim your daily mining reward.</p>
                                    <button onClick={handleMine} className="w-full mt-4 px-6 py-3 font-semibold rounded-lg bg-accent-primary/10 text-text-primary hover:bg-accent-primary/20 transition-colors">
                                        Start Mining
                                    </button>
                                </>
                            )}
                        </div>

                        <div className="p-6 rounded-2xl aura-glass">
                             <h2 className="text-xl font-bold text-text-primary mb-4">How to Earn</h2>
                             <div className="space-y-4">
                                <div className="flex items-start gap-4"><CheckCircleIcon className="w-6 h-6 text-green-500 mt-1 flex-shrink-0"/><div><h3 className="font-semibold text-text-primary">Complete Daily Tasks</h3><p className="text-sm text-text-secondary">Earn tokens for every task you complete.</p></div></div>
                                <div className="flex items-start gap-4"><SparkleIcon className="w-6 h-6 text-accent-primary mt-1 flex-shrink-0"/><div><h3 className="font-semibold text-text-primary">Utilize AI Tools</h3><p className="text-sm text-text-secondary">Get rewarded for using AI features.</p></div></div>
                                <div className="flex items-start gap-4"><NetworkIcon className="w-6 h-6 text-accent-secondary mt-1 flex-shrink-0"/><div><h3 className="font-semibold text-text-primary">Connect PRODS</h3><p className="text-sm text-text-secondary">Expand your ecosystem and earn a bonus.</p></div></div>
                             </div>
                        </div>
                    </div>

                    <div className="lg:col-span-2 p-6 rounded-2xl aura-glass">
                        <h2 className="text-2xl font-bold text-text-primary mb-6">Claim Your Rewards</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            {rewards.map(reward => (
                                <div key={reward.id} className="rounded-xl aura-glass overflow-hidden transition-transform duration-300 hover:-translate-y-2">
                                    <div className="bg-bg-primary flex items-center justify-center p-6 h-32">
                                        <img src={reward.img} alt={reward.name} className="max-h-20 object-contain"/>
                                    </div>
                                    <div className="p-4">
                                        <h3 className="font-bold text-lg text-text-primary">{reward.name}</h3>
                                        <p className="text-text-secondary text-sm mb-4">{reward.value}</p>
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-1 font-semibold text-accent-tertiary">
                                                <AwardIcon className="w-5 h-5"/>{reward.cost.toLocaleString()}
                                            </div>
                                            <button className="px-4 py-2 text-sm rounded-md font-semibold text-bg-primary bg-accent-tertiary hover:opacity-80 transition-opacity disabled:bg-text-secondary disabled:opacity-50" disabled={currentUserProfile.adtBalance < reward.cost}>
                                                Claim
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default AmbidexTokensPage;
