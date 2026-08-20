import React, { useState } from 'react';
import type { KGData } from '../../types/kg';
import { PersonalizedCDSS } from '../dashboard/PersonalizedCDSS';
import { InteractionChecker } from '../dashboard/InteractionChecker';
import { AIExplainerPredictor } from '../dashboard/AIExplainerPredictor';
import { HerbExplorer } from '../dashboard/HerbExplorer';
import { Stethoscope, GitCompare, BrainCircuit, Sprout, ShieldAlert } from 'lucide-react';

interface DoctorDashboardProps {
  data: KGData;
  setActiveTab: (tab: string) => void;
}

export const DoctorDashboard: React.FC<DoctorDashboardProps> = ({ data, setActiveTab }) => {
  const [docTab, setDocTab] = useState<'cdss' | 'checker' | 'explainer' | 'herbs'>('cdss');

  return (
    <div className="space-y-6">
      {/* Clinician Header */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-rose-950/40 to-slate-950 border border-rose-500/30 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-rose-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <Stethoscope className="w-4 h-4" /> Doctor & Clinician Suite
          </div>
          <h2 className="text-xl font-bold text-slate-100">Clinical Decision Support & Patient Safety Center</h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Evaluate patient-specific risks, check pairwise herb-drug interactions, explore AI mechanisms, and recommend safer herb alternatives.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-950 p-1.5 rounded-xl border border-slate-800 text-xs">
          <button
            onClick={() => setDocTab('cdss')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
              docTab === 'cdss' ? 'bg-rose-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Stethoscope className="w-3.5 h-3.5" /> Personalized CDSS
          </button>
          <button
            onClick={() => setDocTab('checker')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
              docTab === 'checker' ? 'bg-rose-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <GitCompare className="w-3.5 h-3.5" /> Pairwise Checker
          </button>
          <button
            onClick={() => setDocTab('explainer')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
              docTab === 'explainer' ? 'bg-rose-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BrainCircuit className="w-3.5 h-3.5" /> AI Mechanism
          </button>
        </div>
      </div>

      {/* Main Content View */}
      {docTab === 'cdss' && <PersonalizedCDSS data={data} />}
      {docTab === 'checker' && <InteractionChecker data={data} />}
      {docTab === 'explainer' && <AIExplainerPredictor data={data} />}
      {docTab === 'herbs' && <HerbExplorer data={data} setActiveTab={setActiveTab} />}
    </div>
  );
};
