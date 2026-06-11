import React, { useState } from 'react';
import { User, Mail, Lock, Save } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const { addToast } = useToast();
  const [name, setName] = useState(user?.name || '');
  const [isSaving, setIsSaving] = useState(false);

  if (!user) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setTimeout(() => {
      updateProfile({ name });
      setIsSaving(false);
      addToast({ type: 'success', title: 'Profile updated', message: 'Your changes have been saved.' });
    }, 500);
  };

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h2 className="text-xl font-bold text-white">Profile Settings</h2>
        <p className="text-sm text-slate-400 mt-1">Manage your account details</p>
      </div>

      {/* Avatar Section */}
      <div className="flex items-center gap-6 p-6 bg-white/[0.03] border border-white/10 rounded-2xl">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-white text-2xl font-bold">
          {user.name.charAt(0).toUpperCase()}
        </div>
        <div>
          <p className="text-white font-semibold text-lg">{user.name}</p>
          <p className="text-sm text-slate-400">{user.email}</p>
          <p className="text-xs text-emerald-400 mt-1 capitalize">{user.role} Account</p>
        </div>
      </div>

      {/* Edit Form */}
      <form onSubmit={handleSave} className="space-y-6 p-6 bg-white/[0.03] border border-white/10 rounded-2xl">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">Full Name</label>
          <div className="relative">
            <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">Email Address</label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="email"
              value={user.email}
              disabled
              className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-slate-500 text-sm cursor-not-allowed"
            />
          </div>
          <p className="text-xs text-slate-500 mt-1.5">Email cannot be changed</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">Account Type</label>
          <div className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-slate-300 text-sm capitalize">
            {user.role}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">Member Since</label>
          <div className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-slate-300 text-sm">
            {new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
          </div>
        </div>

        <button
          type="submit"
          disabled={isSaving}
          className="flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-sm font-semibold rounded-xl transition-all shadow-lg shadow-emerald-600/20"
        >
          {isSaving ? (
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          Save Changes
        </button>
      </form>
    </div>
  );
}
