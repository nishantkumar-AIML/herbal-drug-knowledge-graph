export type UserRole = 'doctor' | 'researcher' | 'user' | 'admin';

export interface RoleMetadata {
  role: UserRole;
  title: string;
  subtitle: string;
  description: string;
  badgeColor: string;
  accentColor: string;
  allowedModules: string[];
}

export const ROLE_CONFIGS: Record<UserRole, RoleMetadata> = {
  doctor: {
    role: 'doctor',
    title: 'Doctor / Clinician',
    subtitle: 'Clinical Decision Support & Patient Safety',
    description: 'Personalized patient risk evaluator, pairwise interaction checker, AI mechanism explainer, and safer herb alternatives.',
    badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
    accentColor: 'rose',
    allowedModules: ['personalized-cdss', 'interaction-checker', 'ai-explainer', 'herb-explorer', 'drug-explorer', 'overview']
  },
  researcher: {
    role: 'researcher',
    title: 'Researcher / Pharmacologist',
    subtitle: 'Multi-Omic Knowledge Graph & Analytics',
    description: '3D WebGL Knowledge Graph, compound similarity comparator, herb similarity network, CYP kinetics, target pathways, and research analytics.',
    badgeColor: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
    accentColor: 'cyan',
    allowedModules: ['knowledge-graph', 'similarity-network', 'cyp-analysis', 'target-analysis', 'research-analytics', 'evidence-explorer', 'download-center', 'overview']
  },
  user: {
    role: 'user',
    title: 'General User / Patient',
    subtitle: 'Herb & Drug Safety Assistant',
    description: 'Simple natural language AI search, easy herb & drug guides, safety warnings, and patient education resources.',
    badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    accentColor: 'emerald',
    allowedModules: ['ai-explainer', 'herb-explorer', 'drug-explorer', 'interaction-checker', 'overview']
  },
  admin: {
    role: 'admin',
    title: 'System Administrator',
    subtitle: 'Database Curation & Infrastructure',
    description: 'Dataset Excel/CSV uploads, DOI/PMID citation validator, entity deduplication scanner, search index rebuilder, and database backups.',
    badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
    accentColor: 'purple',
    allowedModules: ['admin-panel', 'download-center', 'overview', 'herb-explorer', 'drug-explorer', 'knowledge-graph']
  }
};
