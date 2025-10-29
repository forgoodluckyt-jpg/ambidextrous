import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Task, AppView } from '../App';
import { CheckCircleIcon, AwardIcon, CloseIcon, FocusIcon } from './icons';

interface FocusModePageProps {
    tasks: Task[];
    onSessionComplete: (taskId: number, sessionMinutes: number) => void;
    onNavigate: (view: AppView) => void;
}

type SessionState = 'setup' | 'active' | 'paused' | 'finished';

const FocusModePage: React.FC<FocusModePageProps> = ({ tasks, onSessionComplete, onNavigate }) => {
    const [sessionState, setSessionState] = useState<SessionState>('setup');
    const [selectedTask, setSelectedTask] = useState<Task | null>(null);
    const [duration, setDuration] = useState(25); // in minutes
    const [timeLeft, setTimeLeft] = useState(0); // in seconds
    const timerRef = useRef<number | null>(null);

    const incompleteTasks = useMemo(() => tasks.filter(t => !t.completed), [tasks]);

    useEffect(() => {
        if (sessionState === 'active') {
            timerRef.current = window.setInterval(() => {
                setTimeLeft(prev => {
                    if (prev <= 1) {
                        clearInterval(timerRef.current!);
                        setSessionState('finished');
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        } else {
            if (timerRef.current) clearInterval(timerRef.current);
        }
        return () => { if (timerRef.current) clearInterval(timerRef.current); };
    }, [sessionState]);

    const startSession = () => {
        if (!selectedTask) return;
        setTimeLeft(duration * 60);
        setSessionState('active');
    };
    
    const endSessionEarly = () => {
        if (window.confirm('Are you sure you want to end this focus session? You won\'t receive a reward.')) {
            setSessionState('setup');
            setSelectedTask(null);
        }
    };
    
    const handleFinish = () => {
        if (selectedTask) {
            onSessionComplete(selectedTask.id, duration);
        }
        setSessionState('setup');
        setSelectedTask(null);
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
        const secs = (seconds % 60).toString().padStart(2, '0');
        return `${mins}:${secs}`;
    };

    const renderSetup = () => (
        <div className="w-full max-w-2xl mx-auto p-8 aura-glass rounded-2xl">
            <h2 className="text-3xl font-bold font-orbitron text-center text-text-primary">Focus Session</h2>
            <p className="text-center text-text-secondary mt-2">Select a task and a duration to begin.</p>
            
            <div className="mt-8">
                <label className="block text-sm font-semibold text-text-secondary mb-2">1. Choose a task to focus on</label>
                <div className="max-h-60 overflow-y-auto space-y-2 p-2 bg-bg-primary/50 rounded-lg focus-mode-task-list">
                    {incompleteTasks.length > 0 ? incompleteTasks.map(task => (
                        <button key={task.id} onClick={() => setSelectedTask(task)} className={`w-full text-left p-3 rounded-md transition-colors ${selectedTask?.id === task.id ? 'bg-accent-primary text-bg-primary font-semibold' : 'bg-bg-secondary hover:bg-bg-secondary/50'}`}>
                            {task.title}
                        </button>
                    )) : <p className="text-center text-sm text-text-secondary py-4">No tasks to focus on. Add one in ProdNet!</p>}
                </div>
            </div>

            <div className="mt-6">
                <label className="block text-sm font-semibold text-text-secondary mb-2">2. Set the duration</label>
                <div className="grid grid-cols-3 gap-4">
                    {[25, 50, 75].map(d => (
                        <button key={d} onClick={() => setDuration(d)} className={`py-4 rounded-lg font-bold text-xl transition-colors ${duration === d ? 'bg-accent-primary text-bg-primary' : 'bg-bg-secondary hover:bg-bg-secondary/50'}`}>
                            {d} min
                        </button>
                    ))}
                </div>
            </div>

            <button onClick={startSession} disabled={!selectedTask} className="w-full mt-8 py-4 font-semibold text-lg rounded-lg bg-text-primary text-bg-primary hover:bg-accent-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                Start Focusing
            </button>
        </div>
    );

    const renderActive = () => (
        <div className="text-center">
            <p className="text-2xl text-text-secondary">{selectedTask?.title}</p>
            <h1 className="font-orbitron font-black focus-mode-timer my-8 text-text-primary">{formatTime(timeLeft)}</h1>
            <div className="flex items-center justify-center gap-6">
                <button onClick={() => setSessionState(sessionState === 'paused' ? 'active' : 'paused')} className="px-8 py-3 font-semibold rounded-lg bg-accent-primary/10 text-text-primary hover:bg-accent-primary/20">
                    {sessionState === 'paused' ? 'Resume' : 'Pause'}
                </button>
                <button onClick={endSessionEarly} className="px-8 py-3 font-semibold rounded-lg bg-accent-secondary/10 text-text-primary hover:bg-accent-secondary/20">
                    End Session
                </button>
            </div>
        </div>
    );
    
    const renderFinished = () => (
        <div className="w-full max-w-md mx-auto p-8 text-center aura-glass rounded-2xl">
            <CheckCircleIcon className="w-20 h-20 text-accent-primary mx-auto" />
            <h2 className="text-3xl font-bold font-orbitron text-center text-text-primary mt-6">Session Complete!</h2>
            <p className="text-text-secondary mt-2">Great work on focusing on "{selectedTask?.title}".</p>
            <div className="mt-6 p-4 rounded-lg bg-accent-tertiary/10 text-accent-tertiary font-semibold flex items-center justify-center gap-2">
                <AwardIcon className="w-6 h-6" />
                You've earned {Math.ceil(duration * 0.5)} ADT!
            </div>
            <button onClick={handleFinish} className="w-full mt-6 py-3 font-semibold rounded-lg bg-text-primary text-bg-primary hover:bg-accent-primary transition-colors">
                Start Another Session
            </button>
        </div>
    );

    return (
        <section className="min-h-screen flex items-center justify-center relative p-4">
            <button onClick={() => onNavigate('home')} className="absolute top-6 right-6 p-2 rounded-full text-text-secondary hover:bg-white/10" aria-label="Exit Focus Mode">
                <CloseIcon className="w-6 h-6" />
            </button>
             <div className="absolute top-6 left-6 flex items-center gap-2 text-text-secondary font-semibold">
                <FocusIcon className="w-6 h-6" />
                <span>Focus Mode</span>
            </div>
            {sessionState === 'setup' && renderSetup()}
            {(sessionState === 'active' || sessionState === 'paused') && renderActive()}
            {sessionState === 'finished' && renderFinished()}
        </section>
    );
};

export default FocusModePage;