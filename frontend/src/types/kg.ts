export interface SummaryStats {
  totalHerbs: number;
  totalDrugs: number;
  totalCompounds: number;
  totalInteractions: number;
  totalTargets: number;
  totalReferences: number;
  cypEnzymesCovered: number;
  pgpInteractions: number;
}

export interface Herb {
  id: string;
  name: string;
  botanicalName: string;
  distribution?: string;
  partsUsed?: string;
  uses?: string;
  systems?: string;
  compounds: string[];
  interactingDrugs: string[];
  cypEffects?: string;
  pgpEffects?: string;
  contraindications?: string;
  toxicity?: string;
  evidenceLevel?: string;
  pmid?: string;
  doi?: string;
}

export interface Drug {
  id: string;
  name: string;
  category: string;
  metabolism?: string;
  knownInteractions: string[];
  severity?: string;
  recommendation?: string;
  monitoring?: string;
}

export interface Compound {
  id: string;
  name: string;
  class: string;
  herbs: string[];
}

export interface CYPEnzyme {
  id: string;
  name: string;
  effect: string;
  affectedHerbs: string[];
  affectedDrugs: string[];
  strength?: string;
}

export interface Target {
  id: string;
  name: string;
  gene?: string;
  pathway?: string;
  associatedHerbs: string[];
  associatedDrugs: string[];
  associatedCompounds: string[];
}

export interface Reference {
  id: string;
  pmid: string;
  doi: string;
  title: string;
  journal: string;
  year: string;
  evidenceLevel: string;
  studyType: string;
  herb: string;
  drug: string;
}

export interface Interaction {
  id: string;
  slNo: string;
  herb: string;
  botanicalName: string;
  compounds: string[];
  drugs: string[];
  drugCategory: string;
  type: string;
  direction: string;
  clinicalEffect: string;
  severity: string;
  clinicalRelevance: string;
  mechanism: string;
  enzymes: string[];
  transporters: string[];
  targets: string[];
  pkEffect: string;
  biomarkerEffect: string;
  adverseEvents: string;
  seriousAdverseEvents: string;
  riskFactors: string;
  contraindications: string;
  specialPopulations: string;
  toxicity: string;
  year: string;
  title: string;
  journal: string;
  pmid: string;
  doi: string;
  reviewer: string;
  notes: string;
  verificationStatus: string;
}

export interface GraphNode {
  id: string;
  label: string;
  name: string;
  type: string;
  [key: string]: any;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  relationship: string;
  label: string;
  [key: string]: any;
}

export interface KGData {
  summary: SummaryStats;
  herbs: Herb[];
  drugs: Drug[];
  compounds: Compound[];
  enzymes: CYPEnzyme[];
  transporters: any[];
  targets: Target[];
  references: Reference[];
  interactions: Interaction[];
  graph: {
    nodes: GraphNode[];
    edges: GraphEdge[];
  };
}

// Stage 6.2 Advanced Intelligence Types

export interface SupportingStudies {
  total: number;
  humanTrials: number;
  animalStudies: number;
  inVitroStudies: number;
}

export interface AIExplanationResult {
  query: string;
  herb: string;
  drug: string;
  botanicalName: string;
  severity: string;
  hasInteraction: boolean;
  explanation: string;
  activeCompounds: string[];
  cypEnzymes: string[];
  transporters: string[];
  targets: string[];
  biologicalPathway: string;
  clinicalRecommendation: string;
  evidenceGrade: string;
  confidenceScore: number;
  supportingStudies: SupportingStudies;
  pmid: string;
  doi: string;
}

export interface SaferAlternative {
  herb: string;
  botanicalName: string;
  riskLevel: string;
  reason: string;
  evidenceLevel: string;
  keyConstituents: string[];
}

export interface AIPredictionResult {
  herb: string;
  drug: string;
  predictedRisk: string;
  confidencePercent: number;
  riskScore: number;
  evidenceGrade: string;
  reasoning: string;
  recommendation: string;
}

export interface CompoundComparisonResult {
  compound1: string;
  compound2: string;
  class1: string;
  class2: string;
  similarityPercent: number;
  sharedTargets: string[];
  sharedPathways: string[];
  interactionPotential: string;
  herbs1: string[];
  herbs2: string[];
}

export interface SimilarHerbItem {
  herb: string;
  botanicalName: string;
  similarityPercent: number;
  sharedCompounds: string[];
  sharedDrugs: string[];
  indicationOverlap: string;
}

export interface HerbSimilarityResult {
  herb: string;
  botanicalName: string;
  similarHerbs: SimilarHerbItem[];
}

export interface CDSSProfile {
  age: number;
  gender: string;
  liverDisease: boolean;
  kidneyDisease: boolean;
  pregnancy: boolean;
  herbs: string[];
  drugs: string[];
}

export interface CDSSResult {
  riskPercent: number;
  riskLevel: string;
  actionableRecommendation: string;
  color: string;
  reasons: string[];
  patientSummary: string;
  regimen: string;
}
