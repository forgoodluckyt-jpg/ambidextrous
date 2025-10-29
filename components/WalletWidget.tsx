
import React, { useState } from 'react';
import { Profile } from '../App';
import { AwardIcon, CopyIcon, CheckCircleIcon } from './icons';

interface WalletWidgetProps {
    profile: Profile;
}

const WalletWidget: React.FC<WalletWidgetProps> = ({ profile }) => {
    const [isCopied, setIsCopied] = useState(false);
    const walletId = `0x${btoa(profile.email).replace(/[^A-Z0-9]/g, '').slice(0, 10)}...`;
    
    const handleCopy = () => {
        navigator.clipboard.writeText(walletId);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
    };

    return (
        <div className="p-6 rounded-2xl aura-glass">
            <h3 className="text-lg font-bold text-text-primary mb-4">My Wallet</h3>
            <div>
                <p className="text-sm text-text-secondary mb-1">Current Balance</p>
                <div className="flex items-center gap-2">
                    <AwardIcon className="w-6 h-6 text-accent-tertiary" />
                    <span className="text-2xl font-bold font-orbitron text-text-primary">{profile.adtBalance.toLocaleString()}</span>
                    <span className="text-md text-text-secondary">ADT</span>
                </div>
            </div>
            <div className="mt-4">
                 <p className="text-sm text-text-secondary mb-1">Wallet ID</p>
                 <div className="flex items-center justify-between p-2 rounded-lg bg-bg-primary/50">
                    <span className="font-mono text-xs truncate text-text-secondary">{walletId}</span>
                    <button onClick={handleCopy} className={`ml-2 transition-colors ${isCopied ? 'text-green-400' : 'text-text-secondary hover:text-text-primary'}`}>
                        {isCopied ? <CheckCircleIcon className="w-4 h-4" /> : <CopyIcon className="w-4 h-4" />}
                    </button>
                </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
                <button className="w-full px-3 py-2 font-semibold rounded-lg bg-accent-primary/10 text-text-primary hover:bg-accent-primary/20 transition-colors">
                    Add Funds
                </button>
                 <button className="w-full px-3 py-2 font-semibold rounded-lg bg-accent-primary/10 text-text-primary hover:bg-accent-primary/20 transition-colors">
                    Transactions
                </button>
            </div>
        </div>
    );
};

export default WalletWidget;
