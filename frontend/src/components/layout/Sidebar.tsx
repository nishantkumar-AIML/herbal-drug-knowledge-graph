import React from 'react';
import {
  LayoutDashboard,
  Sprout,
  Pill,
  GitCompare,
  Network,
  FileText,
  Activity,
  Target,
  Download,
  ShieldAlert,
  ChevronRight,
  Database,
  Dna,
  BrainCircuit,
  GitBranch,
  Stethoscope,
  LineChart
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const menuItems = [
    { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard, category: 'Core' },
    { id: 'herb-explorer', label: 'Herb Explorer', icon: Sprout, category: 'Discovery' },
    { id: 'drug-explorer', label: 'Drug Explorer', icon: Pill, category: 'Discovery' },
    { id: 'interaction-checker', label: 'Interaction Checker', icon: GitCompare, category: 'Clinical Tools' },
    { id: 'knowledge-graph', label: 'Knowledge Graph 3D', icon: Network, category: 'Clinical Tools' },
    { id: 'ai-explainer', label: 'AI Explainer & Predictor', icon: BrainCircuit, category: 'AI Intelligence' },
    { id: 'similarity-network', label: 'Similarity Network', icon: GitBranch, category: 'AI Intelligence' },
    { id: 'personalized-cdss', label: 'Personalized CDSS', icon: Stethoscope, category: 'AI Intelligence' },
    { id: 'research-analytics', label: 'Research Analytics', icon: LineChart, category: 'AI Intelligence' },
    { id: 'evidence-explorer', label: 'Evidence Explorer', icon: FileText, category: 'Research' },
    { id: 'cyp-analysis', label: 'CYP Enzyme Analysis', icon: Activity, category: 'Pharmacology' },
    { id: 'target-analysis', label: 'Target & Pathway Analysis', icon: Target, category: 'Pharmacology' },
    { id: 'download-center', label: 'Download Center', icon: Download, category: 'Data & Tools' },
    { id: 'admin-panel', label: 'Admin Panel', icon: ShieldAlert, category: 'Data & Tools' },
  ];

  return (
    <aside className="w-72 bg-slate-900 border-r border-slate-800 flex flex-col h-screen sticky top-0 z-30 select-none">
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-800/80 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-cyan-500 p-0.5 shadow-lg shadow-emerald-500/20">
          <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
            <Dna className="w-5 h-5 text-emerald-400 animate-pulse" />
          </div>
        </div>
        <div>
          <h1 className="font-bold text-slate-100 tracking-wide text-base leading-snug">HerbDrug KG</h1>
          <p className="text-xs text-slate-400 font-medium">All-In-One Unified Platform</p>
        </div>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {menuItems.map((item, index) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const showCategoryHeader =
            index === 0 || menuItems[index - 1].category !== item.category;

          return (
            <React.Fragment key={item.id}>
              {showCategoryHeader && (
                <div className="px-3 pt-3 pb-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  {item.category}
                </div>
              )}
              <button
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-medium transition-all duration-200 group ${
                  isActive
                    ? 'bg-gradient-to-r from-emerald-500/15 to-cyan-500/10 text-emerald-400 border border-emerald-500/30 shadow-sm shadow-emerald-500/10 font-bold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon
                    className={`w-4 h-4 transition-colors ${
                      isActive ? 'text-emerald-400' : 'text-slate-400 group-hover:text-slate-300'
                    }`}
                  />
                  <span>{item.label}</span>
                </div>
                {isActive && <ChevronRight className="w-3.5 h-3.5 text-emerald-400" />}
              </button>
            </React.Fragment>
          );
        })}
      </div>

      {/* Footer System Status */}
      <div className="p-4 border-t border-slate-800/80 bg-slate-950/40">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            <span className="font-mono text-slate-300">KG AI v2.5</span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-400">
            <Database className="w-3.5 h-3.5 text-cyan-400" />
            <span>MongoDB + Neo4j</span>
          </div>
        </div>
      </div>
    </aside>
  );
};
