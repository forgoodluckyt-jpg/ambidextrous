import React, { useMemo } from 'react';
import { Task, Profile, AppView } from '../App';
import { ClipboardListIcon } from './icons';
import { ProdNetTab } from './ProdNetPage';

interface RemindersWidgetProps {
  tasks: Task[];
  onNavigate: (view: AppView, profile?: Profile, options?: { prodNetTab?: ProdNetTab }) => void;
}

const priorityMap = {
    High: 'border-red-500/50',
    Medium: 'border-yellow-500/50',
    Low: 'border-green-500/50',
};

const RemindersWidget: React.FC<RemindersWidgetProps> = ({ tasks, onNavigate }) => {
    const upcomingTasks = useMemo(() => {
        const now = new Date();
        now.setHours(0, 0, 0, 0); 

        return tasks
            .filter(t => !t.completed && t.dueDate)
            .map(t => ({...t, dueDateObj: new Date(t.dueDate)}))
            .filter(t => t.dueDateObj >= now)
            .sort((a, b) => a.dueDateObj.getTime() - b.dueDateObj.getTime())
            .slice(0, 3);
    }, [tasks]);

    if (upcomingTasks.length === 0) {
        return null;
    }

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
    }

    return (
        <div className="max-w-3xl mx-auto p-6 rounded-2xl aura-glass">
            <h3 className="text-xl font-bold font-orbitron text-text-primary mb-4 text-left">On Your Radar</h3>
            <div className="space-y-3">
                {upcomingTasks.map(task => (
                    <div key={task.id} className={`flex items-center gap-4 p-3 rounded-lg bg-bg-secondary/50 border-l-4 ${priorityMap[task.priority]}`}>
                        <div className="flex-grow">
                            <p className="font-semibold text-text-primary text-left">{task.title}</p>
                        </div>
                        <div className="flex-shrink-0 text-sm font-mono text-text-secondary">
                            {formatDate(task.dueDate)}
                        </div>
                    </div>
                ))}
            </div>
             <button onClick={() => onNavigate('prodnet', undefined, { prodNetTab: 'Tasks' })} className="w-full mt-6 px-4 py-2 font-semibold rounded-lg bg-accent-primary/10 text-text-primary hover:bg-accent-primary/20 transition-colors text-sm flex items-center justify-center gap-2">
                <ClipboardListIcon className="w-4 h-4"/>
                View All Tasks
            </button>
        </div>
    );
};

export default RemindersWidget;