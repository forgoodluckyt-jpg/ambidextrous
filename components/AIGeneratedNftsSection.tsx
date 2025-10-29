
import React from 'react';

const nftImages = [
    "https://storage.googleapis.com/aistudio-hosting/workspace-assets/pixel-nft-prism.png",
    "https://storage.googleapis.com/aistudio-hosting/workspace-assets/pixel-nft-orb.png",
    "https://storage.googleapis.com/aistudio-hosting/workspace-assets/pixel-nft-construct.png",
    "https://storage.googleapis.com/aistudio-hosting/workspace-assets/pixel-nft-quantum.png",
    "https://storage.googleapis.com/aistudio-hosting/workspace-assets/pixel-nft-1.png",
    "https://storage.googleapis.com/aistudio-hosting/workspace-assets/pixel-nft-2.png",
    "https://storage.googleapis.com/aistudio-hosting/workspace-assets/pixel-nft-3.png",
    "https://storage.googleapis.com/aistudio-hosting/workspace-assets/pixel-nft-4.png",
    "https://storage.googleapis.com/aistudio-hosting/workspace-assets/pixel-nft-5.png",
    "https://storage.googleapis.com/aistudio-hosting/workspace-assets/pixel-nft-6.png",
];

const AIGeneratedNftsSection: React.FC = () => {
    const duplicatedImages = [...nftImages, ...nftImages];

    return (
        <section className="py-20 sm:py-28 bg-bg-secondary overflow-hidden">
            <div className="container mx-auto px-4">
                <div className="text-center mb-12">
                    <h2 className="text-4xl sm:text-5xl font-bold font-orbitron tracking-wider text-text-primary">
                        AI-Generated Showcase
                    </h2>
                    <p className="mt-4 max-w-2xl mx-auto text-lg text-text-secondary">
                        A curated collection of unique digital assets, crafted by our creative AI.
                    </p>
                </div>
                <div className="scrolling-gallery-container">
                    <div className="scrolling-gallery">
                        {duplicatedImages.map((src, index) => (
                            <div key={index} className="gallery-item">
                                <img
                                    src={src}
                                    alt={`AI-generated NFT ${index + 1}`}
                                    className="w-full h-full object-cover pixelated-nft"
                                />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default AIGeneratedNftsSection;
