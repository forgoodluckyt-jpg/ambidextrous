
import React from 'react';
import { CheckCircleIcon } from './icons';

const PricingCard: React.FC<{ plan: string, price: string, description: string, features: string[], popular?: boolean }> = ({ plan, price, description, features, popular }) => (
    <div className={`relative p-8 h-full flex flex-col rounded-2xl aura-glass transition-all duration-300 hover:-translate-y-2 ${popular ? 'border-accent-primary' : ''}`} style={popular ? {boxShadow: '0 0 40px var(--glow-primary)'} : {}}>
        {popular && <div className="absolute top-0 right-8 -translate-y-1/2 px-3 py-1 bg-accent-primary text-bg-primary text-xs font-bold rounded-full uppercase tracking-wider">Most Popular</div>}
        <h3 className="text-2xl font-orbitron font-bold text-text-primary">{plan}</h3>
        <p className="mt-2 text-text-secondary">{description}</p>
        <div className="mt-6">
            <span className="text-5xl font-bold text-text-primary">{price}</span>
            <span className="text-text-secondary font-medium">{price.startsWith('$') ? '/ month' : ''}</span>
        </div>
        <ul className="mt-8 space-y-4 text-text-secondary">
            {features.map(feature => (
                <li key={feature} className="flex items-start gap-3">
                    <CheckCircleIcon className="w-5 h-5 text-accent-primary flex-shrink-0 mt-1" />
                    <span>{feature}</span>
                </li>
            ))}
        </ul>
        <button className={`w-full mt-auto pt-4 py-3 font-semibold rounded-lg transition-all duration-300 transform hover:scale-105 ${popular ? 'bg-accent-primary text-bg-primary hover:opacity-90' : 'bg-accent-primary/10 text-text-primary hover:bg-accent-primary/20'}`}>
            {plan === 'Enterprise' ? 'Contact Sales' : 'Choose Plan'}
        </button>
    </div>
);

const PricingPage: React.FC = () => {
  return (
    <section className="py-20 sm:py-28">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
            <h1 className="text-4xl sm:text-5xl font-bold font-orbitron text-text-primary">Find the Plan That's Right for You</h1>
            <p className="mt-4 max-w-2xl mx-auto text-lg text-text-secondary">Unlock advanced features and boost your productivity to the next level.</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <PricingCard 
                plan="Basic"
                price="$0"
                description="For individuals getting started with AI productivity."
                features={['AI Email Drafting (10/day)', 'Smart Scheduling', 'Basic Task Integration', 'Standard Notifications']}
            />
            <PricingCard 
                plan="Pro"
                price="$19"
                description="For power users and professionals who need more."
                features={['Unlimited AI Email Drafting', 'Advanced Cognitive Flow', 'All PROD Connections', 'Predictive Analytics', 'Priority Support']}
                popular
            />
            <PricingCard 
                plan="Enterprise"
                price="Contact Us"
                description="For teams and organizations requiring advanced control and support."
                features={['Everything in Pro, plus:', 'Team Management & SSO', 'Dedicated Account Manager', 'Custom Integrations', 'On-premise Deployment']}
            />
        </div>
      </div>
    </section>
  );
};

export default PricingPage;
