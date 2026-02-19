
import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { Shield, User as UserIcon, Trash2, Plus, X, Lock } from 'lucide-react';

interface Props {
  users: User[];
  onUpdate: (users: User[]) => void;
}

const UserManagement: React.FC<Props> = ({ users, onUpdate }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<User>>({
    username: '',
    password: '',
    role: 'STAFF',
    email: ''
  });

  const toggleRole = (userId: string) => {
    onUpdate(users.map(u => {
      if (u.id === userId) {
        return { ...u, role: u.role === 'ADMIN' ? 'STAFF' : 'ADMIN' };
      }
      return u;
    }));
  };

  const removeUser = (userId: string) => {
    if (confirm("Are you sure you want to remove this user's access?")) {
      onUpdate(users.filter(u => u.id !== userId));
    }
  };

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      username: formData.username!,
      password: formData.password!,
      role: formData.role! as UserRole,
      email: formData.email
    };
    onUpdate([...users, newUser]);
    setIsModalOpen(false);
    setFormData({ username: '', password: '', role: 'STAFF', email: '' });
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="p-6 border-b border-slate-100 flex justify-between items-center">
        <div>
          <h3 className="text-xl font-bold text-slate-800">User Access Control Panel</h3>
          <p className="text-sm text-slate-500">Manage staff roles and dashboard access</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-indigo-700 transition-colors shadow-sm"
        >
          <Plus size={18} />
          Create New User
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">User</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Role</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Access Level</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map(u => (
              <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                    <UserIcon size={16} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{u.username}</p>
                    <p className="text-xs text-slate-400">{u.email || 'No email registered'}</p>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded text-xs font-bold ${
                    u.role === 'ADMIN' ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {u.role}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-col gap-1">
                    {u.role === 'ADMIN' ? (
                      <span className="text-[10px] text-indigo-600 font-bold">FULL ACCESS (DASHBOARD + LEDGER)</span>
                    ) : (
                      <span className="text-[10px] text-slate-500 font-bold">SALES + CLIENT LIST ONLY</span>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => toggleRole(u.id)}
                      className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                      title="Change Role"
                    >
                      <Shield size={18} />
                    </button>
                    {u.username !== 'Admin' && (
                      <button 
                        onClick={() => removeUser(u.id)}
                        className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        title="Revoke Access"
                      >
                        <Trash2 size={18} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
              <h4 className="text-lg font-bold text-slate-800">Register New Staff</h4>
              <button onClick={() => setIsModalOpen(false)} className="p-2 text-slate-400 hover:text-rose-600 transition-colors">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAddUser} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Login Username</label>
                <input 
                  type="text" 
                  required
                  className="w-full px-4 py-2 rounded-lg border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Access Password</label>
                <input 
                  type="password" 
                  required
                  className="w-full px-4 py-2 rounded-lg border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email (Optional)</label>
                <input 
                  type="email" 
                  className="w-full px-4 py-2 rounded-lg border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Initial Role</label>
                <select 
                  className="w-full px-4 py-2 rounded-lg border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })}
                >
                  <option value="STAFF">Staff (Limited Access)</option>
                  <option value="ADMIN">Admin (Full Access)</option>
                </select>
              </div>
              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Cancel</button>
                <button type="submit" className="px-6 py-2 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 shadow-lg shadow-indigo-100 flex items-center gap-2">
                  <Lock size={18} />
                  Grant Access
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
