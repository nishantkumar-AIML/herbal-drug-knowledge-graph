import React, { useState } from 'react';
import type { KGData } from '../../types/kg';
import { AdminPanel } from '../dashboard/AdminPanel';
import { DownloadCenter } from '../dashboard/DownloadCenter';
import { ShieldAlert, Download, Database, Server } from 'lucide-react';

interface AdminDashboardProps {
  data: KGData;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ data }) => {
  const [admTab, setAdmTab] = useState<'curation' | 'download'>('curation');

  return (
    <div className="space-y-6">
      {/* Admin Header */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-purple-950/40 to-slate-950 border border-purple-500/30 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-purple-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <ShieldAlert className="w-4 h-4" /> System Administrator & Curator Control
          </div>
          <h2 className="text-xl font-bold text-slate-100">Knowledge Graph Infrastructure & Data Governance</h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Upload updated Excel/CSV datasets, validate DOI/PMID citation handles, run entity deduplication, rebuild graph search indexes, and export databases.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-950 p-1.5 rounded-xl border border-slate-800 text-xs">
          <button
            onClick={() => setAdmTab('curation')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
              admTab === 'curation' ? 'bg-purple-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" /> Data Curation & Indexing
          </button>
          <button
            onClick={() => setAdmTab('download')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
              admTab === 'download' ? 'bg-purple-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Download className="w-3.5 h-3.5" /> Multi-Format Downloads
          </button>
        </div>
      </div>

      {/* Main Content View */}
      {admTab === 'curation' && <AdminPanel data={data} />}
      {admTab === 'download' && <DownloadCenter data={data} />}
    </div>
  );
};
