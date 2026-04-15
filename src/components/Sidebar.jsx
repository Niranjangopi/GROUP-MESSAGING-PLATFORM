import { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { ThemeContext } from '../context/ThemeContext';
import { ChatContext } from '../context/ChatContext';
import { LogOut, Moon, Sun, Search, Plus, MessageSquare, Hash, Users, Settings } from 'lucide-react';
import { cn } from '../utils/utils';
import AddGroupModal from './AddGroupModal';
import ProfileModal from './ProfileModal';

export default function Sidebar() {
  const { user, logout } = useContext(AuthContext);
  const { theme, toggleTheme } = useContext(ThemeContext);
  const { groups, activeGroup, setActiveGroup, loadingGroups } = useContext(ChatContext);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const filteredGroups = groups.filter(g => g.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="w-80 border-r border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl flex flex-col h-full flex-shrink-0 transition-colors duration-200">
      {/* Header Profile */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="relative">
            <img src={user?.avatar} alt="avatar" className="w-10 h-10 rounded-xl object-cover bg-slate-200 dark:bg-slate-800" />
            <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white dark:border-slate-900 rounded-full"></div>
          </div>
          <div>
            <h3 className="font-semibold text-sm text-slate-800 dark:text-slate-100 leading-tight">{user?.name}</h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">Online</span>
          </div>
        </div>
        <div className="flex space-x-1">
          <button onClick={toggleTheme} className="p-2 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl transition-colors">
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button onClick={() => setIsProfileOpen(true)} className="p-2 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl transition-colors">
            <Settings className="w-4 h-4" />
          </button>
          <button onClick={logout} className="p-2 text-slate-500 hover:bg-red-50 dark:hover:bg-red-900/30 hover:text-red-600 dark:hover:text-red-400 rounded-xl transition-colors">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="p-4">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search groups..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-100 dark:bg-slate-800/80 text-slate-800 dark:text-slate-200 text-sm rounded-xl py-2 pl-9 pr-4 focus:outline-none focus:ring-2 focus:ring-primary-500/50 transition-all border border-transparent dark:focus:border-slate-700"
          />
        </div>
      </div>

      {/* Groups List */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-1">
        <div className="flex items-center justify-between px-2 mb-2">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Your Groups</span>
          <button onClick={() => setIsModalOpen(true)} className="text-slate-400 hover:text-primary-500 p-1 rounded-md transition-colors">
            <Plus className="w-4 h-4" />
          </button>
        </div>
        
        {loadingGroups ? (
          <div className="p-4 flex justify-center"><div className="animate-pulse flex space-x-4 w-full"><div className="rounded-full bg-slate-200 dark:bg-slate-800 h-10 w-10"></div><div className="flex-1 space-y-2 py-1"><div className="h-2 bg-slate-200 dark:bg-slate-800 rounded"></div><div className="h-2 bg-slate-200 dark:bg-slate-800 rounded w-5/6"></div></div></div></div>
        ) : filteredGroups.length === 0 ? (
          <div className="text-center p-4 text-slate-500 text-sm">No groups found</div>
        ) : (
          filteredGroups.map(group => (
            <button
              key={group.id}
              onClick={() => setActiveGroup(group)}
              className={cn(
                "w-full flex items-center space-x-3 p-3 rounded-xl transition-all duration-200 text-left group",
                activeGroup?.id === group.id 
                  ? "bg-primary-500 text-white shadow-md shadow-primary-500/20" 
                  : "hover:bg-slate-100 dark:hover:bg-slate-800/80 text-slate-700 dark:text-slate-300"
              )}
            >
              <div className={cn(
                "w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors",
                activeGroup?.id === group.id ? "bg-white/20 text-white" : "bg-slate-200 dark:bg-slate-800 text-primary-500 group-hover:bg-primary-100 dark:group-hover:bg-slate-700"
              )}>
                <Hash className="w-5 h-5" />
              </div>
              <div className="flex-1 overflow-hidden">
                <h4 className="text-sm font-semibold truncate">{group.name}</h4>
                <p className={cn("text-xs truncate", activeGroup?.id === group.id ? "text-primary-100" : "text-slate-500")}>
                  {group.description}
                </p>
              </div>
            </button>
          ))
        )}
      </div>
      <AddGroupModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
      <ProfileModal isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} />
    </div>
  );
}
