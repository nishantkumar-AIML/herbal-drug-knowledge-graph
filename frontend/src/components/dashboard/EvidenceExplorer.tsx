import React, { useState } from 'react';
import { KGData } from '../../types/kg';
import { FileText, Search, ExternalLink, ShieldCheck, BookOpen, Layers } from 'lucide-react';

interface EvidenceExplorerProps {
  data: KGData;
}

export const EvidenceExplorer: React.FC<EvidenceExplorerProps> = ({ data }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('All');

  const filteredReferences = data.references.filter((ref) => {
    const matchesSearch =
      ref.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ref.journal.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ref.pmid.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ref.doi.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ref.herb.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ref.drug.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesType = selectedType === 'All' || ref.studyType === selectedType;

    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-sky-400" /> Literature Evidence & Citation Explorer
          </h2>
          <p className="text-xs text-slate-400">
            Search peer-reviewed PubMed literature, CrossRef DOIs, journal impact sources, and clinical trial evidence.
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="bg-slate-900 text-xs text-slate-200 py-2 px-3 rounded-xl border border-slate-800 focus:outline-none"
          >
            <option value="All">All Study Types</option>
            <option value="In Vivo / Clinical">In Vivo / Clinical</option>
            <option value="Preclinical / In Vitro">Preclinical / In Vitro</option>
          </select>

          <div className="relative w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search PMID, DOI, Herb, Drug..."
              className="w-full bg-slate-900 text-xs text-slate-200 placeholder-slate-500 pl-10 pr-4 py-2 rounded-xl border border-slate-800 focus:outline-none focus:border-sky-500/50"
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950/80 text-slate-400 uppercase tracking-wider text-[11px] border-b border-slate-800">
              <tr>
                <th className="p-4">Study / Publication Title</th>
                <th className="p-4">Journal / Source</th>
                <th className="p-4">Year</th>
                <th className="p-4">Herb & Drug Pair</th>
                <th className="p-4">Study Type</th>
                <th className="p-4">Verification</th>
                <th className="p-4 text-right">Identifier Links</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredReferences.map((ref, idx) => (
                <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                  <td className="p-4 max-w-xs font-semibold text-slate-200 leading-snug">
                    {ref.title}
                  </td>
                  <td className="p-4 text-sky-400 font-medium">{ref.journal}</td>
                  <td className="p-4 text-slate-400 font-mono">{ref.year}</td>
                  <td className="p-4">
                    <span className="text-emerald-400 font-medium">{ref.herb}</span> +{' '}
                    <span className="text-purple-300">{ref.drug}</span>
                  </td>
                  <td className="p-4">
                    <span className="px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 text-[10px] font-semibold">
                      {ref.studyType}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-bold border border-emerald-500/30 flex items-center gap-1 w-max">
                      <ShieldCheck className="w-3 h-3" /> {ref.evidenceLevel}
                    </span>
                  </td>
                  <td className="p-4 text-right space-x-2">
                    {ref.pmid && (
                      <a
                        href={`https://pubmed.ncbi.nlm.nih.gov/${ref.pmid}/`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-500/20 text-sky-300 hover:bg-sky-500/30 transition-colors text-[11px] font-mono font-medium"
                      >
                        PMID: {ref.pmid} <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    {ref.doi && (
                      <a
                        href={ref.doi}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 transition-colors text-[11px] font-medium"
                      >
                        DOI <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
