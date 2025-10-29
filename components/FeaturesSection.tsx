import React, { useEffect, useRef } from 'react';
import { AiEmailDraftingIcon, IntelligentNotificationsIcon, SmartSchedulingIcon, TaskIntegrationIcon } from './icons';

// --- ANIMATION COMPONENTS ---
const SmartSchedulingAnimation = () => (
  <div className="p-4 aura-glass rounded-2xl aspect-video flex flex-col justify-center overflow-hidden">
    <div className="font-sans text-sm space-y-2">
      {[
        { time: '10:00 AM', title: 'Project Sync', color: 'bg-accent-primary' },
        { time: '1:00 PM', title: 'Design Review', color: 'bg-accent-secondary' },
        { time: '3:30 PM', title: 'Client Call', color: 'bg-accent-tertiary' }
      ].map((item, i) => (
        <div key={i} className={`flex items-center gap-2 p-2 rounded-lg opacity-0 calendar-item-${i+1}`}>
          <span className="font-semibold text-text-secondary w-20">{item.time}</span>
          <div className={`flex-grow p-2 rounded ${item.color} text-white font-semibold shadow-md`} style={{boxShadow: `0 4px 10px -2px ${item.color}80`}}>{item.title}</div>
        </div>
      ))}
    </div>
  </div>
);

const AIEmailAnimation = () => (
    <div className="p-4 aura-glass rounded-2xl aspect-video flex items-center justify-center perspective-[800px]">
        <div className="hologram w-full max-w-md p-4 rounded-lg bg-bg-primary/50 border border-glass-border relative">
            <div className="hologram-scanline"></div>
            <div className="absolute inset-0 bg-grid-pattern opacity-10"></div>
            <div className="flex items-center gap-2 text-xs text-text-secondary border-b border-glass-border pb-2">
                <div className="w-2 h-2 rounded-full bg-red-500"></div>
                <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                <div className="w-2 h-2 rounded-full bg-green-500"></div>
            </div>
            <div className="mt-3 font-mono text-sm text-text-primary overflow-hidden">
                <span className="ai-typing-text whitespace-nowrap">Follow up on the Q3 proposal...</span>
                <span className="ai-typing-cursor inline-block w-0.5 h-4 bg-accent-primary align-middle"></span>
            </div>
        </div>
        <style>{`.bg-grid-pattern { background-image: linear-gradient(var(--glass-border) 1px, transparent 1px), linear-gradient(to right, var(--glass-border) 1px, transparent 1px); background-size: 20px 20px; }`}</style>
    </div>
);


const TaskIntegrationAnimation = () => (
  <div className="p-4 aura-glass rounded-2xl aspect-video flex flex-col justify-center overflow-hidden">
    <div className="font-sans text-sm space-y-3">
      {[ 'Finalize pitch deck', 'Schedule team offsite', 'Review Q3 budget' ].map((task, i) => (
        <div key={i} className="flex items-center gap-3 p-2 rounded-lg bg-bg-primary/50">
          <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24">
            <rect x="3" y="3" width="18" height="18" rx="4" stroke="var(--text-secondary)" strokeWidth="2" fill="none"/>
            <polyline points="8 12 11 15 16 9" stroke="var(--accent-tertiary)" strokeWidth="3" fill="none" strokeDasharray="24" strokeDashoffset="24" className="task-check-path" style={{animationDelay: `${0.5 + i*0.2}s`}}/>
          </svg>
          <span className="text-text-primary">{task}</span>
        </div>
      ))}
    </div>
  </div>
);

const IntelligentNotificationsAnimation = () => (
  <div className="p-4 aura-glass rounded-2xl aspect-video flex items-center justify-center overflow-hidden">
    <div className="relative">
      <div className="relative w-16 h-16 text-text-primary">
        <IntelligentNotificationsIcon className="w-full h-full"/>
        <div className="absolute top-0 left-0 w-full h-full rounded-full notification-ping-circle" style={{boxShadow: '0 0 0 2px var(--accent-primary)'}}></div>
      </div>
      <div className="absolute top-full left-1/2 -translate-x-1/2 mt-4 w-64 p-3 rounded-lg aura-glass opacity-0 notification-card">
        <p className="font-bold text-sm text-text-primary">Project Deadline Approaching</p>
        <p className="text-xs text-text-secondary mt-1">"Quantum Leap" final report due in 3 hours.</p>
      </div>
    </div>
  </div>
);


// --- MAIN COMPONENT ---
interface FeaturePanelProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  visual: React.ReactNode;
  align: 'left' | 'right';
  accentColor: string;
}

const useIntersectionObserver = (options: IntersectionObserverInit) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    }, options);

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => {
      if (ref.current) {
        observer.unobserve(ref.current);
      }
    };
  }, [options]);

  return ref;
};

const FeaturePanel: React.FC<FeaturePanelProps> = ({ icon, title, description, visual, align, accentColor }) => {
  const ref = useIntersectionObserver({ threshold: 0.3 });
  const isRightAligned = align === 'right';

  return (
    <div ref={ref} className="min-h-[70vh] flex items-center justify-center py-20">
      <div className={`container mx-auto px-4 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center`}>
        <div className={`scroll-reveal ${isRightAligned ? 'lg:order-2' : ''}`}>
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-12 h-12 flex items-center justify-center rounded-lg aura-glass" style={{ color: accentColor }}>
              {icon}
            </div>
            <h3 className="text-3xl sm:text-4xl font-bold font-orbitron text-text-primary">{title}</h3>
          </div>
          <p className="text-lg text-text-secondary">{description}</p>
        </div>
        <div className={`scroll-reveal ${isRightAligned ? 'lg:order-1' : ''}`} style={{ transitionDelay: '200ms' }}>
          {visual}
        </div>
      </div>
    </div>
  );
};

const FeaturesSection: React.FC = () => {
  // Fix: Add 'as const' to infer the correct literal type for the 'align' property.
  const features = [
    {
      icon: <SmartSchedulingIcon className="w-7 h-7" />,
      title: "Smart Scheduling",
      description: "Our AI finds the optimal meeting times for everyone, instantly resolving conflicts and respecting focus time. It's coordination on autopilot.",
      align: 'left',
      accentColor: 'var(--accent-primary)',
      visual: <SmartSchedulingAnimation />
    },
    {
      icon: <AiEmailDraftingIcon className="w-7 h-7" />,
      title: "AI Email Drafting",
      description: "Generate professional, context-aware email replies in mere seconds. From quick confirmations to detailed proposals, Ambidextrous crafts the perfect message.",
      align: 'right',
      accentColor: 'var(--accent-secondary)',
      visual: <AIEmailAnimation />
    },
    {
      icon: <TaskIntegrationIcon className="w-7 h-7" />,
      title: "Task Integration",
      description: "Our system automatically converts meetings, emails, and conversations into actionable tasks within your favorite project management tools, ensuring nothing slips through.",
      align: 'left',
      accentColor: 'var(--accent-tertiary)',
      visual: <TaskIntegrationAnimation />
    },
    {
      icon: <IntelligentNotificationsIcon className="w-7 h-7" />,
      title: "Intelligent Notifications",
      description: "Receive smart, timely reminders for important events, just when you need them. Ambidextrous learns your rhythm to deliver alerts that help, not distract.",
      align: 'right',
      accentColor: '#FF00FF', // Special fuchsia for this one
      visual: <IntelligentNotificationsAnimation />
    }
  ] as const;

  return (
    <section id="features" className="py-20 sm:py-28 bg-bg-secondary">
      <div className="text-center mb-16">
        <h2 className="text-4xl sm:text-5xl font-bold font-orbitron tracking-wider text-text-primary">Engineered for Tomorrow's Demands</h2>
        <p className="mt-4 max-w-2xl mx-auto text-lg text-text-secondary">Unlock your potential with cutting-edge AI features.</p>
      </div>
      <div className="space-y-16">
          {features.map((feature, index) => (
            <FeaturePanel 
              key={index}
              {...feature}
            />
          ))}
      </div>
    </section>
  );
};

export default FeaturesSection;
