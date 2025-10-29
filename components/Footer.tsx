
import React from 'react';
import { InstagramIcon } from './icons';

const Footer: React.FC = () => {
    const instagramUrl = "https://www.instagram.com/teamambidextrous/";

    return (
        <footer className="py-12 border-t border-glass-border bg-bg-secondary">
            <div className="container mx-auto px-4 text-center text-text-secondary">
                <div className="flex justify-center items-center space-x-4 mb-6">
                    <a 
                        href={instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group relative"
                    >
                        <InstagramIcon className="w-8 h-8 text-text-secondary group-hover:text-accent-secondary transition-colors" />
                    </a>
                </div>
                <p className="text-sm">&copy; {new Date().getFullYear()} Ambidextrous. All rights reserved.</p>
            </div>
        </footer>
    );
};

export default Footer;