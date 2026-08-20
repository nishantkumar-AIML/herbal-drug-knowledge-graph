import React, { useState } from 'react';
import { KGData, Drug } from '../../types/kg';
import { Pill, Search, ShieldAlert, Activity, GitCompare, CheckCircle2, ArrowRight } from 'lucide-react';

interface DrugExplorerProps {
  data: KGData;
  setActiveTab: (tab: string) => void;
}

export const DrugExplorer: React.FC<DrugExplorerProps> = ({ data, setActiveTab }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDrug, setSelectedDrug] = useState<Drug | null>(data.drugs[0] || null);

  const filteredDrugs = data.drugs.filter((d) =>
    d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const matchingInteractions = data.interactions.filter((i) =>
    i.drugs.some((d) => d.toLowerCase() === selectedDrug?.name.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <Pill className="w-5 h-5 text-purple-400" /> Drug Explorer & Pharmacokinetic Profiles
          </h2>
          <p className="text-xs text-slate-400">
            Pharmaceutical categories, CYP/P-gp metabolic pathways, documented herbal interactions, and clinical monitoring recommendations.
          </p>
        </div>

        <div className="relative w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search Drug (e.g. Warfarin, Glibenclamide)..."
            className="w-full bg-slate-900 text-xs text-slate-200 placeholder-slate-500 pl-10 pr-4 py-2 rounded-xl border border-slate-800 focus:outline-none focus:border-purple-500/50"
          />
        </div>
      </div>

      {/* Grid Layout: Drug List & Detail Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Drug Catalog List (5 cols) */}
        <div className="lg:col-span-5 space-y-3 max-h-[calc(100vh-220px)] overflow-y-auto pr-1">
          {filteredDrugs.map((drug) => {
            const isSelected = selectedDrug?.id === drug.id;
            return (
              <div
                key={drug.id}
                onClick={() => setSelectedDrug(drug)}
                className={`p-4 rounded-xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-slate-900 border-purple-500/60 shadow-lg shadow-purple-500/10'
                    : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900/80'
                }`}
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-slate-100 text-sm">{drug.name}</h3>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-300 font-medium">
                    {drug.knownInteractions.length} Interactions
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">{drug.category}</p>
                <p className="text-[11px] text-slate-500 mt-1">Metabolism: {drug.metabolism || 'CYP3A4 / CYP2C9'}</p>
              </div>
            );
          })}
        </div>

        {/* Right Column: Drug Profile Panel (7 cols) */}
        {selectedDrug ? (
          <div className="lg:col-span-7 space-y-6">
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-6">
              {/* Header */}
              <div className="flex items-start justify-between border-b border-slate-800 pb-4">
                <div>
                  <h3 className="text-2xl font-bold text-slate-100">{selectedDrug.name}</h3>
                  <p className="text-xs text-purple-400 font-medium mt-1">{selectedDrug.category}</p>
                </div>
                <button
                  onClick={() => setActiveTab('interaction-checker')}
                  className="px-3.5 py-2 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/40 text-purple-300 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <GitCompare className="w-4 h-4" /> Check Interaction Pair
                </button>
              </div>

              {/* Metabolism & CYP Enzymes */}
              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-1">
                  Metabolic Pathway & CYP Involvement
                </span>
                <p className="text-xs text-slate-200 leading-relaxed">
                  Substrate for <strong className="text-cyan-400">{selectedDrug.metabolism || 'CYP3A4, CYP2C9'}</strong>. Hepatic microsomal clearance is vulnerable to competitive inhibition and Phase II enzyme induction by phytoconstituents.
                </p>
              </div>

              {/* Known Herbal Interactions */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                  Documented Herbal Interactions ({selectedDrug.knownInteractions.length})
                </h4>
                <div className="grid grid-cols-1 gap-2">
                  {matchingInteractions.map((item, idx) => (
                    <div key={idx} className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-emerald-400 text-xs">{item.herb}</span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                            item.severity === 'High'
                              ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                              : 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                          }`}
                        >
                          {item.severity} Severity
                        </span>
                      </div>
                      <p className="text-xs text-slate-300">
                        <strong className="text-slate-400">Clinical Outcome:</strong> {item.clinicalEffect}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        <strong className="text-slate-400">Mechanism:</strong> {item.mechanism}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Clinical Monitoring & Risk Factors */}
              <div className="p-4 rounded-xl bg-purple-950/20 border border-purple-500/30 space-y-2">
                <div className="flex items-center gap-2 text-purple-300 font-semibold text-xs">
                  <ShieldAlert className="w-4 h-4" /> Clinical Monitoring Protocol
                </div>
                <p className="text-xs text-purple-200/90 leading-relaxed">
                  {selectedDrug.monitoring || 'Perform therapeutic drug monitoring (TDM), check baseline prothrombin time / INR, blood glucose, or serum creatinine levels when patients report concurrent herbal supplement use.'}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="lg:col-span-7 p-12 rounded-2xl bg-slate-900 border border-slate-800 text-center text-slate-500">
            Select a drug from the list to view its complete pharmacokinetic profile.
          </div>
        )}
      </div>
    </div>
  );
};
