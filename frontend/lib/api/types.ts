export interface ErrorResponse {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  path: string;
}

export interface ImportRepositoryRequest {
  url: string;
}

export interface AnalyzeRepositoryRequest {
  repositoryUrl: string;
}

export interface RepositoryResponse {
  id: string;
  githubRepositoryId: number;
  owner: string;
  name: string;
  fullName: string;
  description: string | null;
  htmlUrl: string;
  primaryLanguage: string | null;
  stars: number | null;
  forks: number | null;
}

export interface RepositoryAnalysisResponse {
  buildTools: string[];
  frameworks: string[];
  infrastructure: string[];
  languages: string[];
}

export interface AnalysisDetailsResponse {
  analyzedAt: string;
  buildTools: string[];
  frameworks: string[];
  languages: string[];
  infrastructure: string[];
}

export interface RepositorySnapshotAnalysisResponse {
  analyzedAt: string;
  readmePresent: boolean;
  dockerPresent: boolean;
  githubActionsPresent: boolean;
  licensePresent: boolean;
  buildTools: string[];
  languages: string[];
  totalFiles: number;
  totalDirectories: number;
  sourceFiles: number;
  documentationFiles: number;
  configurationFiles: number;
  primaryArchitecture: string | null;
  healthScore: number;
  healthGrade: string | null;
  architectureData: string | null;
  healthData: string | null;
}

export interface RepositoryDetailsResponse {
  id: string;
  githubRepositoryId: number;
  owner: string;
  name: string;
  fullName: string;
  description: string | null;
  htmlUrl: string;
  defaultBranch: string | null;
  visibility: string | null;
  stars: number | null;
  forks: number | null;
  primaryLanguage: string | null;
  analysis: AnalysisDetailsResponse | null;
  snapshotAnalysis: RepositorySnapshotAnalysisResponse | null;
}

export interface RepositorySummaryResponse {
  id: string;
  owner: string;
  name: string;
  primaryLanguage: string | null;
  stars: number | null;
  forks: number | null;
}

export interface PagedResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

export interface DashboardStatsResponse {
  repositoryCount: number;
  analysisCount: number;
  languagesDetected: number;
  frameworksDetected: number;
  buildToolsDetected: number;
  infrastructureDetected: number;
  mostUsedLanguage: string | null;
}

export interface ListRepositoriesParams {
  query?: string;
  owner?: string;
  language?: string;
  visibility?: string;
  page?: number;
  size?: number;
  sort?: string;
}

export type AiProviderType = "GEMINI" | "OPENAI" | "GROK" | string;
export type AiProviderStatus = "AVAILABLE" | "UNAVAILABLE" | "DISABLED" | string;

export interface AiProviderStatusResponse {
  type: AiProviderType;
  status: AiProviderStatus;
}

export interface AiStatusResponse {
  aiAvailable: boolean;
  providers: AiProviderStatusResponse[];
}

export interface GenerateAiSummaryRequest {
  repositoryId: string;
}

export interface AiSummaryResponse {
  summary: string;
  strengths: string[];
  concerns: string[];
  recommendations: string[];
}

export interface ArchitectureEvidence {
  signal: string;
  explanation: string;
}

export interface ArchitectureAnalysisJson {
  primaryArchitecture: string | null;
  detectedArchitectures: string[];
  evidence: ArchitectureEvidence[];
}

export interface HealthFinding {
  category: string;
  points: number;
  message: string;
}

export interface HealthAnalysisJson {
  score: number;
  grade: string | null;
  findings: HealthFinding[];
}
