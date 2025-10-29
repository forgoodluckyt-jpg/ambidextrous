
import React, { useEffect } from 'react';
import { Profile, Task, AppView } from '../App';
import RemindersWidget from './RemindersWidget';
import { ProdNetTab } from './ProdNetPage';
import { FlameIcon } from './icons';

interface HeroSectionProps {
  user?: Profile;
  tasks?: Task[];
  onNavigate?: (view: AppView, profile?: Profile, options?: { prodNetTab?: ProdNetTab }) => void;
}

const HeroSection: React.FC<HeroSectionProps> = ({ user, tasks, onNavigate }) => {
  useEffect(() => {
    if (!user) {
      const intervalId = setInterval(() => {
        if (window.google?.accounts?.id) {
          const buttonContainer = document.getElementById('google-signin-button-hero');
          if (buttonContainer && !buttonContainer.hasChildNodes()) {
            window.google.accounts.id.renderButton(
              buttonContainer,
              { theme: 'outline', size: 'large', type: 'standard', text: 'signup_with' }
            );
          }
          clearInterval(intervalId);
        }
      }, 100);
      return () => clearInterval(intervalId);
    }
  }, [user]);

  return (
    <section className="min-h-[calc(100vh-104px)] flex items-center justify-center text-center relative overflow-hidden py-20">
      <div className="container mx-auto px-4 z-10">
        <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-orbitron font-bold tracking-wider uppercase liquid-aurora-text">
           <span className="block hero-reveal" style={{ animationDelay: '0.2s' }}>Transcend the</span>
           <span className="block hero-reveal" style={{ animationDelay: '0.4s' }}>Workflow.</span>
        </h1>
        
        {user ? (
          <>
            <p className="mt-8 max-w-2xl mx-auto text-lg sm:text-xl text-text-secondary hero-reveal" style={{ animationDelay: '0.6s' }}>
                Welcome back, <span className="font-semibold text-text-primary">{user.name.split(' ')[0]}</span>!
                {user.productivityStreak > 0 && (
                    <span className="inline-flex items-center gap-1.5 ml-2 font-semibold text-accent-secondary" style={{filter: 'drop-shadow(0 0 5px var(--glow-secondary))'}}>
                        <FlameIcon className="w-5 h-5" />
                        {user.productivityStreak}-day streak!
                    </span>
                )}
            </p>
            {tasks && onNavigate && (
                <div className="mt-12 hero-reveal" style={{ animationDelay: '0.8s' }}>
                    <RemindersWidget tasks={tasks} onNavigate={onNavigate} />
                </div>
            )}
          </>
        ) : (
          <>
            <p className="mt-8 max-w-2xl mx-auto text-lg sm:text-xl text-text-secondary hero-reveal" style={{ animationDelay: '0.6s' }}>
              Ambidextrous AI is the unified workspace where your strategy, execution, and growth converge into a singular, intelligent flow.
            </p>
            <div className="mt-12 flex flex-col sm:flex-row justify-center items-center gap-4 hero-reveal" style={{ animationDelay: '0.8s' }}>
                <a href="#features" className="px-8 py-4 w-full sm:w-auto font-semibold text-lg text-bg-primary bg-text-primary rounded-xl hover:bg-accent-primary transition-all duration-300 transform hover:scale-105 shadow-lg shadow-accent-primary/20">
                    Explore Features
                </a>
                <div className="relative group w-full sm:w-auto">
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-accent-secondary to-accent-primary rounded-lg blur opacity-60 group-hover:opacity-90 transition duration-1000 group-hover:duration-200"></div>
                    <div id="google-signin-button-hero" className="relative aura-glass rounded-lg"></div>
                </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
};

export default HeroSection;
