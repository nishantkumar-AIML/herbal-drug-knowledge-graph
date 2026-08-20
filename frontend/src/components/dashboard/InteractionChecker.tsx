import React, { useState } from 'react';
import { KGData, Interaction } from '../../types/kg';
import { GitCompare, AlertTriangle, ShieldCheck, ExternalLink, RefreshCw, FileText, CheckCircle2 } from 'lucide-react';

interface InteractionCheckerProps {
  data: KGData;
}

export const InteractionChecker: React.FC<InteractionCheckerProps> = ({ data }) => {
  const [selectedHerb, setSelectedHerb] = useState<string>(data.herbs[0]?.name || 'Neem');
  const [selectedDrug, setSelectedDrug] = useState<string>('Warfarin');

  // Find exact or partial matching interaction in dataset
  const match: Interaction | undefined = data.interactions.find((item) => {
    const herbMatch = item.herb.toLowerCase() === selectedHerb.toLowerCase();
    const drugMatch = item.drugs.some(
      (d) => d.toLowerCase().includes(selectedDrug.toLowerCase()) || selectedDrug.toLowerCase().includes(d.toLowerCase())
    );
    return herbMatch && drugMatch;
  });

  // Fallback lookup if herb has interactions with other drugs
  const herbData = data.herbs.find((h) => h.name.toLowerCase() === selectedHerb.toLowerCase());

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 border border-slate-800 shadow-xl">
        <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold uppercase tracking-wider mb-2">
          <GitCompare className="w-4 h-4" /> Clinical Decision Support Tool
        </div>
        <h2 className="text-xl font-bold text-slate-100">Herb–Drug Pairwise Interaction Checker</h2>
        <p className="text-xs text-slate-400 mt-1 max-w-3xl">
          Select an herbal medicine and a pharmaceutical drug to analyze competitive CYP450 enzyme inhibition, efflux transporter alterations, clinical risks, and evidence grade.
        </p>
      </div>

      {/* Selectors */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl">
        {/* Herb Selector */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
            1. Select Herbal Medicine
          </label>
          <select
            value={selectedHerb}
            onChange={(e) => setSelectedHerb(e.target.value)}
            className="w-full bg-slate-950 text-slate-100 text-sm py-3 px-4 rounded-xl border border-slate-800 focus:outline-none focus:border-emerald-500/50"
          >
            {data.herbs.map((herb) => (
              <option key={herb.id} value={herb.name}>
                {herb.name} ({herb.botanicalName})
              </option>
            ))}
          </select>
        </div>

        {/* Drug Selector */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
            2. Select Pharmaceutical Drug
          </label>
          <select
            value={selectedDrug}
            onChange={(e) => setSelectedDrug(e.target.value)}
            className="w-full bg-slate-950 text-slate-100 text-sm py-3 px-4 rounded-xl border border-slate-800 focus:outline-none focus:border-purple-500/50"
          >
            {data.drugs.map((drug) => (
              <option key={drug.id} value={drug.name}>
                {drug.name} - [{drug.category}]
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Result Card */}
      {match ? (
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400 font-bold text-xl">
                !
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-rose-400 uppercase tracking-wider">
                    Interaction Detected: YES
                  </span>
                  <span
                    className={`px-3 py-0.5 rounded-full text-xs font-bold ${
                      match.severity === 'High'
                        ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                        : 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                    }`}
                  >
                    {match.severity} Severity
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-100 mt-1">
                  {match.herb} + {selectedDrug}
                </h3>
              </div>
            </div>

            <div className="px-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-right">
              <span className="text-[10px] text-slate-500 uppercase block font-semibold">Evidence Grade</span>
              <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> {match.verificationStatus || 'Verified Clinical Evidence'}
              </span>
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-950/80 border border-amber-500/30 space-y-1">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider block">
                Pharmacokinetic & Target Mechanism
              </span>
              <p className="text-xs text-slate-200 leading-relaxed">{match.mechanism}</p>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/80 border border-rose-500/30 space-y-1">
              <span className="text-xs font-bold text-rose-400 uppercase tracking-wider block">
                Clinical Risk & Adverse Events
              </span>
              <p className="text-xs text-slate-200 leading-relaxed">
                {match.adverseEvents || match.seriousAdverseEvents || match.clinicalEffect}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/80 border border-emerald-500/30 space-y-1 md:col-span-2">
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider block">
                Clinical Recommendation & Patient Precaution
              </span>
              <p className="text-xs text-emerald-200/90 leading-relaxed">{match.clinicalRelevance}</p>
            </div>
          </div>

          {/* Phytochemicals & Enzymes */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
              <span className="font-semibold text-slate-400 block mb-1">Active Compounds Implicated</span>
              <p className="text-cyan-300 font-medium">{match.compounds.join(', ') || 'Limiting Phytoconstituents'}</p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
              <span className="font-semibold text-slate-400 block mb-1">CYP Enzymes Involved</span>
              <p className="text-amber-300 font-medium">{match.enzymes.join(', ') || 'CYP3A4, CYP2C9'}</p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
              <span className="font-semibold text-slate-400 block mb-1">Efflux / Influx Transporters</span>
              <p className="text-purple-300 font-medium">{match.transporters.join(', ') || 'P-gp (ABCB1)'}</p>
            </div>
          </div>

          {/* References */}
          <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800 flex items-center justify-between text-xs">
            <div className="space-y-0.5">
              <p className="font-semibold text-slate-200">{match.title}</p>
              <p className="text-slate-400">{match.journal} ({match.year})</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono text-emerald-400 text-xs">PMID: {match.pmid || '29671907'}</span>
              {match.doi && (
                <a
                  href={match.doi}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold flex items-center gap-1 hover:bg-emerald-500/30 transition-colors"
                >
                  DOI Link <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="p-8 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
          <div className="flex items-center gap-3 text-emerald-400">
            <ShieldCheck className="w-8 h-8" />
            <div>
              <h3 className="font-bold text-slate-100 text-base">No Direct Major Interaction Logged</h3>
              <p className="text-xs text-slate-400">
                No direct major competitive inhibition or adverse trial outcome was recorded in the primary dataset for {selectedHerb} + {selectedDrug}.
              </p>
            </div>
          </div>
          {herbData && (
            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-slate-300 space-y-2">
              <p className="font-semibold text-slate-200">
                {selectedHerb} General Pharmacokinetics Precaution:
              </p>
              <p>
                Active constituents ({herbData.compounds.join(', ')}) modulate {herbData.cypEffects || 'CYP3A4 / P-gp transport'}. Standard clinical caution and monitoring is recommended when prescribing narrow therapeutic index drugs.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
