import React, { useState, useMemo } from 'react';
import { Task } from '../App';
import { CheckCircleIcon, TrashIcon, CloseIcon, AwardIcon } from './icons';

interface TasksTabProps {
    tasks: Task[];
    onAddTask: (taskDetails: Omit<Task, 'id' | 'completed' | 'creationDate' | 'rewarded'>) => void;
    onUpdateTask: (taskId: number, updates: Partial<Task>) => void;
    onDeleteTask: (taskId: number) => void;
}

const priorityMap = {
    High: { color: 'bg-red-500', label: 'High', reward: 20 },
    Medium: { color: 'bg-yellow-500', label: 'Medium', reward: 10 },
    Low: { color: 'bg-green-500', label: 'Low', reward: 5 },
};

const TaskItem: React.FC<{ task: Task, onUpdateTask: TasksTabProps['onUpdateTask'], onDeleteTask: TasksTabProps['onDeleteTask'] }> = ({ task, onUpdateTask, onDeleteTask }) => {
    const { color } = priorityMap[task.priority];
    const [showReward, setShowReward] = useState(false);

    const handleToggleComplete = () => {
        if (!task.completed && !task.rewarded) {
            setShowReward(true);
            setTimeout(() => setShowReward(false), 2000); // Animation duration
        }
        onUpdateTask(task.id, { completed: !task.completed });
    };
    
    const isOverdue = !task.completed && task.dueDate && new Date(task.dueDate) < new Date();

    return (
        <div className="relative">
            <div className={`flex items-start gap-4 p-4 rounded-lg transition-colors ${task.completed ? 'bg-bg-primary/30' : 'bg-bg-secondary/50'}`}>
                <button onClick={handleToggleComplete} className="mt-1 flex-shrink-0 w-6 h-6 rounded-full border-2 border-text-secondary flex items-center justify-center cursor-pointer hover:border-accent-primary">
                    {task.completed && <CheckCircleIcon className="w-4 h-4 text-accent-primary task-completed-check" />}
                </button>
                <div className="flex-grow">
                    <p className={`font-semibold ${task.completed ? 'text-text-secondary line-through' : 'text-text-primary'}`}>{task.title}</p>
                    <p className={`text-sm ${task.completed ? 'text-text-secondary/70' : 'text-text-secondary'}`}>{task.description}</p>
                    <div className="flex items-center gap-4 mt-2 text-xs">
                        {task.dueDate && (
                            <span className={`${isOverdue ? 'text-red-400 font-semibold' : 'text-text-secondary'}`}>
                                Due: {new Date(task.dueDate).toLocaleDateString()}
                            </span>
                        )}
                        <div className="flex items-center gap-2">
                            <span className={`w-2.5 h-2.5 rounded-full ${color}`}></span>
                            <span>{task.priority}</span>
                        </div>
                    </div>
                </div>
                <button onClick={() => onDeleteTask(task.id)} className="mt-1 flex-shrink-0 p-1 text-text-secondary hover:text-red-400 transition-colors">
                    <TrashIcon className="w-5 h-5" />
                </button>
            </div>
            {showReward && (
                <div className="absolute top-0 right-0 -mt-2 -mr-2 px-2 py-1 text-xs font-bold text-amber-300 bg-black/70 rounded-full animate-fade-out-up flex items-center gap-1 z-10">
                    <AwardIcon className="w-3 h-3 text-accent-tertiary" />
                    +{priorityMap[task.priority].reward}
                </div>
            )}
        </div>
    );
};


const TasksTab: React.FC<TasksTabProps> = ({ tasks, onAddTask, onUpdateTask, onDeleteTask }) => {
    const [isFormVisible, setIsFormVisible] = useState(false);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [dueDate, setDueDate] = useState('');
    const [priority, setPriority] = useState<'Low' | 'Medium' | 'High'>('Medium');
    
    const today = new Date().toISOString().split('T')[0];
    const tasksTodayCount = useMemo(() => {
        return tasks.filter(t => t.creationDate && t.creationDate.startsWith(today)).length;
    }, [tasks, today]);

    const dailyLimitReached = tasksTodayCount >= 8;


    const resetForm = () => {
        setTitle('');
        setDescription('');
        setDueDate('');
        setPriority('Medium');
        setIsFormVisible(false);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim() || dailyLimitReached) return;
        onAddTask({ title, description, dueDate, priority });
        resetForm();
    };

    const sortedTasks = useMemo(() => {
        return [...tasks].sort((a, b) => {
            if (a.completed !== b.completed) return a.completed ? 1 : -1;
            const dateA = a.dueDate ? new Date(a.dueDate).getTime() : Infinity;
            const dateB = b.dueDate ? new Date(b.dueDate).getTime() : Infinity;
            return dateA - dateB;
        });
    }, [tasks]);

    return (
        <div className="p-4 rounded-2xl aura-glass mb-6">
            <h3 className="text-xl font-bold font-orbitron text-text-primary mb-4">My Tasks</h3>
            
            {dailyLimitReached ? (
                <div className="w-full mb-6 p-3 text-center rounded-lg bg-bg-secondary/50 text-text-secondary text-sm">
                    You have reached the daily limit of 8 tasks. Focus on completing your current ones!
                </div>
            ) : isFormVisible ? (
                <form onSubmit={handleSubmit} className="p-4 mb-6 space-y-4 bg-bg-secondary rounded-lg relative">
                     <button type="button" onClick={resetForm} className="absolute top-2 right-2 p-1 text-text-secondary hover:text-text-primary"><CloseIcon className="w-5 h-5"/></button>
                     <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Task Title" required className="w-full bg-bg-primary/50 p-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-accent-primary"/>
                     <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description..." rows={2} className="w-full bg-bg-primary/50 p-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-accent-primary"/>
                     <div className="grid grid-cols-2 gap-4">
                        <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="w-full bg-bg-primary/50 p-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-accent-primary"/>
                        <select value={priority} onChange={(e) => setPriority(e.target.value as any)} className="w-full bg-bg-primary/50 p-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-accent-primary">
                            <option value="Low">Low Priority</option>
                            <option value="Medium">Medium Priority</option>
                            <option value="High">High Priority</option>
                        </select>
                     </div>
                     <button type="submit" className="w-full px-6 py-2 font-semibold rounded-lg bg-accent-primary text-bg-primary hover:opacity-90">Add Task</button>
                </form>
            ) : (
                <button onClick={() => setIsFormVisible(true)} className="w-full mb-6 p-3 text-center rounded-lg bg-accent-primary/10 text-text-primary hover:bg-accent-primary/20 transition-colors">
                    + Add New Task
                </button>
            )}

            <div className="space-y-3">
                {sortedTasks.length > 0 ? (
                    sortedTasks.map(task => <TaskItem key={task.id} task={task} onUpdateTask={onUpdateTask} onDeleteTask={onDeleteTask} />)
                ) : (
                    <p className="text-center text-text-secondary py-8">No tasks yet. Add one to get started!</p>
                )}
            </div>
        </div>
    );
};

export default TasksTab;