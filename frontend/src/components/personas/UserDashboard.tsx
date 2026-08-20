import React, { useState } from 'react';
import type { KGData } from '../../types/kg';
import { HerbExplorer } from '../dashboard/HerbExplorer';
import { DrugExplorer } from '../dashboard/DrugExplorer';
import { AIExplainerPredictor } from '../dashboard/AIExplainerPredictor';
import { User, Bot, Sprout, Pill, ShieldCheck, HeartPulse } from 'lucide-react';

interface UserDashboardProps {
  data: KGData;
  setActiveTab: (tab: string) => void;
}

export const UserDashboard: React.FC<UserDashboardProps> = ({ data, setActiveTab }) => {
  const [userTab, setUserTab] = useState<'ask' | 'herbs' | 'drugs'>('ask');

  return (
    <div className="space-y-6">
      {/* Patient Header */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-emerald-950/40 to-slate-950 border border-emerald-500/30 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <HeartPulse className="w-4 h-4" /> General User & Patient Safety Portal
          </div>
          <h2 className="text-xl font-bold text-slate-100">Herb & Medication Safety Assistant</h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Ask plain English safety questions, look up medicinal herbs, explore prescription drugs, and view clear health precautions.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-950 p-1.5 rounded-xl border border-slate-800 text-xs">
          <button
            onClick={() => setUserTab('ask')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
              userTab === 'ask' ? 'bg-emerald-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Bot className="w-3.5 h-3.5" /> Ask AI Safety
          </button>
          <button
            onClick={() => setUserTab('herbs')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
              userTab === 'herbs' ? 'bg-emerald-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sprout className="w-3.5 h-3.5" /> Herb Guide
          </button>
          <button
            onClick={() => setUserTab('drugs')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
              userTab === 'drugs' ? 'bg-emerald-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Pill className="w-3.5 h-3.5" /> Drug Guide
          </button>
        </div>
      </div>

      {/* Main Content View */}
      {userTab === 'ask' && <AIExplainerPredictor data={data} />}
      {userTab === 'herbs' && <HerbExplorer data={data} setActiveTab={setActiveTab} />}
      {userTab === 'drugs' && <DrugExplorer data={data} setActiveTab={setActiveTab} />}
    </div>
  );
};
