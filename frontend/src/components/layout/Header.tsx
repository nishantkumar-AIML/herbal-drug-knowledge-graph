import React, { useState } from 'react';
import { Search, Server, Database, RefreshCw, Dna, Sparkles } from 'lucide-react';

interface HeaderProps {
  onSearchGlobal?: (query: string) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  onSearchGlobal,
  setActiveTab
}) => {
  const [query, setQuery] = useState('');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    if (onSearchGlobal) {
      onSearchGlobal(query);
    }
    setActiveTab('herb-explorer');
  };

  return (
    <header className="h-16 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-6 flex items-center justify-between sticky top-0 z-20 select-none">
      {/* Global Search Bar */}
      <form onSubmit={handleSearchSubmit} className="relative w-80 sm:w-96">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Global Search (e.g. Neem, Warfarin, CYP3A4)..."
          className="w-full bg-slate-950/80 text-xs text-slate-200 placeholder-slate-500 pl-10 pr-4 py-2 rounded-xl border border-slate-800 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 transition-all"
        />
      </form>

      {/* System Status Badges */}
      <div className="flex items-center gap-3">
        <div className="hidden lg:flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950/60 border border-slate-800 text-[11px] text-slate-300">
            <Server className="w-3.5 h-3.5 text-emerald-400" />
            <span>FastAPI: <strong className="text-emerald-400 font-medium">Online</strong></span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950/60 border border-slate-800 text-[11px] text-slate-300">
            <Database className="w-3.5 h-3.5 text-cyan-400" />
            <span>MongoDB Atlas: <strong className="text-cyan-400 font-medium">Live</strong></span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950/60 border border-slate-800 text-[11px] text-slate-300">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>3D WebGL: <strong className="text-amber-400 font-medium">Active</strong></span>
          </div>
        </div>

        <button
          onClick={() => window.location.reload()}
          className="p-2 rounded-xl bg-slate-800/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
          title="Refresh Dashboard Data"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
