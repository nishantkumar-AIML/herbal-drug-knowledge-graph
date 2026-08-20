import React, { useState } from 'react';
import type { KGData } from '../../types/kg';
import { KnowledgeGraphViewer } from '../dashboard/KnowledgeGraphViewer';
import { SimilarityNetwork } from '../dashboard/SimilarityNetwork';
import { CYPAnalysis } from '../dashboard/CYPAnalysis';
import { TargetAnalysis } from '../dashboard/TargetAnalysis';
import { ResearchAnalytics } from '../dashboard/ResearchAnalytics';
import { Network, GitBranch, Activity, Target, LineChart } from 'lucide-react';

interface ResearcherDashboardProps {
  data: KGData;
}

export const ResearcherDashboard: React.FC<ResearcherDashboardProps> = ({ data }) => {
  const [resTab, setResTab] = useState<'graph' | 'similarity' | 'cyp' | 'target' | 'analytics'>('graph');

  return (
    <div className="space-y-6">
      {/* Researcher Header */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-cyan-950/40 to-slate-950 border border-cyan-500/30 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <Network className="w-4 h-4" /> Researcher & Pharmacologist Portal
          </div>
          <h2 className="text-xl font-bold text-slate-100">Multi-Omic Knowledge Graph & Analytics Suite</h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Explore 3D WebGL graph topologies, compound & herb similarity networks, CYP isoenzyme kinetics, target pathways, and publication trends.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-950 p-1.5 rounded-xl border border-slate-800 text-xs">
          <button
            onClick={() => setResTab('graph')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
              resTab === 'graph' ? 'bg-cyan-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Network className="w-3.5 h-3.5" /> 3D Graph
          </button>
          <button
            onClick={() => setResTab('similarity')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
              resTab === 'similarity' ? 'bg-cyan-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <GitBranch className="w-3.5 h-3.5" /> Similarity
          </button>
          <button
            onClick={() => setResTab('cyp')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
              resTab === 'cyp' ? 'bg-cyan-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Activity className="w-3.5 h-3.5" /> CYP Kinetics
          </button>
          <button
            onClick={() => setResTab('analytics')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
              resTab === 'analytics' ? 'bg-cyan-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <LineChart className="w-3.5 h-3.5" /> Analytics
          </button>
        </div>
      </div>

      {/* Main Content View */}
      {resTab === 'graph' && <KnowledgeGraphViewer data={data} />}
      {resTab === 'similarity' && <SimilarityNetwork data={data} />}
      {resTab === 'cyp' && <CYPAnalysis data={data} />}
      {resTab === 'target' && <TargetAnalysis data={data} />}
      {resTab === 'analytics' && <ResearchAnalytics data={data} />}
    </div>
  );
};
