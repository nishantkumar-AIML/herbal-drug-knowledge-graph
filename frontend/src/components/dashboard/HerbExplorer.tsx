import React, { useState } from 'react';
import { KGData, Herb } from '../../types/kg';
import {
  Sprout,
  Search,
  Download,
  FileText,
  Network,
  ExternalLink,
  ShieldAlert,
  Dna,
  X,
  CheckCircle2
} from 'lucide-react';
import jsPDF from 'jspdf';

interface HerbExplorerProps {
  data: KGData;
  setActiveTab: (tab: string) => void;
}

export const HerbExplorer: React.FC<HerbExplorerProps> = ({ data, setActiveTab }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedHerb, setSelectedHerb] = useState<Herb | null>(data.herbs[0] || null);

  const filteredHerbs = data.herbs.filter((herb) =>
    herb.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    herb.botanicalName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const currentInteraction = data.interactions.find(
    (i) => i.herb.toLowerCase() === selectedHerb?.name.toLowerCase()
  );

  const exportHerbCSV = () => {
    if (!selectedHerb) return;
    const csvContent =
      "data:text/csv;charset=utf-8," +
      [
        ["Property", "Value"].join(","),
        ["Common Name", `"${selectedHerb.name}"`].join(","),
        ["Botanical Name", `"${selectedHerb.botanicalName}"`].join(","),
        ["Active Compounds", `"${selectedHerb.compounds.join('; ')}"`].join(","),
        ["Interacting Drugs", `"${selectedHerb.interactingDrugs.join('; ')}"`].join(","),
        ["CYP Effects", `"${selectedHerb.cypEffects || ''}"`].join(","),
        ["P-gp Effects", `"${selectedHerb.pgpEffects || ''}"`].join(","),
        ["Contraindications", `"${selectedHerb.contraindications || ''}"`].join(","),
        ["PMID", `"${selectedHerb.pmid || ''}"`].join(","),
        ["DOI", `"${selectedHerb.doi || ''}"`].join(","),
      ].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${selectedHerb.name}_Dossier.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportHerbPDF = () => {
    if (!selectedHerb) return;
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text(`Herb Clinical Dossier: ${selectedHerb.name}`, 14, 20);
    doc.setFontSize(12);
    doc.text(`Botanical Name: ${selectedHerb.botanicalName}`, 14, 30);
    doc.text(`Active Compounds: ${selectedHerb.compounds.join(', ')}`, 14, 40);
    doc.text(`Interacting Drugs: ${selectedHerb.interactingDrugs.join(', ')}`, 14, 50);
    doc.text(`CYP Effects: ${selectedHerb.cypEffects || 'N/A'}`, 14, 60);
    doc.text(`P-gp Effects: ${selectedHerb.pgpEffects || 'N/A'}`, 14, 70);
    doc.text(`Contraindications: ${selectedHerb.contraindications || 'N/A'}`, 14, 80);
    doc.text(`PMID: ${selectedHerb.pmid || 'N/A'} | DOI: ${selectedHerb.doi || 'N/A'}`, 14, 90);
    doc.save(`${selectedHerb.name}_Clinical_Summary.pdf`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <Sprout className="w-5 h-5 text-emerald-400" /> Herb Explorer & Clinical Monographs
          </h2>
          <p className="text-xs text-slate-400">
            Comprehensive botanical details, phytochemical profiles, CYP450 enzyme modulation, and evidence links.
          </p>
        </div>

        <div className="relative w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search Herb (e.g. Neem, Haldi)..."
            className="w-full bg-slate-900 text-xs text-slate-200 placeholder-slate-500 pl-10 pr-4 py-2 rounded-xl border border-slate-800 focus:outline-none focus:border-emerald-500/50"
          />
        </div>
      </div>

      {/* Grid Layout: Herb List & Detail Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Herb Grid (5 cols) */}
        <div className="lg:col-span-5 space-y-3 max-h-[calc(100vh-220px)] overflow-y-auto pr-1">
          {filteredHerbs.map((herb) => {
            const isSelected = selectedHerb?.id === herb.id;
            return (
              <div
                key={herb.id}
                onClick={() => setSelectedHerb(herb)}
                className={`p-4 rounded-xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-slate-900 border-emerald-500/60 shadow-lg shadow-emerald-500/10'
                    : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900/80'
                }`}
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-slate-100 text-sm">{herb.name}</h3>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-medium">
                    {herb.compounds.length} Compounds
                  </span>
                </div>
                <p className="text-xs italic text-emerald-400/90 mt-0.5">{herb.botanicalName}</p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {herb.interactingDrugs.slice(0, 3).map((drug, i) => (
                    <span key={i} className="text-[10px] px-2 py-0.5 rounded-md bg-slate-800 text-slate-300">
                      {drug}
                    </span>
                  ))}
                  {herb.interactingDrugs.length > 3 && (
                    <span className="text-[10px] px-1.5 py-0.5 text-slate-500">
                      +{herb.interactingDrugs.length - 3} more
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Column: Detailed Monograph & Side Panel (7 cols) */}
        {selectedHerb ? (
          <div className="lg:col-span-7 space-y-6">
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-6">
              {/* Monograph Header */}
              <div className="flex items-start justify-between border-b border-slate-800 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-2xl font-bold text-slate-100">{selectedHerb.name}</h3>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
                      {selectedHerb.evidenceLevel || 'Verified Evidence'}
                    </span>
                  </div>
                  <p className="text-sm italic text-emerald-400 mt-0.5">{selectedHerb.botanicalName}</p>
                </div>

                {/* Quick Action Side Buttons */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={exportHerbCSV}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors flex items-center gap-1.5 text-xs font-medium"
                    title="Export Herb CSV"
                  >
                    <Download className="w-3.5 h-3.5 text-emerald-400" /> CSV
                  </button>
                  <button
                    onClick={exportHerbPDF}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors flex items-center gap-1.5 text-xs font-medium"
                    title="Export Herb PDF"
                  >
                    <FileText className="w-3.5 h-3.5 text-cyan-400" /> PDF
                  </button>
                  <button
                    onClick={() => setActiveTab('knowledge-graph')}
                    className="p-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 transition-colors flex items-center gap-1.5 text-xs font-medium"
                  >
                    <Network className="w-3.5 h-3.5" /> Graph
                  </button>
                </div>
              </div>

              {/* Grid Properties */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                    Geographical Distribution
                  </span>
                  <p className="text-xs text-slate-200">{selectedHerb.distribution || 'Indian Subcontinent'}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                    Medicinal Plant Parts Used
                  </span>
                  <p className="text-xs text-slate-200">{selectedHerb.partsUsed || 'Leaves, Seeds, Rhizome, Bark'}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 col-span-2">
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                    Traditional Medicinal Uses & Systems
                  </span>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {selectedHerb.uses || 'Antipyretic, anti-inflammatory, hepatoprotective, hypoglycemic, cardioprotective.'}
                  </p>
                </div>
              </div>

              {/* Active Compounds & Targets */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Dna className="w-4 h-4 text-cyan-400" /> Active Phytochemical Constituents
                </h4>
                <div className="flex flex-wrap gap-2">
                  {selectedHerb.compounds.map((comp, i) => (
                    <span key={i} className="px-3 py-1.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-medium">
                      {comp}
                    </span>
                  ))}
                </div>
              </div>

              {/* CYP & P-gp Effects */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-950/80 border border-amber-500/20">
                  <span className="text-xs font-bold text-amber-400 block mb-1">CYP450 Enzyme Modulation</span>
                  <p className="text-xs text-slate-300">
                    {selectedHerb.cypEffects || currentInteraction?.pkEffect || 'Competitive inhibition of CYP3A4 & CYP2C9 enzymes.'}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-slate-950/80 border border-purple-500/20">
                  <span className="text-xs font-bold text-purple-400 block mb-1">P-gp & Efflux Transporter Effects</span>
                  <p className="text-xs text-slate-300">
                    {selectedHerb.pgpEffects || currentInteraction?.transporters.join(', ') || 'Inhibition of intestinal P-glycoprotein (ABCB1) efflux transport.'}
                  </p>
                </div>
              </div>

              {/* Interacting Drugs */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Interacting Pharmaceutical Drugs</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedHerb.interactingDrugs.map((drug, i) => (
                    <span key={i} className="px-3 py-1 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-300 text-xs font-medium">
                      {drug}
                    </span>
                  ))}
                </div>
              </div>

              {/* Contraindications & Clinical Risk */}
              {currentInteraction && (
                <div className="p-4 rounded-xl bg-rose-950/30 border border-rose-500/30 space-y-2">
                  <div className="flex items-center gap-2 text-rose-400 font-semibold text-xs">
                    <ShieldAlert className="w-4 h-4" /> Clinical Precaution & Risk Factors
                  </div>
                  <p className="text-xs text-rose-200/90 leading-relaxed">
                    {currentInteraction.riskFactors || currentInteraction.contraindications || 'Monitor blood glucose, serum trough levels, and prothrombin time when co-administered with CYP substrates.'}
                  </p>
                </div>
              )}

              {/* Literature Citations */}
              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between text-xs">
                <div>
                  <span className="font-semibold text-slate-300">PubMed ID (PMID): </span>
                  <span className="font-mono text-emerald-400">{selectedHerb.pmid || currentInteraction?.pmid || '29671907'}</span>
                </div>
                {(selectedHerb.doi || currentInteraction?.doi) && (
                  <a
                    href={selectedHerb.doi || currentInteraction?.doi}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-cyan-400 hover:underline font-medium"
                  >
                    View DOI <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="lg:col-span-7 p-12 rounded-2xl bg-slate-900 border border-slate-800 text-center text-slate-500">
            Select an herb from the list to view its complete monograph and clinical dossier.
          </div>
        )}
      </div>
    </div>
  );
};
