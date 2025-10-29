
import React, { useState, useEffect, useRef } from 'react';
import { SmartSchedulingIcon, CheckCircleIcon, TrendingDownIcon, BellIcon, PhoneIcon, MicOffIcon, SparkleIcon, CalendarIcon } from './icons';

// Custom hook for animating number count-up
const useCountUp = (endValue: number, duration: number = 2000) => {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          let start = 0;
          const end = Math.abs(endValue);
          const startTime = Date.now();

          const frame = () => {
            const now = Date.now();
            const progress = Math.min((now - startTime) / duration, 1);
            const current = Math.floor(end * progress);
            setCount(endValue < 0 ? -current : current);

            if (progress < 1) {
              requestAnimationFrame(frame);
            }
          };
          requestAnimationFrame(frame);
          observer.disconnect(); // Animate only once
        }
      },
      { threshold: 0.1 }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, [endValue, duration]);

  return { count, ref };
};

// --- Glass Card Wrapper ---
const GlassCard: React.FC<{ children: React.ReactNode, className?: string, delay?: string }> = ({ children, className = '', delay = '0s' }) => (
    <div
        className={`relative p-4 sm:p-6 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 overflow-hidden grain-overlay scroll-animate transform-gpu hover:-translate-y-1 hover:border-cyan-400/30 transition-all duration-300 ${className}`}
        style={{ animationDelay: delay }}
    >
        <div className="absolute top-0 left-0 w-full h-full opacity-0 hover:opacity-10 transition-opacity duration-500 bg-gradient-radial from-cyan-400/20 to-transparent"></div>
        <div className="relative z-10 h-full flex flex-col">
            {children}
        </div>
    </div>
);

// --- Sub-components for the Dashboard ---

const PerformanceHighlights: React.FC = () => {
    const Stat: React.FC<{ icon: React.ReactNode; value: number; label: string; symbol?: string; colorClass: string; }> = ({ icon, value, label, symbol, colorClass }) => {
        const { count, ref } = useCountUp(value);
        return (
            <div className="flex items-center gap-4">
                <div className={`flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-lg bg-black/20 ${colorClass} text-white icon-glow`}>
                    {icon}
                </div>
                <div>
                    <span ref={ref} className="text-2xl font-orbitron font-bold text-white">
                        {count}{symbol}
                    </span>
                    <p className="text-xs text-gray-400">{label}</p>
                </div>
            </div>
        );
    };

    return (
        <GlassCard className="col-span-2 md:col-span-1" delay="0.1s">
            <div className="flex flex-col justify-around h-full space-y-4">
                <Stat icon={<SmartSchedulingIcon className="w-5 h-5"/>} label="Meetings Auto-Synced" value={98} symbol="%" colorClass="text-green-400" />
                <Stat icon={<CheckCircleIcon className="w-5 h-5"/>} label="Tasks On Time" value={94} symbol="%" colorClass="text-cyan-400" />
                <Stat icon={<TrendingDownIcon className="w-5 h-5"/>} label="Stress Reduction" value={-37} symbol="%" colorClass="text-fuchsia-400" />
            </div>
        </GlassCard>
    );
};

const SmartNotifications: React.FC = () => {
    const notifications = [
        { icon: <BellIcon className="w-5 h-5 text-yellow-400"/>, text: "Design sprint starts in 15 mins — slides ready." },
        { icon: <span className="text-xl">☀️</span>, text: "Morning focus mode activated." },
        { icon: <MicOffIcon className="w-5 h-5 text-fuchsia-400"/>, text: "Smart Silence activated — you’re in a meeting." },
    ];
    const [currentIndex, setCurrentIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentIndex(prev => (prev + 1) % notifications.length);
        }, 3500);
        return () => clearInterval(interval);
    }, [notifications.length]);

    return (
        <GlassCard className="col-span-2 md:col-span-1" delay="0.2s">
            <h3 className="text-lg font-bold font-orbitron text-white mb-4">Smart Notifications</h3>
            <div className="flex-grow flex items-center justify-center">
                <div className="relative w-full h-20">
                    {notifications.map((note, index) => (
                        <div
                            key={index}
                            className={`absolute inset-0 transition-opacity duration-500 ${currentIndex === index ? 'opacity-100' : 'opacity-0'}`}
                        >
                            {currentIndex === index && (
                                <div className="p-3 rounded-xl bg-black/30 backdrop-blur-sm border border-white/10 flex items-center gap-3 animate-ios-notification">
                                    <div className="flex-shrink-0">{note.icon}</div>
                                    <p className="text-gray-200 text-sm">{note.text}</p>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </GlassCard>
    );
};

const IntelligentFeatures: React.FC = () => {
    return (
        <GlassCard className="col-span-2" delay="0.3s">
            <h3 className="text-lg font-bold font-orbitron text-white mb-4">Proactive AI Actions</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-grow">
                {/* Smart Silence */}
                <div className="relative flex flex-col items-center justify-center p-4 rounded-lg bg-black/20 text-center h-48">
                    <h4 className="font-semibold text-white mb-2">Smart Silence</h4>
                    <p className="text-xs text-gray-400 mb-4">Auto-silences during meetings.</p>
                    <div className="relative w-16 h-16">
                         {/* Sound waves */}
                        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 60 60">
                           <circle cx="30" cy="30" r="10" stroke="#0ff" fill="none" className="animate-wave-fade" style={{animationDelay: '0s'}}/>
                           <circle cx="30" cy="30" r="10" stroke="#0ff" fill="none" className="animate-wave-fade" style={{animationDelay: '0.5s'}}/>
                           <circle cx="30" cy="30" r="10" stroke="#0ff" fill="none" className="animate-wave-fade" style={{animationDelay: '1s'}}/>
                        </svg>
                        <div className="absolute inset-0 m-auto w-8 h-8 text-cyan-300 feature-icon-fade" style={{ animationDelay: '0s' }}>
                          <PhoneIcon className="w-full h-full"/>
                        </div>
                        <div className="absolute inset-0 m-auto w-8 h-8 text-fuchsia-400 feature-icon-fade" style={{ animationDelay: '2s' }}>
                          <MicOffIcon className="w-full h-full" />
                        </div>
                    </div>
                </div>
                {/* Proactive AI */}
                 <div className="relative flex flex-col items-center justify-center p-4 rounded-lg bg-black/20 text-center h-48 overflow-hidden">
                    <h4 className="font-semibold text-white mb-2">Proactive Assistant</h4>
                    <p className="text-xs text-gray-400 mb-4">Sets alarms & reminders for you.</p>
                    <div className="relative w-24 h-24 flex items-center justify-center">
                        <div className="absolute w-16 h-16 bg-gradient-to-br from-cyan-900 to-fuchsia-900 rounded-full animate-orb-pulse"></div>
                        <div className="absolute w-full h-full -z-10">
                            <CalendarIcon className="w-10 h-10 text-cyan-400 opacity-20"/>
                        </div>
                        <div className="absolute w-20 h-20 border-t-2 border-cyan-400 rounded-full animate-spin-slow"></div>
                         <div className="absolute top-0 w-1 h-full bg-cyan-400/50 blur-[1px] animate-scan-line"></div>
                        <SparkleIcon className="w-8 h-8 text-yellow-300 icon-glow z-10"/>
                    </div>
                </div>
            </div>
        </GlassCard>
    );
};


// --- Main Component ---
const GrowthInMotion: React.FC = () => {
    const ctaRef = useRef<HTMLButtonElement>(null);

    const handleCtaClick = (e: React.MouseEvent<HTMLButtonElement>) => {
        const btn = ctaRef.current;
        if (!btn) return;

        const rect = btn.getBoundingClientRect();
        const ripple = document.createElement('span');
        const size = Math.max(rect.width, rect.height);
        
        ripple.style.width = ripple.style.height = `${size}px`;
        ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
        ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
        ripple.classList.add('ripple');
        
        const existingRipple = btn.getElementsByClassName('ripple')[0];
        if (existingRipple) {
            existingRipple.remove();
        }
        
        btn.appendChild(ripple);
    };

    return (
        <section id="growth-in-motion" className="py-20 sm:py-28">
            <div className="container mx-auto px-4">
                <div className="text-center mb-16">
                    <h2 className="text-3xl sm:text-4xl font-bold font-orbitron tracking-wider text-white scroll-animate">
                        Watch Your Growth in Motion
                    </h2>
                    <p className="mt-4 max-w-2xl mx-auto text-lg text-gray-400 scroll-animate" style={{animationDelay: '0.2s'}}>
                        Ambidextrous doesn’t just manage time — it manages your world.
                    </p>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                    <PerformanceHighlights />
                    <SmartNotifications />
                    <IntelligentFeatures />
                </div>
                
                <div className="mt-16 text-center scroll-animate" style={{animationDelay: '0.4s'}}>
                    <div className="relative group inline-block">
                        <div className="absolute -inset-0.5 bg-gradient-to-r from-fuchsia-600 to-cyan-600 rounded-lg blur opacity-60 group-hover:opacity-90 transition duration-1000 group-hover:duration-200 animate-pulse"></div>
                        <button
                            ref={ctaRef}
                            onClick={handleCtaClick}
                            className="relative ripple-btn px-8 py-4 bg-[#0a0a1a] rounded-lg text-lg font-semibold text-white leading-none transform transition-transform duration-300 group-hover:scale-105"
                        >
                            Activate My AI Dashboard
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default GrowthInMotion;