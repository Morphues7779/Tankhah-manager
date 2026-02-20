
import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { UserPlus, Trash2 } from 'lucide-react';

interface AdminPanelProps {
  users: User[];
  addUser: (user: Omit<User, 'id'>) => void;
  deleteUser: (id: string) => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ users, addUser, deleteUser }) => {
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newFullName, setNewFullName] = useState('');
  const [newRole, setNewRole] = useState<UserRole>(UserRole.ACCOUNTANT);

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUsername || !newPassword) return;
    
    addUser({
      username: newUsername,
      password: newPassword,
      fullName: newFullName || (newRole === UserRole.ADMIN ? 'مدیر جدید' : 'حسابدار جدید'),
      role: newRole
    });
    
    setNewUsername('');
    setNewPassword('');
    setNewFullName('');
    setNewRole(UserRole.ACCOUNTANT);
  };

  return (
    <div className="space-y-6 pb-10">
      
      {/* Add User */}
      <div className="glass-panel p-6 rounded-2xl relative overflow-hidden">
        {/* Blob */}
        <div className="absolute -top-10 -left-10 w-40 h-40 bg-indigo-500/20 dark:bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2 relative z-10">
          <div className="p-2 bg-indigo-500/20 rounded-lg text-indigo-400">
             <UserPlus className="w-5 h-5" />
          </div>
          افزودن کاربر جدید
        </h2>
        <form onSubmit={handleAddUser} className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end relative z-10">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">نام کامل</label>
            <input 
              type="text" 
              value={newFullName}
              onChange={(e) => setNewFullName(e.target.value)}
              className="w-full p-3 glass-input rounded-xl outline-none"
              placeholder="مثال: علی رضایی"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">نام کاربری</label>
            <input 
              type="text" 
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
              className="w-full p-3 glass-input rounded-xl outline-none dir-ltr"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">رمز عبور</label>
            <input 
              type="text" 
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full p-3 glass-input rounded-xl outline-none dir-ltr"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">نقش دسترسی</label>
            <select 
              value={newRole}
              onChange={(e) => setNewRole(e.target.value as UserRole)}
              className="w-full p-3 glass-input rounded-xl outline-none"
            >
              <option className="dark:bg-slate-800 dark:text-white" value={UserRole.ACCOUNTANT}>حسابدار (کاربر عادی)</option>
              <option className="dark:bg-slate-800 dark:text-white" value={UserRole.ADMIN}>مدیر سیستم (ادمین)</option>
            </select>
          </div>
          <button type="submit" className="bg-indigo-600/80 hover:bg-indigo-600 text-white force-text-white p-3 rounded-xl transition font-medium shadow-lg shadow-indigo-900/20 border border-white/10 h-[50px]">
            ایجاد کاربر
          </button>
        </form>
      </div>

      {/* User List */}
      <div className="glass-panel rounded-2xl overflow-hidden relative">
        <div className="p-4 border-b border-white/10 bg-white/5">
           <h3 className="font-bold text-slate-200">لیست کاربران سیستم</h3>
        </div>
        <table className="w-full text-sm text-right">
          <thead className="text-slate-400 font-medium">
            <tr>
              <th className="p-4">نام کامل</th>
              <th className="p-4">نام کاربری</th>
              <th className="p-4">رمز عبور</th>
              <th className="p-4">نقش</th>
              <th className="p-4 text-center">عملیات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {users.map(user => (
              <tr key={user.id} className="hover:bg-white/5 transition text-slate-300">
                <td className="p-4">{user.fullName}</td>
                <td className="p-4 font-mono text-slate-400">{user.username}</td>
                <td className="p-4 font-mono text-slate-500">******</td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded text-xs border ${user.role === UserRole.ADMIN ? 'bg-indigo-500/10 text-indigo-300 border-indigo-500/20' : 'bg-slate-500/10 text-slate-300 border-slate-500/20'}`}>
                    {user.role === UserRole.ADMIN ? 'مدیر سیستم' : 'حسابدار'}
                  </span>
                </td>
                <td className="p-4 text-center">
                  <button 
                    onClick={() => deleteUser(user.id)}
                    className="text-slate-500 hover:text-red-400 transition p-2 rounded-lg hover:bg-red-500/10"
                    title="حذف کاربر"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminPanel;
