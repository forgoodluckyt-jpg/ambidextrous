import React, { useEffect, useRef } from 'react';
import { BellIcon, SparkleIcon } from './icons';

const useIntersectionObserver = (options: IntersectionObserverInit) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    }, options);

    const currentRef = ref.current;
    if (currentRef) {
      observer.observe(currentRef);
    }

    return () => {
      if (currentRef) {
        observer.unobserve(currentRef);
      }
    };
  }, [options]);

  return ref;
};


const IntelligentRemindersSection: React.FC = () => {
  const sectionRef = useIntersectionObserver({ threshold: 0.3 });

  return (
    <section id="reminders" className="py-20 sm:py-28 bg-bg-primary overflow-hidden">
      <div ref={sectionRef} className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold font-orbitron tracking-wider text-text-primary scroll-reveal">
            Never Miss A Beat
          </h2>
          <p className="mt-4 max-w-3xl mx-auto text-lg text-text-secondary scroll-reveal" style={{ transitionDelay: '200ms' }}>
            Ambidextrous analyzes your workflow to deliver smart, timely reminders exactly when you need them, keeping you ahead of your deadlines without the noise.
          </p>
        </div>

        <div className="relative max-w-4xl mx-auto h-[450px] flex items-center justify-center perspective-[1000px]">
          {/* Main Holographic Panel */}
          <div className="relative w-full h-full p-6 aura-glass rounded-2xl border border-glass-border scroll-reveal hologram-panel">
            <div className="hologram-grid-bg"></div>
            
            {/* Timeline Events */}
            <div className="relative z-10 h-full">
              {/* Event 1 */}
              <div className="absolute top-[20%] left-[10%] w-1/3">
                  <div className="p-3 rounded-lg bg-bg-primary/50 border border-glass-border event-card">
                      <p className="font-bold text-sm text-text-primary">Q4 Strategy Deck</p>
                      <p className="text-xs text-text-secondary">Due: Today, 5:00 PM</p>
                  </div>
              </div>
              
              {/* Event 2 */}
              <div className="absolute top-[55%] left-[50%] w-1/3">
                  <div className="p-3 rounded-lg bg-bg-primary/50 border border-glass-border event-card">
                      <p className="font-bold text-sm text-text-primary">Sync with Design Team</p>
                      <p className="text-xs text-text-secondary">Today, 3:00 PM</p>
                  </div>
              </div>
              
              {/* Scanline */}
              <div className="reminder-scanline"></div>
            </div>

            {/* Notification 1 */}
            <div className="absolute top-[15%] left-[45%] w-64 reminder-notification" style={{ animationDelay: '2s' }}>
                <div className="p-3 rounded-lg aura-glass border-2 border-accent-secondary shadow-lg">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 flex-shrink-0 rounded-full bg-accent-secondary/20 flex items-center justify-center">
                            <SparkleIcon className="w-5 h-5 text-accent-secondary" />
                        </div>
                        <div>
                            <p className="font-bold text-sm text-text-primary">Heads up!</p>
                            <p className="text-xs text-text-secondary">Strategy Deck is due in 1 hour. Maria just pushed final figures.</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Notification 2 */}
            <div className="absolute top-[50%] left-[10%] w-64 reminder-notification" style={{ animationDelay: '3.5s' }}>
                <div className="p-3 rounded-lg aura-glass border-2 border-accent-primary shadow-lg">
                     <div className="flex items-center gap-2">
                        <div className="w-8 h-8 flex-shrink-0 rounded-full bg-accent-primary/20 flex items-center justify-center">
                            <BellIcon className="w-5 h-5 text-accent-primary" />
                        </div>
                        <div>
                            <p className="font-bold text-sm text-text-primary">Upcoming Meeting</p>
                            <p className="text-xs text-text-secondary">Your sync with the Design Team is in 15 minutes.</p>
                        </div>
                    </div>
                </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default IntelligentRemindersSection;
