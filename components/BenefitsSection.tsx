
import React, { useEffect, useRef } from 'react';
import { CheckCircleIcon } from './icons';

interface BenefitItemProps {
  children: React.ReactNode;
  delay: string;
}

const BenefitItem: React.FC<BenefitItemProps> = ({ children, delay }) => (
  <li className="flex items-start space-x-4 benefit-item" style={{ animationDelay: delay }}>
    <div className="flex-shrink-0 mt-1 w-6 h-6 flex items-center justify-center rounded-full bg-accent-primary/20 text-accent-primary">
      <CheckCircleIcon className="w-4 h-4" />
    </div>
    <span className="text-text-secondary">{children}</span>
  </li>
);

const BenefitsSection: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.2 });

    if (ref.current) {
      observer.observe(ref.current);
    }
    return () => {
      if (ref.current) observer.unobserve(ref.current);
    };
  }, []);

  const benefits = [
    "Save hours every week with powerful AI automation.",
    "Boost productivity and focus on what truly matters.",
    "Never miss a critical meeting or important email again.",
    "Receive smart notifications exactly when you need them.",
    "Integrate seamlessly with your existing tool stack.",
    "Gain a competitive edge with predictive insights."
  ];

  return (
    <section id="benefits" className="py-20 sm:py-28">
      <div className="container mx-auto px-4">
        <div ref={ref} className="max-w-4xl mx-auto p-8 sm:p-12 rounded-3xl aura-glass">
            <h2 className="text-3xl sm:text-4xl font-bold font-orbitron text-center text-text-primary mb-10 scroll-reveal">
              Work Smarter, Not Harder
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8 text-lg">
                {benefits.map((benefit, index) => (
                    <BenefitItem key={index} delay={`${index * 100}ms`}>{benefit}</BenefitItem>
                ))}
            </div>
        </div>
      </div>
    </section>
  );
};

export default BenefitsSection;