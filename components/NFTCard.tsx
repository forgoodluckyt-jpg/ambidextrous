
import React from 'react';
import { NFT, Profile } from '../App';
import { AwardIcon, VerifiedBadgeIcon, FileTextIcon } from './icons';

interface NFTCardProps {
    nft: NFT;
    currentUserProfile: Profile;
    onBuyNFT: (nftId: number) => void;
    allUserProfiles: Profile[];
}

const NFTCard: React.FC<NFTCardProps> = ({ nft, currentUserProfile, onBuyNFT, allUserProfiles }) => {
    const isOwner = nft.ownerEmail === currentUserProfile.email;
    const canAfford = currentUserProfile.adtBalance >= nft.price;
    const creator = allUserProfiles.find(p => p.email === nft.creator.email);

    return (
        <div className="aura-glass rounded-2xl p-4 flex flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-accent-secondary/20">
            <div className="aspect-square w-full rounded-xl overflow-hidden relative">
                <img src={nft.imageUrl} alt={nft.name} className="w-full h-full object-cover pixelated-nft" />
            </div>
            <div className="mt-4 flex-grow flex flex-col">
                <h3 className="text-lg font-bold text-text-primary truncate">{nft.name}</h3>
                
                {creator && (
                    <div className="flex items-center gap-2 mt-1 text-xs text-text-secondary">
                        <img src={creator.picture} alt={creator.name} className="w-5 h-5 rounded-full object-cover" />
                        <span className="truncate">by {creator.name}</span>
                        {creator.verified && <VerifiedBadgeIcon className="w-3 h-3 flex-shrink-0" />}
                    </div>
                )}
                
                <div className="flex items-center gap-2 mt-2 text-xs text-text-secondary" title={nft.licenseDescription}>
                    <FileTextIcon className="w-4 h-4" />
                    <span>{nft.licenseType} Use License</span>
                </div>


                <div className="mt-auto pt-4 flex justify-between items-center">
                    <div>
                        <p className="text-xs text-text-secondary">Price</p>
                        <div className="flex items-center gap-2 font-bold text-text-primary">
                            <AwardIcon className="w-5 h-5 text-accent-tertiary" />
                            <span>{nft.price.toLocaleString()}</span>
                        </div>
                    </div>
                    {isOwner ? (
                        <button disabled className="px-6 py-2 text-sm font-semibold rounded-lg bg-bg-secondary text-accent-primary">Owned</button>
                    ) : (
                        <button 
                            onClick={() => onBuyNFT(nft.id)} 
                            disabled={!canAfford} 
                            className="px-6 py-2 text-sm font-semibold rounded-lg bg-accent-primary text-bg-primary hover:opacity-90 disabled:bg-bg-secondary disabled:text-text-secondary disabled:cursor-not-allowed transition-colors"
                        >
                            {canAfford ? 'Buy' : 'Insuff. Funds'}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default NFTCard;
