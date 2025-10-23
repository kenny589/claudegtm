import axios, { AxiosInstance, AxiosError } from 'axios';
import type {
  Campaign,
  CreateCampaignParams,
  UpdateCampaignParams,
  ListCampaignsParams,
  PaginatedResponse,
  Lead,
  CreateLeadParams,
  BulkAddLeadsParams,
  UpdateLeadStatusParams,
  ListLeadsParams,
  EmailAccount,
  CreateAccountParams,
  WarmupAnalyticsParams,
  WarmupAnalytics,
  CampaignAnalytics,
  CampaignAnalyticsOverview,
  DailyAnalytics,
  CampaignDailyAnalyticsParams,
  InstantlyError,
} from './types.js';

export class InstantlyClient {
  private client: AxiosInstance;
  private baseURL = 'https://api.instantly.ai/api/v2';

  constructor(apiKey: string) {
    this.client = axios.create({
      baseURL: this.baseURL,
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
    });
  }

  // Error handling helper
  private handleError(error: unknown): never {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<InstantlyError>;
      const message = axiosError.response?.data?.error?.message || axiosError.message;
      const code = axiosError.response?.data?.error?.code;
      throw new Error(`Instantly API Error${code ? ` (${code})` : ''}: ${message}`);
    }
    throw error;
  }

  // ========== Campaign Methods ==========

  async createCampaign(params: CreateCampaignParams): Promise<Campaign> {
    try {
      const response = await this.client.post<Campaign>('/campaigns', params);
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  async listCampaigns(params?: ListCampaignsParams): Promise<PaginatedResponse<Campaign>> {
    try {
      const response = await this.client.get<PaginatedResponse<Campaign>>('/campaigns', {
        params,
      });
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  async getCampaign(campaignId: string): Promise<Campaign> {
    try {
      const response = await this.client.get<Campaign>(`/campaigns/${campaignId}`);
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  async updateCampaign(campaignId: string, params: UpdateCampaignParams): Promise<Campaign> {
    try {
      const response = await this.client.patch<Campaign>(`/campaigns/${campaignId}`, params);
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  async pauseCampaign(campaignId: string): Promise<Campaign> {
    return this.updateCampaign(campaignId, { status: 'paused' });
  }

  async resumeCampaign(campaignId: string): Promise<Campaign> {
    return this.updateCampaign(campaignId, { status: 'active' });
  }

  async deleteCampaign(campaignId: string): Promise<void> {
    try {
      await this.client.delete(`/campaigns/${campaignId}`);
    } catch (error) {
      this.handleError(error);
    }
  }

  // ========== Lead Methods ==========

  async createLead(params: CreateLeadParams): Promise<Lead> {
    try {
      const response = await this.client.post<Lead>('/leads', params);
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  async bulkAddLeads(params: BulkAddLeadsParams): Promise<{ success: number; failed: number }> {
    try {
      const response = await this.client.post<{ success: number; failed: number }>(
        '/leads/bulk',
        params
      );
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  async listLeads(params?: ListLeadsParams): Promise<PaginatedResponse<Lead>> {
    try {
      const response = await this.client.get<PaginatedResponse<Lead>>('/leads', {
        params,
      });
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  async getLead(leadId: string): Promise<Lead> {
    try {
      const response = await this.client.get<Lead>(`/leads/${leadId}`);
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  async updateLeadStatus(params: UpdateLeadStatusParams): Promise<Lead> {
    try {
      const response = await this.client.post<Lead>('/leads/update-interest-status', params);
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  async deleteLead(leadId: string): Promise<void> {
    try {
      await this.client.delete(`/leads/${leadId}`);
    } catch (error) {
      this.handleError(error);
    }
  }

  // ========== Email Account Methods ==========

  async createAccount(params: CreateAccountParams): Promise<EmailAccount> {
    try {
      const response = await this.client.post<EmailAccount>('/accounts', params);
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  async listAccounts(params?: { limit?: number }): Promise<PaginatedResponse<EmailAccount>> {
    try {
      const response = await this.client.get<PaginatedResponse<EmailAccount>>('/accounts', {
        params,
      });
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  async getAccount(accountId: string): Promise<EmailAccount> {
    try {
      const response = await this.client.get<EmailAccount>(`/accounts/${accountId}`);
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  async deleteAccount(accountId: string): Promise<void> {
    try {
      await this.client.delete(`/accounts/${accountId}`);
    } catch (error) {
      this.handleError(error);
    }
  }

  async getWarmupAnalytics(params: WarmupAnalyticsParams): Promise<WarmupAnalytics[]> {
    try {
      const response = await this.client.post<WarmupAnalytics[]>(
        '/accounts/warmup-analytics',
        params
      );
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  // ========== Analytics Methods ==========

  async getCampaignAnalytics(campaignId: string): Promise<CampaignAnalytics> {
    try {
      const response = await this.client.get<CampaignAnalytics>(
        `/campaigns/${campaignId}/analytics`
      );
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  async getCampaignAnalyticsOverview(): Promise<CampaignAnalyticsOverview> {
    try {
      const response = await this.client.get<CampaignAnalyticsOverview>(
        '/campaigns/analytics/overview'
      );
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  async getCampaignDailyAnalytics(
    params: CampaignDailyAnalyticsParams
  ): Promise<DailyAnalytics[]> {
    try {
      const { campaign_id, ...queryParams } = params;
      const response = await this.client.get<DailyAnalytics[]>(
        `/campaigns/${campaign_id}/analytics/daily`,
        { params: queryParams }
      );
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }
}
