
import React from 'react';
import { SmartSchedulingIcon, CheckCircleIcon, TrendingDownIcon } from './icons';

const ProductivityGrowthChart: React.FC = () => {
    const data = { user: [45, 62, 78, 85, 93], average: [40, 43, 45, 46, 47] };
    const width = 300, height = 150, padding = 20;

    const toPath = (points: number[]) => points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${padding + i * ((width - padding * 2) / (points.length - 1))} ${height - padding - (p / 100) * (height - padding * 2)}`).join(' ');

    return (
        <div className="p-4 sm:p-6 h-full aura-glass rounded-2xl">
            <h3 className="text-lg font-bold font-orbitron text-text-primary mb-4">Productivity Growth</h3>
            <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
                <defs>
                    <linearGradient id="user-glow" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="var(--accent-primary)" />
                        <stop offset="100%" stopColor="var(--accent-secondary)" />
                    </linearGradient>
                    <filter id="line-glow" x="-50%" y="-50%" width="200%" height="200%">
                        <feGaussianBlur in="SourceGraphic" stdDeviation="2" result="blur" />
                        <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
                    </filter>
                </defs>
                <path d={toPath(data.average)} fill="none" stroke="var(--accent-secondary)" strokeWidth="2" opacity="0.3" style={{strokeDasharray: 500, strokeDashoffset: 500, animation: 'dash 1.5s 0.2s ease-out forwards'}}/>
                <path d={toPath(data.user)} fill="none" stroke="url(#user-glow)" strokeWidth="2.5" filter="url(#line-glow)" style={{strokeDasharray: 500, strokeDashoffset: 500, animation: 'dash 1.5s ease-out forwards'}} />
            </svg>
            <div className="flex justify-center items-center gap-4 mt-4 text-xs">
                <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full" style={{background: 'linear-gradient(45deg, var(--accent-primary), var(--accent-secondary))'}}></div><span className="text-text-primary">You</span></div>
                <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-accent-secondary opacity-50"></div><span className="text-text-secondary">Office Average</span></div>
            </div>
            <style>{`@keyframes dash { to { stroke-dashoffset: 0; } }`}</style>
        </div>
    );
};

const StatCard: React.FC<{ icon: React.ReactNode; label: string; value: string; color: string }> = ({ icon, label, value, color }) => (
    <div className="p-4 rounded-xl aura-glass text-center">
        <div className={`mx-auto mb-2 w-10 h-10 flex items-center justify-center rounded-full bg-black/20 text-white`} style={{color, filter: `drop-shadow(0 0 8px ${color})`}}>
            {icon}
        </div>
        <span className="text-2xl font-orbitron font-bold text-text-primary">{value}</span>
        <p className="text-xs text-text-secondary mt-1">{label}</p>
    </div>
);

const ProductivityDashboard: React.FC = () => {
    return (
        <section id="dashboard" className="py-20 sm:py-28 bg-bg-secondary">
            <div className="container mx-auto px-4">
                <div className="text-center mb-16">
                    <h2 className="text-4xl sm:text-5xl font-bold font-orbitron tracking-wider text-text-primary">
                        Your Productivity, Visualized
                    </h2>
                    <p className="mt-4 max-w-2xl mx-auto text-lg text-text-secondary">
                        Watch how Ambidextrous transforms your routine into peak performance.
                    </p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-2">
                        <ProductivityGrowthChart />
                    </div>
                    <div className="space-y-6">
                        <StatCard icon={<SmartSchedulingIcon className="w-5 h-5"/>} label="Meetings Synced" value="98%" color="var(--accent-tertiary)" />
                        <StatCard icon={<CheckCircleIcon className="w-5 h-5"/>} label="Tasks On Time" value="94%" color="var(--accent-primary)" />
                        <StatCard icon={<TrendingDownIcon className="w-5 h-5"/>} label="Stress Reduced" value="-37%" color="var(--accent-secondary)" />
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ProductivityDashboard;