import React, { useState, useEffect, useMemo, useRef } from 'react';
import { DataSyncIcon, CognitiveFlowIcon, PredictiveAnalyticsIcon, CheckCircleIcon } from './icons';

export interface Prod {
    id: string;
    name: string;
    icon: React.FC<{className?: string}>;
    color: string;
    description: string;
    features: string[];
}

const ConnectProdsSection: React.FC = () => {
    const [activeIndex, setActiveIndex] = useState(0);
    const panelRefs = useRef<(HTMLDivElement | null)[]>([]);

    const prods: Prod[] = useMemo(() => [
        {
            id: 'cognitive-flow', name: 'Cognitive Flow', icon: CognitiveFlowIcon, color: 'var(--accent-secondary)',
            description: 'Optimizes your mental workflow by learning your habits and proactively organizing tasks and information before you even think about it.',
            features: ['Adaptive Task Prioritization', 'AI-Powered Focus Modes', 'Contextual Information Surfacing', 'Personalized Habit Analysis'],
        },
        {
            id: 'deep-sync', name: 'Deep Sync', icon: DataSyncIcon, color: 'var(--accent-primary)',
            description: 'Seamlessly integrates and syncs data across all your platforms in real-time, creating a unified source of truth for ultimate efficiency.',
            features: ['Real-time Data Mirroring', 'Cross-Platform API Integration', 'Automated Conflict Resolution', 'Secure Data Encryption'],
        },
        {
            id: 'predictive-analytics', name: 'Predictive Analytics', icon: PredictiveAnalyticsIcon, color: 'var(--accent-tertiary)',
            description: 'Forecasts future trends and outcomes based on your data, enabling you to make smarter, data-driven decisions that keep you ahead of the curve.',
            features: ['Proactive Trend Forecasting', 'Dynamic Risk Assessment', 'Automated Opportunity Identification', 'Personalized Growth Insights'],
        }
    ], []);

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const index = parseInt(entry.target.getAttribute('data-index') || '0', 10);
                        setActiveIndex(index);
                    }
                });
            },
            { rootMargin: '-50% 0px -50% 0px', threshold: 0 }
        );

        panelRefs.current.forEach(ref => {
            if (ref) observer.observe(ref);
        });

        return () => {
            panelRefs.current.forEach(ref => {
                if (ref) observer.unobserve(ref);
            });
        };
    }, [prods.length]);

    return (
        <section id="connect-prods" className="py-20 sm:py-28 bg-bg-primary">
            <div className="container mx-auto px-4 text-center">
                <h2 className="text-4xl sm:text-5xl font-bold font-orbitron tracking-wider text-text-primary">
                    Connect Your PRODs
                </h2>
                <p className="mt-4 max-w-3xl mx-auto text-lg text-text-secondary">
                    PRODs (Productivity & Organizational Dynamics) are powerful AI modules. Integrate them to construct your ultimate productivity ecosystem.
                </p>
            </div>
            
            <div className="relative mx-auto max-w-6xl mt-20" style={{ height: `calc(${prods.length} * 90vh)` }}>
                <div className="prod-core-sticky-visuals">
                    <div className="prod-core-central-line"></div>
                    {prods.map((prod, i) => {
                        const nodeTop = `${(100 / (prods.length + 1)) * (i + 1)}%`;
                        const isLeft = i % 2 === 0;
                        const isActive = i === activeIndex;

                        return (
                            <React.Fragment key={prod.id}>
                                <div className={`prod-core-node ${isActive ? 'active' : ''}`} style={{ top: nodeTop }}></div>
                                <div 
                                    className={`prod-core-connector ${isActive ? 'active' : ''}`}
                                    style={{ 
                                        top: nodeTop,
                                        width: 'calc(50% - 3rem)',
                                        left: isLeft ? 'auto' : '50%',
                                        right: isLeft ? '50%' : 'auto',
                                        transformOrigin: isLeft ? 'right center' : 'left center',
                                        transform: isLeft ? 'scaleX(-1)' : 'scaleX(1)',
                                        background: `linear-gradient(to right, ${prod.color}, var(--accent-primary))`
                                     }}
                                />
                            </React.Fragment>
                        );
                    })}
                </div>

                <div className="relative">
                    {prods.map((prod, i) => {
                        const Icon = prod.icon;
                        const isLeft = i % 2 === 0;

                        return (
                            <div
                                key={prod.id}
// FIX: The ref callback was returning the element, which is invalid. Wrapped the assignment in curly braces to ensure it returns undefined.
                                ref={el => { panelRefs.current[i] = el }}
                                data-index={i}
                                className="h-[90vh] flex items-center"
                            >
                                <div className={`w-full md:w-1/2 flex justify-center ${isLeft ? 'md:mr-auto' : 'md:ml-auto'}`}>
                                    <div className={`prod-core-panel-card p-6 rounded-2xl aura-glass w-full max-w-md ${i === activeIndex ? 'active' : ''}`}>
                                        <div className="flex items-center gap-4 mb-4">
                                            <div className="w-16 h-16 flex items-center justify-center rounded-xl aura-glass" style={{borderColor: prod.color}}>
                                                <div style={{ color: prod.color, filter: `drop-shadow(0 0 10px ${prod.color})` }}><Icon className="w-8 h-8" /></div>
                                            </div>
                                            <div>
                                                <h3 className="text-2xl font-bold font-orbitron text-text-primary">{prod.name}</h3>
                                                <p className="text-sm font-semibold uppercase tracking-widest" style={{color: prod.color}}>AI MODULE</p>
                                            </div>
                                        </div>
                                        <p className="text-text-secondary mb-6">{prod.description}</p>
                                        <ul className="space-y-3">
                                            {prod.features.map(feature => (
                                                <li key={feature} className="flex items-start space-x-3">
                                                    <div className="flex-shrink-0 mt-1 w-5 h-5 flex items-center justify-center rounded-full" style={{backgroundColor: `${prod.color}20`, color: prod.color}}>
                                                        <CheckCircleIcon className="w-3.5 h-3.5" />
                                                    </div>
                                                    <span className="text-text-secondary">{feature}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
};

export default ConnectProdsSection;