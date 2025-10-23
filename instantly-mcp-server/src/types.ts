// Instantly.ai API Types

// Common types
export interface PaginationParams {
  limit?: number;
  starting_after?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  has_more: boolean;
  next_cursor?: string;
}

// Campaign types
export interface Campaign {
  id: string;
  name: string;
  status: 'active' | 'paused' | 'completed' | 'draft';
  created_at: string;
  updated_at: string;
  workspace_id: string;
  from_name?: string;
  track_settings?: {
    track_opens: boolean;
    track_clicks: boolean;
    track_link_clicks: boolean;
  };
  schedule?: CampaignSchedule;
  tags?: string[];
}

export interface CampaignSchedule {
  timezone?: string;
  days?: string[];
  start_hour?: number;
  end_hour?: number;
  min_time_between_emails?: number;
  max_new_leads_per_day?: number;
}

export interface CreateCampaignParams {
  name: string;
  from_name?: string;
  track_settings?: {
    track_opens?: boolean;
    track_clicks?: boolean;
    track_link_clicks?: boolean;
  };
  schedule?: CampaignSchedule;
  tags?: string[];
}

export interface UpdateCampaignParams {
  name?: string;
  status?: 'active' | 'paused' | 'completed' | 'draft';
  from_name?: string;
  track_settings?: {
    track_opens?: boolean;
    track_clicks?: boolean;
    track_link_clicks?: boolean;
  };
  schedule?: CampaignSchedule;
  tags?: string[];
}

export interface ListCampaignsParams extends PaginationParams {
  search?: string;
  tag_ids?: string[];
}

// Lead types
export interface Lead {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  company_name?: string;
  phone?: string;
  website?: string;
  personalization?: Record<string, any>;
  custom_variables?: Record<string, any>;
  interest_status?: string;
  campaign_id?: string;
  list_id?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateLeadParams {
  email: string;
  first_name?: string;
  last_name?: string;
  company_name?: string;
  phone?: string;
  website?: string;
  personalization?: Record<string, any>;
  custom_variables?: Record<string, any>;
  campaign_id?: string;
  list_id?: string;
  skip_if_in_workspace?: boolean;
  skip_if_in_campaign?: boolean;
  skip_if_in_list?: boolean;
}

export interface BulkAddLeadsParams {
  leads: CreateLeadParams[];
  campaign_id?: string;
  list_id?: string;
  skip_if_in_workspace?: boolean;
  skip_if_in_campaign?: boolean;
  skip_if_in_list?: boolean;
}

export interface UpdateLeadStatusParams {
  email: string;
  interest_status: string;
}

export interface ListLeadsParams extends PaginationParams {
  campaign_id?: string;
  list_id?: string;
  search?: string;
  interest_status?: string;
}

// Email Account types
export interface EmailAccount {
  id: string;
  email: string;
  smtp_host?: string;
  smtp_port?: number;
  smtp_username?: string;
  imap_host?: string;
  imap_port?: number;
  imap_username?: string;
  warmup_enabled?: boolean;
  warmup_reputation?: number;
  daily_limit?: number;
  status: 'active' | 'paused' | 'error' | 'warming';
  created_at: string;
  updated_at: string;
}

export interface CreateAccountParams {
  email: string;
  smtp_host: string;
  smtp_port: number;
  smtp_username: string;
  smtp_password: string;
  imap_host?: string;
  imap_port?: number;
  imap_username?: string;
  imap_password?: string;
  warmup_enabled?: boolean;
  daily_limit?: number;
}

export interface WarmupAnalyticsParams {
  emails: string[];
}

export interface WarmupAnalytics {
  email: string;
  email_date_data: {
    date: string;
    sent: number;
    landed_inbox: number;
    landed_spam: number;
    received: number;
  }[];
  aggregate_data: {
    total_sent: number;
    total_landed_inbox: number;
    total_landed_spam: number;
    total_received: number;
    health_score: number;
  };
}

// Analytics types
export interface CampaignAnalytics {
  campaign_id: string;
  total_leads: number;
  total_sent: number;
  total_opened: number;
  total_clicked: number;
  total_replied: number;
  total_bounced: number;
  total_unsubscribed: number;
  open_rate: number;
  click_rate: number;
  reply_rate: number;
  bounce_rate: number;
}

export interface CampaignAnalyticsOverview {
  campaigns: CampaignAnalytics[];
  total_campaigns: number;
  aggregate: {
    total_leads: number;
    total_sent: number;
    total_opened: number;
    total_clicked: number;
    total_replied: number;
    total_bounced: number;
    open_rate: number;
    click_rate: number;
    reply_rate: number;
  };
}

export interface DailyAnalytics {
  date: string;
  sent: number;
  opened: number;
  clicked: number;
  replied: number;
  bounced: number;
  unsubscribed: number;
}

export interface CampaignDailyAnalyticsParams {
  campaign_id: string;
  start_date?: string;
  end_date?: string;
}

// Error types
export interface InstantlyError {
  error: {
    message: string;
    code?: string;
    details?: any;
  };
}
