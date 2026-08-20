import React, { useState } from 'react';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';

import { Overview } from './components/dashboard/Overview';
import { HerbExplorer } from './components/dashboard/HerbExplorer';
import { DrugExplorer } from './components/dashboard/DrugExplorer';
import { InteractionChecker } from './components/dashboard/InteractionChecker';
import { KnowledgeGraphViewer } from './components/dashboard/KnowledgeGraphViewer';
import { EvidenceExplorer } from './components/dashboard/EvidenceExplorer';
import { CYPAnalysis } from './components/dashboard/CYPAnalysis';
import { TargetAnalysis } from './components/dashboard/TargetAnalysis';
import { DownloadCenter } from './components/dashboard/DownloadCenter';
import { AdminPanel } from './components/dashboard/AdminPanel';

import { AIExplainerPredictor } from './components/dashboard/AIExplainerPredictor';
import { SimilarityNetwork } from './components/dashboard/SimilarityNetwork';
import { PersonalizedCDSS } from './components/dashboard/PersonalizedCDSS';
import { ResearchAnalytics } from './components/dashboard/ResearchAnalytics';

import kgDataRaw from './data/kg_data.json';
import type { KGData } from './types/kg';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [globalSearch, setGlobalSearch] = useState<string>('');

  const data = kgDataRaw as unknown as KGData;

  const handleGlobalSearch = (query: string) => {
    setGlobalSearch(query);
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return <Overview data={data} setActiveTab={setActiveTab} />;
      case 'herb-explorer':
        return <HerbExplorer data={data} setActiveTab={setActiveTab} />;
      case 'drug-explorer':
        return <DrugExplorer data={data} setActiveTab={setActiveTab} />;
      case 'interaction-checker':
        return <InteractionChecker data={data} />;
      case 'knowledge-graph':
        return <KnowledgeGraphViewer data={data} />;
      case 'ai-explainer':
        return <AIExplainerPredictor data={data} />;
      case 'similarity-network':
        return <SimilarityNetwork data={data} />;
      case 'personalized-cdss':
        return <PersonalizedCDSS data={data} />;
      case 'research-analytics':
        return <ResearchAnalytics data={data} />;
      case 'evidence-explorer':
        return <EvidenceExplorer data={data} />;
      case 'cyp-analysis':
        return <CYPAnalysis data={data} />;
      case 'target-analysis':
        return <TargetAnalysis data={data} />;
      case 'download-center':
        return <DownloadCenter data={data} />;
      case 'admin-panel':
        return <AdminPanel data={data} />;
      default:
        return <Overview data={data} setActiveTab={setActiveTab} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100 font-sans antialiased">
      {/* Unified All-In-One Sidebar */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header
          onSearchGlobal={handleGlobalSearch}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />

        <main className="flex-1 p-6 overflow-y-auto">
          {renderTabContent()}
        </main>
      </div>
    </div>
  );
};

export default App;
