
import React, { useState, useMemo } from 'react';

interface AgeGateModalProps {
  onSubmit: (dob: string) => void;
  userName: string;
}

const AgeGateModal: React.FC<AgeGateModalProps> = ({ onSubmit, userName }) => {
    const [day, setDay] = useState('');
    const [month, setMonth] = useState('');
    const [year, setYear] = useState('');
    const [error, setError] = useState('');

    const currentYear = new Date().getFullYear();
    const years = useMemo(() => Array.from({ length: 100 }, (_, i) => currentYear - i), [currentYear]);
    const months = useMemo(() => Array.from({ length: 12 }, (_, i) => ({ value: i + 1, name: new Date(0, i).toLocaleString('default', { month: 'long' }) })), []);
    const days = useMemo(() => {
        const daysInMonth = (y: number, m: number) => new Date(y, m, 0).getDate();
        const numDays = year && month ? daysInMonth(parseInt(year), parseInt(month)) : 31;
        return Array.from({ length: numDays }, (_, i) => i + 1);
    }, [year, month]);
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!day || !month || !year) {
            setError('Please select your full date of birth.');
            return;
        }

        const dob = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
        if (isNaN(dob.getTime()) || dob.getDate() !== parseInt(day)) {
             setError('Please enter a valid date.');
             return;
        }

        const today = new Date();
        let age = today.getFullYear() - dob.getFullYear();
        const m = today.getMonth() - dob.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
            age--;
        }

        if (age < 13) {
            setError('You must be at least 13 years old to use this platform.');
            return;
        }
        
        const dobString = `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
        onSubmit(dobString);
    };

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-bg-primary/90 backdrop-blur-md page-fade-in">
            <div className="relative w-full max-w-md m-4 p-8 rounded-3xl aura-glass">
                <h3 className="text-2xl font-bold font-orbitron text-center text-text-primary">Welcome, {userName.split(' ')[0]}!</h3>
                <p className="mt-2 text-center text-text-secondary">Please verify your age to continue. This is for your safety and to tailor your experience.</p>
                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                    <div className="grid grid-cols-3 gap-4">
                        <select value={month} onChange={(e) => setMonth(e.target.value)} required className="w-full px-4 py-3 bg-bg-primary/50 border border-glass-border rounded-lg text-text-primary focus:outline-none focus:ring-2 focus:ring-accent-primary">
                            <option value="">Month</option>
                            {months.map(m => <option key={m.value} value={m.value}>{m.name}</option>)}
                        </select>
                        <select value={day} onChange={(e) => setDay(e.target.value)} required className="w-full px-4 py-3 bg-bg-primary/50 border border-glass-border rounded-lg text-text-primary focus:outline-none focus:ring-2 focus:ring-accent-primary">
                            <option value="">Day</option>
                            {days.map(d => <option key={d} value={d}>{d}</option>)}
                        </select>
                        <select value={year} onChange={(e) => setYear(e.target.value)} required className="w-full px-4 py-3 bg-bg-primary/50 border border-glass-border rounded-lg text-text-primary focus:outline-none focus:ring-2 focus:ring-accent-primary">
                             <option value="">Year</option>
                            {years.map(y => <option key={y} value={y}>{y}</option>)}
                        </select>
                    </div>
                    {error && <p className="text-sm text-red-400 text-center">{error}</p>}
                    <button type="submit" className="w-full mt-2 px-8 py-3 font-semibold text-bg-primary bg-text-primary rounded-lg hover:bg-accent-primary transition-all duration-300 transform hover:scale-105 shadow-lg" style={{boxShadow: '0 10px 20px -5px var(--glow-primary)'}}>
                        Confirm Age
                    </button>
                </form>
                 <p className="text-xs text-text-secondary text-center mt-4">We do not share your personal information. See our Privacy Policy.</p>
            </div>
        </div>
    );
};

export default AgeGateModal;
