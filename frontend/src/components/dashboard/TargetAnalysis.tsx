import React, { useState } from 'react';
import { KGData, Target as TargetType } from '../../types/kg';
import { Target, Search, Dna, Sprout, Pill, Atom, GitBranch } from 'lucide-react';

interface TargetAnalysisProps {
  data: KGData;
}

export const TargetAnalysis: React.FC<TargetAnalysisProps> = ({ data }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTarget, setSelectedTarget] = useState<TargetType | null>(data.targets[0] || null);

  const filteredTargets = data.targets.filter(
    (t) =>
      t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (t.gene && t.gene.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <Target className="w-5 h-5 text-rose-400" /> Pharmacodynamic Target & Pathway Analysis
          </h2>
          <p className="text-xs text-slate-400">
            Molecular receptor targets, ion channels, enzyme pathways, and synergistic drug-herb pharmacodynamics.
          </p>
        </div>

        <div className="relative w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search Target (e.g. Sur1, VKORC1, AMPK)..."
            className="w-full bg-slate-900 text-xs text-slate-200 placeholder-slate-500 pl-10 pr-4 py-2 rounded-xl border border-slate-800 focus:outline-none focus:border-rose-500/50"
          />
        </div>
      </div>

      {/* Grid Layout: Target List & Detail View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Target List (5 cols) */}
        <div className="lg:col-span-5 space-y-3 max-h-[calc(100vh-220px)] overflow-y-auto pr-1">
          {filteredTargets.map((target) => {
            const isSelected = selectedTarget?.id === target.id;
            return (
              <div
                key={target.id}
                onClick={() => setSelectedTarget(target)}
                className={`p-4 rounded-xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-slate-900 border-rose-500/60 shadow-lg shadow-rose-500/10'
                    : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900/80'
                }`}
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-slate-100 text-sm">{target.name}</h3>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-300 font-medium">
                    {target.associatedHerbs.length} Herbs
                  </span>
                </div>
                <p className="text-xs text-slate-400 font-mono mt-1">{target.gene || 'Receptor Target'}</p>
              </div>
            );
          })}
        </div>

        {/* Right Target Detail (7 cols) */}
        {selectedTarget ? (
          <div className="lg:col-span-7 space-y-6">
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-6">
              <div className="border-b border-slate-800 pb-4">
                <span className="text-[11px] font-bold text-rose-400 uppercase tracking-wider block mb-1">
                  Target & Pathway Profile
                </span>
                <h3 className="text-2xl font-bold text-slate-100">{selectedTarget.name}</h3>
                <p className="text-xs text-slate-400 font-mono mt-0.5">{selectedTarget.gene}</p>
              </div>

              {/* Pathway details */}
              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-1 flex items-center gap-1.5">
                  <GitBranch className="w-4 h-4 text-cyan-400" /> Molecular Mechanism & Signaling Pathway
                </span>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {selectedTarget.pathway || 'Modulates cellular signal transduction cascades and target receptor ligand interactions.'}
                </p>
              </div>

              {/* Associated Herbs */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Sprout className="w-4 h-4 text-emerald-400" /> Associated Herbal Medicines
                </h4>
                <div className="flex flex-wrap gap-2">
                  {selectedTarget.associatedHerbs.map((h, i) => (
                    <span key={i} className="px-3 py-1 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-medium">
                      {h}
                    </span>
                  ))}
                </div>
              </div>

              {/* Associated Compounds */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Atom className="w-4 h-4 text-cyan-400" /> Active Phytochemical Constituents
                </h4>
                <div className="flex flex-wrap gap-2">
                  {selectedTarget.associatedCompounds.map((c, i) => (
                    <span key={i} className="px-3 py-1 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-medium">
                      {c}
                    </span>
                  ))}
                </div>
              </div>

              {/* Associated Drugs */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Pill className="w-4 h-4 text-purple-400" /> Associated Pharmaceutical Drugs
                </h4>
                <div className="flex flex-wrap gap-2">
                  {selectedTarget.associatedDrugs.map((d, i) => (
                    <span key={i} className="px-3 py-1 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-300 text-xs font-medium">
                      {d}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="lg:col-span-7 p-12 rounded-2xl bg-slate-900 border border-slate-800 text-center text-slate-500">
            Select a target to view its associated herbs, compounds, and drugs.
          </div>
        )}
      </div>
    </div>
  );
};
