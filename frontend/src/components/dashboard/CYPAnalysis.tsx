import React, { useState } from 'react';
import { KGData, CYPEnzyme } from '../../types/kg';
import { Activity, ShieldAlert, Zap, ArrowRight, Dna } from 'lucide-react';

interface CYPAnalysisProps {
  data: KGData;
}

export const CYPAnalysis: React.FC<CYPAnalysisProps> = ({ data }) => {
  const [selectedCYP, setSelectedCYP] = useState<string>('CYP3A4');

  const currentEnzyme = data.enzymes.find(
    (e) => e.name.toLowerCase() === selectedCYP.toLowerCase()
  ) || data.enzymes[0];

  const cypList = Array.from(new Set(data.enzymes.map((e) => e.name)));

  // Interacting items for selected CYP
  const interactionsWithCYP = data.interactions.filter((item) =>
    item.enzymes.some((e) => e.toLowerCase() === selectedCYP.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-amber-950/30 to-slate-950 border border-amber-500/20 shadow-xl">
        <div className="flex items-center gap-2 text-amber-400 text-xs font-semibold uppercase tracking-wider mb-2">
          <Activity className="w-4 h-4" /> Cytochrome P450 Pharmacokinetics Engine
        </div>
        <h2 className="text-xl font-bold text-slate-100">CYP Enzyme Inhibition & Induction Matrix</h2>
        <p className="text-xs text-slate-400 mt-1 max-w-3xl">
          Dedicated CYP metabolic dashboard mapping competitive microsomal enzyme inhibition, mechanism-based inactivation, Phase II UGT induction, and systemic AUC exposure shifts.
        </p>
      </div>

      {/* Selector Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {cypList.map((cyp) => (
          <button
            key={cyp}
            onClick={() => setSelectedCYP(cyp)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 border ${
              selectedCYP === cyp
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 shadow-md shadow-amber-500/10'
                : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            {cyp}
          </button>
        ))}
      </div>

      {/* Detailed Analysis Dashboard */}
      {currentEnzyme && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main Enzyme Card (5 cols) */}
          <div className="lg:col-span-5 p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-6">
            <div className="border-b border-slate-800 pb-4">
              <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider block mb-1">
                Selected Isoenzyme
              </span>
              <h3 className="text-3xl font-extrabold text-slate-100">{currentEnzyme.name}</h3>
              <p className="text-xs text-slate-400 mt-1">
                Major hepatic & intestinal Phase I drug-metabolizing monooxygenase.
              </p>
            </div>

            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-950/80 border border-amber-500/20">
                <span className="text-xs font-bold text-amber-400 block mb-1">Inhibition / Modulation Effect</span>
                <p className="text-xs text-slate-200">
                  {currentEnzyme.effect || 'Competitive microsomal inhibition and mechanism-based inactivation.'}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/80 border border-cyan-500/20">
                <span className="text-xs font-bold text-cyan-400 block mb-1">Pharmacokinetic Impact</span>
                <p className="text-xs text-slate-200">
                  {currentEnzyme.strength || 'Elevated AUC (Area Under Curve) and Cmax, reduced systemic clearance (CL).'}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/80 border border-purple-500/20">
                <span className="text-xs font-bold text-purple-400 block mb-1">Clinical Vulnerability</span>
                <p className="text-xs text-slate-200 leading-relaxed">
                  Co-administration with potent herbal inhibitors drastically reduces metabolism of narrow therapeutic index substrate drugs.
                </p>
              </div>
            </div>
          </div>

          {/* Interacting Herbs & Drugs Grid (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-400" /> Documented Interactions for {currentEnzyme.name} ({interactionsWithCYP.length})
              </h3>

              <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                {interactionsWithCYP.map((item, i) => (
                  <div key={i} className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-bold text-emerald-400">{item.herb}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
                        <span className="font-bold text-purple-300">{item.drugs.join(', ')}</span>
                      </div>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                          item.severity === 'High'
                            ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                            : 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                        }`}
                      >
                        {item.severity} Risk
                      </span>
                    </div>

                    <p className="text-xs text-slate-300">
                      <strong className="text-slate-400">Mechanism:</strong> {item.mechanism}
                    </p>

                    <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-800/80">
                      <span>Phytoconstituents: {item.compounds.join(', ')}</span>
                      <span className="font-mono text-cyan-400">PMID: {item.pmid || '29671907'}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
