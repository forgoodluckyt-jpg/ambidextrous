import React from 'react';
import { DashboardIcon, NetworkIcon, UserIcon, ClipboardListIcon, AwardIcon, SparkleIcon, TerminalIcon, DollarSignIcon, LoginIcon, RocketIcon, LogoutIcon, MessageCircleIcon, FocusIcon } from './icons';
import { AppView, User } from '../App';

interface SidebarProps {
  user: User | null;
  onNavigate: (view: AppView) => void;
  currentView: AppView;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ user, onNavigate, currentView, onLogout }) => {
    
    const handleScroll = (id: string) => {
        onNavigate('home');
        setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 100);
    };
    
    const navItems = user ? [
      { view: 'home', label: 'Dashboard', icon: DashboardIcon },
      { view: 'prodnet', label: 'ProdNet', icon: NetworkIcon },
      { view: 'messages', label: 'Messages', icon: MessageCircleIcon },
      { view: 'focus', label: 'Focus Mode', icon: FocusIcon },
      { view: 'ai_tools', label: 'Super Intelligence', icon: SparkleIcon },
      { view: 'creative_tools', label: 'Brand Studio', icon: RocketIcon },
      { view: 'ambidex_tokens', label: 'Ambidex Tokens', icon: AwardIcon },
      { view: 'ambidextrous_finance', label: 'Finance', icon: TerminalIcon },
      { view: 'pricing', label: 'Upgrade to Pro', icon: DollarSignIcon },
    ] : [
      { id: 'features', label: 'Features', icon: ClipboardListIcon },
      { id: 'benefits', label: 'Benefits', icon: AwardIcon },
      { id: 'signup', label: 'Sign Up', icon: LoginIcon },
    ];

    return (
        <nav className="hidden lg:flex flex-col fixed left-0 top-0 h-full w-60 aura-glass border-r border-glass-border z-50 transition-all duration-300 pt-28">
            <div className="flex-grow space-y-2 overflow-y-auto custom-scrollbar">
            {navItems.map(item => {
                if ('view' in item) { // Logged in view
                    const { view, label, icon: Icon } = item;
                    return (
                        <button key={view} onClick={() => onNavigate(view as AppView)}
                            className={`flex items-center w-full p-4 mx-2 rounded-lg text-left transition-colors ${currentView === view ? 'bg-accent-primary/20 text-text-primary' : 'text-text-secondary hover:bg-accent-primary/10 hover:text-text-primary'}`}>
                            <Icon className="w-6 h-6 flex-shrink-0" />
                            <span className="ml-6 whitespace-nowrap">{label}</span>
                        </button>
                    );
                } else { // Logged out view
                    const { id, label, icon: Icon } = item;
                    return (
                        <a key={id} href={`#${id}`} onClick={(e) => { e.preventDefault(); handleScroll(id); }}
                            className="flex items-center w-full p-4 mx-2 rounded-lg text-left text-text-secondary hover:bg-accent-primary/10 hover:text-text-primary transition-colors">
                            <Icon className="w-6 h-6 flex-shrink-0" />
                            <span className="ml-6 whitespace-nowrap">{label}</span>
                        </a>
                    );
                }
            })}
            </div>
            
            {user && (
              <div className="flex-shrink-0 p-4 border-t border-glass-border">
                  <div className="flex items-center w-full">
                      <button onClick={() => onNavigate('profile')} className="flex items-center gap-4 flex-grow min-w-0">
                        <img src={user.picture} alt={user.name} className="w-10 h-10 rounded-full flex-shrink-0"/>
                        <div className="whitespace-nowrap min-w-0">
                            <p className="font-semibold text-text-primary truncate">{user.name}</p>
                            <p className="text-xs text-text-secondary truncate">{user.email}</p>
                        </div>
                      </button>
                      <button onClick={onLogout} title="Logout" className="ml-2 p-2 text-text-secondary hover:text-text-primary flex-shrink-0">
                          <LogoutIcon className="w-6 h-6"/>
                      </button>
                  </div>
              </div>
            )}
        </nav>
    );
};

export default Sidebar;