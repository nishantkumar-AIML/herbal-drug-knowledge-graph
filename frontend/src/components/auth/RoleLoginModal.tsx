import React, { useState } from 'react';
import { UserRole, ROLE_CONFIGS } from '../../types/auth';
import {
  Stethoscope,
  Network,
  User,
  ShieldAlert,
  Dna,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Lock,
  Mail,
  ShieldCheck
} from 'lucide-react';

interface RoleLoginModalProps {
  onSelectRole: (role: UserRole) => void;
}

export const RoleLoginModal: React.FC<RoleLoginModalProps> = ({ onSelectRole }) => {
  const [selectedRole, setSelectedRole] = useState<UserRole>('doctor');
  const [email, setEmail] = useState('clinician@herbdrug-kg.org');
  const [password, setPassword] = useState('••••••••••••');

  const roles = [
    { id: 'doctor' as UserRole, label: 'Doctor / Clinician', icon: Stethoscope, color: 'text-rose-400 border-rose-500/50 bg-rose-500/10' },
    { id: 'researcher' as UserRole, label: 'Researcher', icon: Network, color: 'text-cyan-400 border-cyan-500/50 bg-cyan-500/10' },
    { id: 'user' as UserRole, label: 'Patient / User', icon: User, color: 'text-emerald-400 border-emerald-500/50 bg-emerald-500/10' },
    { id: 'admin' as UserRole, label: 'Administrator', icon: ShieldAlert, color: 'text-purple-400 border-purple-500/50 bg-purple-500/10' },
  ];

  const currentMeta = ROLE_CONFIGS[selectedRole];

  const handleRoleChange = (role: UserRole) => {
    setSelectedRole(role);
    if (role === 'doctor') setEmail('doctor@herbdrug-kg.org');
    else if (role === 'researcher') setEmail('researcher@herbdrug-kg.org');
    else if (role === 'user') setEmail('patient@herbdrug-kg.org');
    else if (role === 'admin') setEmail('admin@herbdrug-kg.org');
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSelectRole(selectedRole);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-2xl flex items-center justify-center p-4 sm:p-6 overflow-y-auto select-none">
      <div className="max-w-md w-full my-auto space-y-6">
        {/* Brand Badge */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-emerald-400 text-xs font-bold shadow-xl">
            <Dna className="w-4 h-4 text-emerald-400 animate-pulse" /> HerbDrug KG Portal
          </div>
          <h1 className="text-2xl font-extrabold text-slate-100 tracking-tight">
            Single Sign-On Portal
          </h1>
          <p className="text-xs text-slate-400">
            Select your role below to instantly load your customized dashboard interface.
          </p>
        </div>

        {/* Single Unified Login Card */}
        <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl space-y-6 relative overflow-hidden backdrop-blur-md">
          {/* Segmented Role Selector Bar */}
          <div className="space-y-2">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Select Operational Role
            </label>
            <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-slate-950 border border-slate-800">
              {roles.map((r) => {
                const Icon = r.icon;
                const isSelected = selectedRole === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => handleRoleChange(r.id)}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 ${
                      isSelected
                        ? r.color + ' border shadow-lg font-bold'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{r.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dynamic Role Info Preview */}
          <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-100 text-sm">{currentMeta.title}</span>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${currentMeta.badgeColor}`}>
                {currentMeta.role.toUpperCase()}
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">{currentMeta.description}</p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs text-slate-400 block">User Email / Account ID</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-950 text-xs text-slate-100 pl-10 pr-4 py-3 rounded-xl border border-slate-800 focus:outline-none focus:border-emerald-500/50"
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-slate-400 block">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-950 text-xs text-slate-100 pl-10 pr-4 py-3 rounded-xl border border-slate-800 focus:outline-none focus:border-emerald-500/50"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className={`w-full py-3.5 rounded-xl font-extrabold text-xs transition-all duration-200 shadow-xl flex items-center justify-center gap-2 text-slate-950 ${
                selectedRole === 'doctor'
                  ? 'bg-rose-400 hover:bg-rose-500 shadow-rose-500/20'
                  : selectedRole === 'researcher'
                  ? 'bg-cyan-400 hover:bg-cyan-500 shadow-cyan-500/20'
                  : selectedRole === 'user'
                  ? 'bg-emerald-400 hover:bg-emerald-500 shadow-emerald-500/20'
                  : 'bg-purple-400 hover:bg-purple-500 shadow-purple-500/20'
              }`}
            >
              Sign In to {currentMeta.title} Dashboard <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>

        <p className="text-center text-[11px] text-slate-500">
          MongoDB Atlas & Neo4j AuraDB • Secure Role-Based Access Control (RBAC)
        </p>
      </div>
    </div>
  );
};
