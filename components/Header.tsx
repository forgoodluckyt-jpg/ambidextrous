
import React from 'react';
import { AppView, Theme } from '../App';
import { SunIcon, MoonIcon } from './icons';

interface HeaderProps {
    user: { name: string; picture: string } | null;
    onLogout: () => void;
    onNavigate: (view: AppView) => void;
    theme: Theme;
    toggleTheme: () => void;
}

const ThemeToggle: React.FC<{ theme: Theme, toggleTheme: () => void }> = ({ theme, toggleTheme }) => (
  <button onClick={toggleTheme} className="w-10 h-10 rounded-full flex items-center justify-center aura-glass focus:outline-none focus:ring-2 focus:ring-accent-primary" aria-label="Toggle theme">
    <div className="relative w-6 h-6">
      <SunIcon className={`absolute inset-0 transition-all duration-300 ${theme === 'light' ? 'opacity-100 transform rotate-0 scale-100' : 'opacity-0 transform -rotate-90 scale-0'}`} />
      <MoonIcon className={`absolute inset-0 transition-all duration-300 ${theme === 'dark' ? 'opacity-100 transform rotate-0 scale-100' : 'opacity-0 transform rotate-90 scale-0'}`} />
    </div>
  </button>
);

const Header: React.FC<HeaderProps> = ({ user, onLogout, onNavigate, theme, toggleTheme }) => {

  return (
    <header className="sticky top-4 z-50 mx-4 sm:mx-8 my-4">
      <div className="container mx-auto flex justify-between items-center py-3 px-6 aura-glass rounded-2xl">
        <button onClick={() => onNavigate('home')} className="text-2xl font-orbitron font-bold tracking-wider text-text-primary uppercase transition-colors hover:text-accent-primary">
          Ambidextrous
        </button>
        
        <div className="flex items-center space-x-2 sm:space-x-4">
          <ThemeToggle theme={theme} toggleTheme={toggleTheme} />
          {user ? (
            <>
              <button
                onClick={() => onNavigate('profile')}
                className="flex items-center space-x-3 p-1 pr-4 rounded-full aura-glass hover:bg-accent-primary/10 transition-colors"
              >
                <img src={user.picture} alt={user.name} className="w-8 h-8 rounded-full border-2 border-accent-primary object-cover" />
                <span className="font-semibold text-text-primary hidden sm:block">{user.name.split(' ')[0]}</span>
              </button>
              <button 
                onClick={onLogout} 
                className="px-4 py-2 text-sm font-semibold text-text-primary bg-accent-secondary/10 rounded-lg hover:bg-accent-secondary/20 border border-transparent hover:border-accent-secondary/50 transition-all"
              >
                Logout
              </button>
            </>
          ) : (
            <a href="#signup" className="px-5 py-2 text-sm font-semibold text-text-primary bg-accent-primary/10 rounded-lg hover:bg-accent-primary/20 border border-transparent hover:border-accent-primary/50 transition-all">
                Sign Up
            </a>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
