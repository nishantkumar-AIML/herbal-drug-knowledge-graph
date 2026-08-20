import React from 'react';
import { KGData } from '../../types/kg';
import { Download, FileText, Database, Code, CheckCircle2, Table, Network } from 'lucide-react';
import jsPDF from 'jspdf';

interface DownloadCenterProps {
  data: KGData;
}

export const DownloadCenter: React.FC<DownloadCenterProps> = ({ data }) => {

  const exportCSV = () => {
    const headers = ["SlNo", "Herb", "BotanicalName", "Drugs", "Severity", "Mechanism", "Effect", "PMID", "DOI"];
    const rows = data.interactions.map((i) => [
      i.slNo,
      `"${i.herb}"`,
      `"${i.botanicalName}"`,
      `"${i.drugs.join('; ')}"`,
      `"${i.severity}"`,
      `"${i.mechanism}"`,
      `"${i.clinicalEffect}"`,
      `"${i.pmid}"`,
      `"${i.doi}"`
    ]);
    const csvStr = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvStr));
    link.setAttribute("download", "Herb_Drug_Interactions_Full_Dataset.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportJSON = () => {
    const jsonStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(data, null, 2));
    const link = document.createElement("a");
    link.setAttribute("href", jsonStr);
    link.setAttribute("download", "Herb_Drug_KnowledgeGraph_Complete.json");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportGraphML = () => {
    let graphml = `<?xml version="1.0" encoding="UTF-8"?>\n<graphml xmlns="http://graphml.graphdrawing.org/xmlns">\n<graph id="HerbDrugKG" edgedefault="directed">\n`;
    data.graph.nodes.forEach((n) => {
      graphml += `  <node id="${n.id}"><data key="name">${n.name}</data><data key="type">${n.type}</data></node>\n`;
    });
    data.graph.edges.forEach((e) => {
      graphml += `  <edge source="${e.source}" target="${e.target}"><data key="label">${e.label || e.relationship}</data></edge>\n`;
    });
    graphml += `</graph>\n</graphml>`;

    const blob = new Blob([graphml], { type: "application/xml" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "Herb_Drug_KnowledgeGraph.graphml");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportCypherDump = () => {
    let cypher = `// Neo4j Cypher Database Dump for Herb-Drug Interaction Knowledge Graph\n`;
    data.graph.nodes.forEach((n) => {
      cypher += `MERGE (n:${n.type} {id: "${n.id}", name: "${n.name.replace(/"/g, '\\"')}"});\n`;
    });
    data.graph.edges.forEach((e) => {
      cypher += `MATCH (a {id: "${e.source}"}), (b {id: "${e.target}"}) MERGE (a)-[:${e.relationship}]->(b);\n`;
    });

    const blob = new Blob([cypher], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "neo4j_cypher_dump.cypher");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportPDFSummary = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("Herb-Drug Interaction Knowledge Graph Summary Report", 14, 20);
    doc.setFontSize(12);
    doc.text(`Total Herbs Registered: ${data.summary.totalHerbs}`, 14, 32);
    doc.text(`Total Pharmaceutical Drugs: ${data.summary.totalDrugs}`, 14, 40);
    doc.text(`Total Active Phytochemicals: ${data.summary.totalCompounds}`, 14, 48);
    doc.text(`Total Clinical Interactions: ${data.summary.totalInteractions}`, 14, 56);
    doc.text(`Total Molecular Targets: ${data.summary.totalTargets}`, 14, 64);
    doc.text(`CYP450 Enzymes Covered: ${data.summary.cypEnzymesCovered}`, 14, 72);
    doc.text(`Literature References (PMID/DOI): ${data.summary.totalReferences}`, 14, 80);
    doc.save("Herb_Drug_KG_Summary_Report.pdf");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 border border-slate-800 shadow-xl">
        <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold uppercase tracking-wider mb-2">
          <Download className="w-4 h-4" /> Multi-Format Data Export Center
        </div>
        <h2 className="text-xl font-bold text-slate-100">Download Dataset & Graph Exports</h2>
        <p className="text-xs text-slate-400 mt-1 max-w-3xl">
          Export verified clinical interactions, multi-omic nodes, CYP enzyme dynamics, and Neo4j Cypher scripts in standard scientific and database exchange formats.
        </p>
      </div>

      {/* Grid of Exporters */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* CSV Exporter */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Table className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-100">CSV Matrix Export</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Download the complete tabular dataset containing 37 verified herb-drug interaction records with PMIDs and DOIs.
            </p>
          </div>
          <button
            onClick={exportCSV}
            className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition-colors shadow-lg shadow-emerald-500/20"
          >
            <Download className="w-4 h-4" /> Download CSV (.csv)
          </button>
        </div>

        {/* JSON Exporter */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Code className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-100">Full JSON Dataset</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Structured REST API representation containing summary, herbs, drugs, compounds, CYP enzymes, targets, and graph nodes.
            </p>
          </div>
          <button
            onClick={exportJSON}
            className="w-full py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition-colors shadow-lg shadow-cyan-500/20"
          >
            <Download className="w-4 h-4" /> Download JSON (.json)
          </button>
        </div>

        {/* GraphML Exporter */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
              <Network className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-100">GraphML (Cytoscape / Gephi)</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Standard GraphML XML file format ready for analysis in Cytoscape desktop, Gephi, or NetworkX.
            </p>
          </div>
          <button
            onClick={exportGraphML}
            className="w-full py-2.5 rounded-xl bg-purple-500 hover:bg-purple-600 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition-colors shadow-lg shadow-purple-500/20"
          >
            <Download className="w-4 h-4" /> Download GraphML (.graphml)
          </button>
        </div>

        {/* Neo4j Cypher Dump */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Database className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-100">Neo4j Cypher Script</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Executable Cypher `.cypher` script to populate any Neo4j Desktop or AuraDB instance with MERGE statements.
            </p>
          </div>
          <button
            onClick={exportCypherDump}
            className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition-colors shadow-lg shadow-amber-500/20"
          >
            <Download className="w-4 h-4" /> Download Cypher Script (.cypher)
          </button>
        </div>

        {/* PDF Executive Summary */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400">
              <FileText className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-100">PDF Summary Report</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Executive PDF dossier detailing overall dataset metrics, top CYP enzyme coverage, and clinical statistics.
            </p>
          </div>
          <button
            onClick={exportPDFSummary}
            className="w-full py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition-colors shadow-lg shadow-rose-500/20"
          >
            <Download className="w-4 h-4" /> Download PDF Report (.pdf)
          </button>
        </div>
      </div>
    </div>
  );
};
