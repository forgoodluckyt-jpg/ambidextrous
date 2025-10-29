
import React, { useEffect, useRef } from 'react';

const SignupSection: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(element);
      }
    }, { threshold: 0.2 });
    observer.observe(element);
    return () => observer.unobserve(element);
  }, []);

  useEffect(() => {
    const intervalId = setInterval(() => {
      if (window.google?.accounts?.id) {
        const buttonContainer = document.getElementById('google-signin-button-signup');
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
  }, []);

  return (
    <section id="signup" className="py-20 sm:py-32">
      <div ref={ref} className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto text-center p-8 sm:p-12 rounded-3xl aura-glass shadow-2xl scroll-reveal" style={{boxShadow: '0 25px 50px -12px var(--glow-primary), 0 25px 50px -12px var(--glow-secondary)'}}>
          <h2 className="text-3xl sm:text-4xl font-bold font-orbitron tracking-wider text-text-primary">
            Get Started Instantly
          </h2>
          <p className="mt-4 text-lg text-text-secondary">
            Join thousands of users transforming their workflow.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row justify-center items-center gap-4">
            <div className="relative group w-full sm:w-auto">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-accent-secondary to-accent-primary rounded-lg blur opacity-75 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>
              <div id="google-signin-button-signup" className="relative aura-glass rounded-lg"></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SignupSection;
