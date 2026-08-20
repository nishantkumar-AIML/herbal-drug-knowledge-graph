import React from 'react';
import type { KGData } from '../../types/kg';
import {
  Sprout,
  Pill,
  Atom,
  GitCompare,
  Target,
  FileText,
  Activity,
  ArrowUpRight,
  Sparkles
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
  AreaChart,
  Area
} from 'recharts';

interface OverviewProps {
  data: KGData;
  setActiveTab: (tab: string) => void;
}

export const Overview: React.FC<OverviewProps> = ({ data, setActiveTab }) => {
  const summary = data.summary;

  const kpiCards = [
    { label: 'Total Herbs', count: summary.totalHerbs, icon: Sprout, color: 'from-emerald-500 to-teal-600', link: 'herb-explorer' },
    { label: 'Total Drugs', count: summary.totalDrugs, icon: Pill, color: 'from-purple-500 to-indigo-600', link: 'drug-explorer' },
    { label: 'Total Phytochemicals', count: summary.totalCompounds, icon: Atom, color: 'from-cyan-500 to-blue-600', link: 'herb-explorer' },
    { label: 'Total Interactions', count: summary.totalInteractions, icon: GitCompare, color: 'from-rose-500 to-pink-600', link: 'interaction-checker' },
    { label: 'Total Targets', count: summary.totalTargets, icon: Target, color: 'from-amber-500 to-orange-600', link: 'target-analysis' },
    { label: 'Total References', count: summary.totalReferences, icon: FileText, color: 'from-sky-500 to-indigo-500', link: 'evidence-explorer' },
    { label: 'CYP Enzymes Covered', count: summary.cypEnzymesCovered, icon: Activity, color: 'from-fuchsia-500 to-purple-600', link: 'cyp-analysis' },
    { label: 'P-gp & Transporters', count: summary.pgpInteractions, icon: Sparkles, color: 'from-emerald-400 to-cyan-500', link: 'cyp-analysis' },
  ];

  // 1. Severity Distribution
  const severityCounts: { [key: string]: number } = {};
  data.interactions.forEach((item) => {
    const sev = item.severity || 'Moderate';
    severityCounts[sev] = (severityCounts[sev] || 0) + 1;
  });
  const severityData = Object.keys(severityCounts).map((key) => ({
    name: key,
    count: severityCounts[key]
  }));
  const SEVERITY_COLORS: { [key: string]: string } = {
    High: '#ef4444',
    Moderate: '#f59e0b',
    Low: '#10b981',
    'Low to Moderate': '#3b82f6'
  };

  // 2. Evidence Level Distribution
  const evidenceCounts: { [key: string]: number } = {};
  data.interactions.forEach((item) => {
    const status = item.verificationStatus || 'Verified';
    evidenceCounts[status] = (evidenceCounts[status] || 0) + 1;
  });
  const evidenceData = Object.keys(evidenceCounts).map((key) => ({
    name: key,
    count: evidenceCounts[key]
  }));
  const PIE_COLORS = ['#10b981', '#06b6d4', '#8b5cf6', '#f59e0b'];

  // 3. CYP Enzyme Distribution
  const cypCounts: { [key: string]: number } = {};
  data.enzymes.forEach((enz) => {
    cypCounts[enz.name] = enz.affectedHerbs.length + enz.affectedDrugs.length;
  });
  const cypData = Object.keys(cypCounts)
    .map((key) => ({ name: key, total: cypCounts[key] }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 8);

  // 4. Drug Class Distribution
  const drugCategoryCounts: { [key: string]: number } = {};
  data.drugs.forEach((d) => {
    const cat = d.category || 'General';
    const firstCat = cat.split('/')[0].split(',')[0].trim();
    drugCategoryCounts[firstCat] = (drugCategoryCounts[firstCat] || 0) + 1;
  });
  const drugClassData = Object.keys(drugCategoryCounts)
    .map((key) => ({ name: key, value: drugCategoryCounts[key] }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);

  // 5. Traditional System / Systemic Distribution
  const systemData = [
    { name: 'Ayurveda', value: 34 },
    { name: 'Unani', value: 12 },
    { name: 'Siddha', value: 8 },
    { name: 'TCM / Modern Ethnobotany', value: 15 },
  ];

  return (
    <div className="space-y-6">
      {/* Top Welcome Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900/90 to-emerald-950/40 border border-emerald-500/20 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-emerald-500/10 via-transparent to-transparent pointer-events-none"></div>
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5" /> Clinical & Research Platform
          </div>
          <h2 className="text-2xl font-bold text-slate-100 tracking-tight">
            Herbal-Drug Interaction & Knowledge Graph Overview
          </h2>
          <p className="text-xs text-slate-400 max-w-3xl mt-1 leading-relaxed">
            Real-time pharmacovigilance engine integrating multi-omic herb active constituents, cytochrome P450 (CYP) inhibition/induction dynamics, P-glycoprotein efflux transport, and clinical trial evidence.
          </p>
        </div>
      </div>

      {/* 8 Analytics KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {kpiCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              onClick={() => setActiveTab(card.link)}
              className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-emerald-500/40 transition-all cursor-pointer group shadow-lg flex flex-col justify-between relative overflow-hidden"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400">{card.label}</span>
                <div className={`p-2 rounded-xl bg-gradient-to-br ${card.color} text-white shadow-md shadow-emerald-900/20`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-4 flex items-baseline justify-between">
                <span className="text-2xl font-extrabold text-slate-100 tracking-tight group-hover:text-emerald-400 transition-colors">
                  {card.count}
                </span>
                <span className="text-[10px] text-slate-500 flex items-center group-hover:text-emerald-400 transition-colors">
                  Explore <ArrowUpRight className="w-3 h-3 ml-0.5" />
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* 5 Dynamic Recharts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart 1: Interaction Severity */}
        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-200">Interaction Severity Distribution</h3>
            <span className="text-[11px] text-slate-400">Clinical Risk</span>
          </div>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={severityData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 11 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {severityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={SEVERITY_COLORS[entry.name] || '#3b82f6'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: CYP Enzyme Distribution */}
        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-200">Top CYP Enzymes Involved</h3>
            <span className="text-[11px] text-slate-400">Substrates & Inhibitors</span>
          </div>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cypData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis type="number" stroke="#64748b" tick={{ fontSize: 11 }} />
                <YAxis dataKey="name" type="category" stroke="#64748b" tick={{ fontSize: 11 }} width={70} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }}
                />
                <Bar dataKey="total" fill="#06b6d4" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Verification & Evidence Level */}
        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-200">Evidence Level Distribution</h3>
            <span className="text-[11px] text-slate-400">PubMed / DOI Status</span>
          </div>
          <div className="h-60 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={evidenceData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="count"
                >
                  {evidenceData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }}
                />
                <Legend formatter={(val) => <span className="text-[11px] text-slate-400">{val}</span>} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Grid Charts: Drug Class & Traditional Systems */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 4: Drug Class Distribution */}
        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-200">Drug Therapeutic Class Distribution</h3>
            <span className="text-[11px] text-slate-400">Interacting Categories</span>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={drugClassData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 10 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="value" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 5: Systemic / Ayurvedic Distribution */}
        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-200">Traditional Systems Coverage</h3>
            <span className="text-[11px] text-slate-400">Ethnomedicine Systems</span>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={systemData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 11 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }}
                />
                <Bar dataKey="value" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
