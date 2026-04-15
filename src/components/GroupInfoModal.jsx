import { useState, useEffect, useContext } from 'react';
import { X, UserMinus, UserPlus, Loader2 } from 'lucide-react';
import { ChatContext } from '../context/ChatContext';
import { AuthContext } from '../context/AuthContext';
import { api } from '../services/api';
import toast from 'react-hot-toast';

export default function GroupInfoModal({ isOpen, onClose }) {
  const { activeGroup, addMember, removeMember } = useContext(ChatContext);
  const { user: currentUser } = useContext(AuthContext);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      loadUsers();
    }
  }, [isOpen]);

  const loadUsers = async () => {
    setLoading(true);
    const users = await api.getUsers();
    setAllUsers(users);
    setLoading(false);
  };

  if (!isOpen || !activeGroup) return null;

  const isAdmin = activeGroup.adminId === currentUser.id;
  
  // Splitting into members and non-members
  const memberObjs = allUsers.filter(u => activeGroup.members.includes(u.id));
  const nonMemberObjs = allUsers.filter(u => !activeGroup.members.includes(u.id));

  const handleAdd = async (userId) => {
    try {
      await addMember(activeGroup.id, userId);
      toast.success('Member added successfully!');
    } catch (e) {
      toast.error('Failed to add member');
    }
  };

  const handleRemove = async (userId) => {
    if (userId === activeGroup.adminId) {
      toast.error('Cannot remove the admin');
      return;
    }
    try {
      await removeMember(activeGroup.id, userId);
      toast.success('Member removed');
    } catch (e) {
      toast.error('Failed to remove member');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in">
      <div className="glass-card w-full max-w-md rounded-3xl p-6 relative animate-slide-up bg-white dark:bg-slate-900 max-h-[80vh] flex flex-col">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-2">{activeGroup.name}</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 border-b border-slate-200 dark:border-slate-800 pb-4">{activeGroup.description}</p>

        {loading ? (
          <div className="flex justify-center p-8"><Loader2 className="w-8 h-8 animate-spin text-primary-500" /></div>
        ) : (
          <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-6">
            
            {/* Current Members */}
            <div>
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Members ({memberObjs.length})</h3>
              <div className="space-y-2">
                {memberObjs.map(u => (
                  <div key={u.id} className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
                    <div className="flex items-center space-x-3">
                      <img src={u.avatar} alt="av" className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700" />
                      <div>
                        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                          {u.name} {u.id === activeGroup.adminId && <span className="text-[10px] bg-primary-100 dark:bg-primary-900/40 text-primary-600 dark:text-primary-400 px-1.5 py-0.5 rounded ml-1">Admin</span>}
                        </p>
                      </div>
                    </div>
                    {/* Only Admin can remove, and admin cannot remove themselves */}
                    {(isAdmin || currentUser.id === u.id) && u.id !== activeGroup.adminId && (
                      <button onClick={() => handleRemove(u.id)} className="p-1.5 text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition" title="Remove Member">
                        <UserMinus className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Add Members (Admin Only or Anyone, let's say Anyone for demo) */}
            {nonMemberObjs.length > 0 && (
              <div className="border-t border-slate-200 dark:border-slate-800 pt-4">
                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Add Members</h3>
                <div className="space-y-2">
                  {nonMemberObjs.map(u => (
                    <div key={u.id} className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
                      <div className="flex items-center space-x-3">
                        <img src={u.avatar} alt="av" className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700" />
                        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{u.name}</p>
                      </div>
                      <button onClick={() => handleAdd(u.id)} className="p-1.5 text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 rounded-lg transition" title="Add Member">
                        <UserPlus className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
          </div>
        )}
      </div>
    </div>
  );
}
