export interface CompanyInfo {
  domain: string;
  name: string;
  industry?: string;
  employeeCount?: number;
  estimatedARR?: number;
  description?: string;
  founded?: string;
  location?: string;
}

export interface FitAssessment {
  isFit: boolean;
  score: number;
  reasons: string[];
  companyInfo: CompanyInfo;
}

export interface SimilarCompany {
  id: string;
  company_name: string;
  domain: string;
  industry: string;
  employee_count: number;
  arr: number;
  notes?: string;
  created_at: string;
}

export interface ResearchResult {
  assessment: FitAssessment;
  similarCompanies: SimilarCompany[];
}
