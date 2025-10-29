
import React, { useState, useMemo, useRef } from 'react';
import { NFT, Profile } from '../App';
import NFTCard from './NFTCard';
import { AwardIcon, UploadIcon, CloseIcon } from './icons';

interface MarketplaceProps {
    nfts: NFT[];
    currentUserProfile: Profile;
    onBuyNFT: (nftId: number) => void;
    onUpdateBalance: (newBalance: number) => void;
    allUserProfiles: Profile[];
    onMintNFT: (nftDetails: Omit<NFT, 'id' | 'creator' | 'ownerEmail'>) => boolean;
}

const fileToDataUrl = (file: File): Promise<string> => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
});

const MintNFTForm: React.FC<{ onMintNFT: MarketplaceProps['onMintNFT'], onMinted: () => void }> = ({ onMintNFT, onMinted }) => {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [price, setPrice] = useState('');
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [licenseType, setLicenseType] = useState<NFT['licenseType']>('Personal');
    const [error, setError] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const licenseOptions = {
        'Personal': 'Buyer can use for personal, non-commercial purposes (e.g., profile picture).',
        'Limited Commercial': 'Buyer gets limited commercial rights (e.g., up to $1,000 revenue from projects using the art).',
        'Full Commercial': 'Buyer gets unlimited commercial rights to use the art.',
        'CC0': 'Creative Commons Zero. No rights reserved, dedicated to the public domain.',
    };

    const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setImageFile(file);
            const dataUrl = await fileToDataUrl(file);
            setImagePreview(dataUrl);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (!name.trim() || !price || !imageFile || !imagePreview) {
            setError('Please fill all required fields and upload an image.');
            return;
        }
        const priceNum = parseInt(price, 10);
        if (isNaN(priceNum) || priceNum <= 0) {
            setError('Please enter a valid price.');
            return;
        }

        const success = onMintNFT({
            name,
            description,
            imageUrl: imagePreview,
            price: priceNum,
            licenseType,
            licenseDescription: licenseOptions[licenseType],
        });

        if (success) {
            alert('NFT minted successfully! (Cost: 25 ADT)');
            onMinted(); // Switch back to NFT view
        }
    };

    return (
        <div className="p-6 rounded-2xl aura-glass">
            <h3 className="text-xl font-bold font-orbitron text-text-primary mb-4">Create & License Your NFT</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="md:col-span-1">
                        <input type="file" accept="image/*" ref={fileInputRef} onChange={handleImageChange} className="hidden" />
                        <button type="button" onClick={() => fileInputRef.current?.click()} className="w-full aspect-square bg-bg-primary/50 rounded-lg flex flex-col items-center justify-center border-2 border-dashed border-glass-border hover:border-accent-primary transition-colors">
                            {imagePreview ? (
                                <img src={imagePreview} alt="preview" className="w-full h-full object-cover rounded-lg" />
                            ) : (
                                <>
                                    <UploadIcon className="w-8 h-8 text-text-secondary" />
                                    <span className="text-xs text-text-secondary mt-2">Upload Image</span>
                                </>
                            )}
                        </button>
                    </div>
                    <div className="md:col-span-2 space-y-4">
                        <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="NFT Name" required className="w-full bg-bg-secondary p-3 rounded-lg text-sm" />
                        <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Description..." rows={3} className="w-full bg-bg-secondary p-3 rounded-lg text-sm" />
                        <input type="number" value={price} onChange={e => setPrice(e.target.value)} placeholder="Price in ADT" required className="w-full bg-bg-secondary p-3 rounded-lg text-sm" />
                    </div>
                </div>
                <div>
                    <label className="text-sm font-semibold text-text-primary mb-2 block">Usage License</label>
                    <div className="space-y-2">
                        {Object.entries(licenseOptions).map(([key, desc]) => (
                            <div key={key} onClick={() => setLicenseType(key as NFT['licenseType'])} className={`p-3 rounded-lg cursor-pointer transition-colors border ${licenseType === key ? 'bg-accent-primary/20 border-accent-primary' : 'bg-bg-secondary/50 border-transparent hover:bg-bg-secondary'}`}>
                                <p className="font-semibold text-text-primary">{key}</p>
                                <p className="text-xs text-text-secondary">{desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
                {error && <p className="text-sm text-red-400 text-center">{error}</p>}
                <button type="submit" className="w-full py-3 font-semibold rounded-lg bg-accent-primary text-bg-primary hover:opacity-90 disabled:opacity-50">Mint NFT (25 ADT)</button>
            </form>
        </div>
    );
};


const TokenExchange: React.FC<{ currentUserProfile: Profile, onUpdateBalance: (newBalance: number) => void }> = ({ currentUserProfile, onUpdateBalance }) => {
    const [adtAmount, setAdtAmount] = useState('');
    const [receiveAmount, setReceiveAmount] = useState('');
    
    const ADT_TO_ETH_RATE = 0.00015;

    const handleAdtChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        if (/^\d*\.?\d*$/.test(value)) {
            setAdtAmount(value);
            const adt = parseFloat(value);
            if (!isNaN(adt)) {
                setReceiveAmount((adt * ADT_TO_ETH_RATE).toFixed(5));
            } else {
                setReceiveAmount('');
            }
        }
    };
    
    const handleSwap = () => {
        const amountToSwap = parseFloat(adtAmount);
        if(isNaN(amountToSwap) || amountToSwap <= 0 || amountToSwap > currentUserProfile.adtBalance) {
            alert("Invalid amount or insufficient balance.");
            return;
        }
        onUpdateBalance(currentUserProfile.adtBalance - amountToSwap);
        alert(`Successfully swapped ${amountToSwap} ADT for ${receiveAmount} ETH (simulation).`);
        setAdtAmount('');
        setReceiveAmount('');
    };

    return (
        <div className="p-6 rounded-2xl aura-glass">
            <h3 className="text-xl font-bold font-orbitron text-text-primary mb-4">Token Exchange</h3>
            <div className="space-y-4">
                <div>
                    <label className="text-xs text-text-secondary">You Swap</label>
                    <div className="flex items-center mt-1 p-3 rounded-lg bg-bg-primary/50">
                        <input type="text" value={adtAmount} onChange={handleAdtChange} placeholder="0.0" className="w-full bg-transparent text-xl font-mono focus:outline-none"/>
                        <div className="flex items-center gap-2 font-semibold"><AwardIcon className="w-5 h-5 text-accent-tertiary"/> ADT</div>
                    </div>
                    <p className="text-xs text-right text-text-secondary mt-1">Balance: {currentUserProfile.adtBalance.toLocaleString()}</p>
                </div>
                <div>
                    <label className="text-xs text-text-secondary">You Receive (est.)</label>
                    <div className="flex items-center mt-1 p-3 rounded-lg bg-bg-primary/50">
                        <input type="text" value={receiveAmount} readOnly placeholder="0.0" className="w-full bg-transparent text-xl font-mono focus:outline-none"/>
                        <div className="font-semibold">ETH</div>
                    </div>
                     <p className="text-xs text-text-secondary mt-1">1 ADT ≈ {ADT_TO_ETH_RATE} ETH</p>
                </div>
                <button onClick={handleSwap} className="w-full py-3 font-semibold rounded-lg bg-accent-primary text-bg-primary hover:opacity-90 disabled:opacity-50">Swap Tokens</button>
            </div>
        </div>
    );
};

const Marketplace: React.FC<MarketplaceProps> = ({ nfts, currentUserProfile, onBuyNFT, onUpdateBalance, allUserProfiles, onMintNFT }) => {
    const [activeTab, setActiveTab] = useState<'nfts' | 'exchange' | 'mint'>('nfts');

    const sortedNfts = useMemo(() => {
        return [...nfts].sort((a,b) => {
             if (a.ownerEmail === currentUserProfile.email) return 1;
             if (b.ownerEmail === currentUserProfile.email) return -1;
             return b.price - a.price;
        })
    }, [nfts, currentUserProfile.email]);

    return (
        <div>
            <div className="p-2 rounded-xl aura-glass mb-4 flex items-center justify-center gap-2">
                <button onClick={() => setActiveTab('nfts')} className={`feed-filter-pill px-4 py-1.5 text-sm font-semibold rounded-lg ${activeTab === 'nfts' ? 'active' : 'text-text-secondary'}`}>NFTs</button>
                <button onClick={() => setActiveTab('exchange')} className={`feed-filter-pill px-4 py-1.5 text-sm font-semibold rounded-lg ${activeTab === 'exchange' ? 'active' : 'text-text-secondary'}`}>Exchange</button>
                <button onClick={() => setActiveTab('mint')} className={`feed-filter-pill px-4 py-1.5 text-sm font-semibold rounded-lg ${activeTab === 'mint' ? 'active' : 'text-text-secondary'}`}>Mint NFT</button>
            </div>

            {activeTab === 'nfts' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {sortedNfts.map(nft => (
                        <NFTCard 
                            key={nft.id} 
                            nft={nft} 
                            currentUserProfile={currentUserProfile} 
                            onBuyNFT={onBuyNFT}
                            allUserProfiles={allUserProfiles}
                        />
                    ))}
                </div>
            )}
            {activeTab === 'exchange' && (
                <TokenExchange currentUserProfile={currentUserProfile} onUpdateBalance={onUpdateBalance} />
            )}
            {activeTab === 'mint' && (
                <MintNFTForm onMintNFT={onMintNFT} onMinted={() => setActiveTab('nfts')} />
            )}
        </div>
    );
};

export default Marketplace;
