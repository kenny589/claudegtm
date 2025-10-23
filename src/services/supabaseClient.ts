import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { SimilarCompany } from '../types';

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_KEY || '';

export const supabase: SupabaseClient = createClient(supabaseUrl, supabaseKey);

export async function getSimilarCompanies(industry: string): Promise<SimilarCompany[]> {
  try {
    const { data, error } = await supabase
      .from('companies')
      .select('*')
      .ilike('industry', `%${industry}%`)
      .order('created_at', { ascending: false })
      .limit(10);

    if (error) {
      console.error('Error fetching similar companies:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Exception in getSimilarCompanies:', error);
    return [];
  }
}

export async function saveCompanyToDatabase(companyData: {
  company_name: string;
  domain: string;
  industry?: string;
  employee_count?: number;
  arr?: number;
  company_type?: string;
  description?: string;
  location?: string;
  founded?: string;
  fit_score?: number;
  notes?: string;
}) {
  try {
    const { data, error } = await supabase
      .from('companies')
      .upsert(companyData, { onConflict: 'domain' })
      .select();

    if (error) {
      console.error('Error saving company:', error);
      return null;
    }

    return data?.[0] || null;
  } catch (error) {
    console.error('Exception in saveCompanyToDatabase:', error);
    return null;
  }
}

export async function saveResearchHistory(researchData: {
  domain: string;
  researched_by: string;
  research_data: any;
  fit_assessment: any;
}) {
  try {
    const { error } = await supabase
      .from('research_history')
      .insert(researchData);

    if (error) {
      console.error('Error saving research history:', error);
    }
  } catch (error) {
    console.error('Exception in saveResearchHistory:', error);
  }
}
