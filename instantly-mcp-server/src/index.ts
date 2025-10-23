#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from '@modelcontextprotocol/sdk/types.js';
import { InstantlyClient } from './instantly-client.js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const API_KEY = process.env.INSTANTLY_API_KEY;

if (!API_KEY) {
  console.error('Error: INSTANTLY_API_KEY environment variable is required');
  process.exit(1);
}

// Initialize Instantly client
const instantly = new InstantlyClient(API_KEY);

// Define all available tools
const tools: Tool[] = [
  // ========== Campaign Tools ==========
  {
    name: 'create_campaign',
    description: 'Create a new email campaign in Instantly',
    inputSchema: {
      type: 'object',
      properties: {
        name: {
          type: 'string',
          description: 'Name of the campaign',
        },
        from_name: {
          type: 'string',
          description: 'Sender name for emails',
        },
        track_settings: {
          type: 'object',
          description: 'Email tracking settings',
          properties: {
            track_opens: { type: 'boolean' },
            track_clicks: { type: 'boolean' },
            track_link_clicks: { type: 'boolean' },
          },
        },
        schedule: {
          type: 'object',
          description: 'Campaign schedule settings',
          properties: {
            timezone: { type: 'string' },
            days: {
              type: 'array',
              items: { type: 'string' },
            },
            start_hour: { type: 'number' },
            end_hour: { type: 'number' },
            min_time_between_emails: { type: 'number' },
            max_new_leads_per_day: { type: 'number' },
          },
        },
        tags: {
          type: 'array',
          items: { type: 'string' },
          description: 'Tags for organizing campaigns',
        },
      },
      required: ['name'],
    },
  },
  {
    name: 'list_campaigns',
    description: 'List all campaigns with optional filtering',
    inputSchema: {
      type: 'object',
      properties: {
        limit: {
          type: 'number',
          description: 'Maximum number of campaigns to return',
        },
        search: {
          type: 'string',
          description: 'Search query for campaign names',
        },
        tag_ids: {
          type: 'array',
          items: { type: 'string' },
          description: 'Filter by tag IDs',
        },
        starting_after: {
          type: 'string',
          description: 'Cursor for pagination',
        },
      },
    },
  },
  {
    name: 'get_campaign',
    description: 'Get details of a specific campaign',
    inputSchema: {
      type: 'object',
      properties: {
        campaign_id: {
          type: 'string',
          description: 'ID of the campaign',
        },
      },
      required: ['campaign_id'],
    },
  },
  {
    name: 'update_campaign',
    description: 'Update an existing campaign',
    inputSchema: {
      type: 'object',
      properties: {
        campaign_id: {
          type: 'string',
          description: 'ID of the campaign to update',
        },
        name: {
          type: 'string',
          description: 'New name for the campaign',
        },
        status: {
          type: 'string',
          enum: ['active', 'paused', 'completed', 'draft'],
          description: 'Campaign status',
        },
        from_name: {
          type: 'string',
          description: 'Sender name for emails',
        },
        track_settings: {
          type: 'object',
          properties: {
            track_opens: { type: 'boolean' },
            track_clicks: { type: 'boolean' },
            track_link_clicks: { type: 'boolean' },
          },
        },
        schedule: {
          type: 'object',
          properties: {
            timezone: { type: 'string' },
            days: { type: 'array', items: { type: 'string' } },
            start_hour: { type: 'number' },
            end_hour: { type: 'number' },
            min_time_between_emails: { type: 'number' },
            max_new_leads_per_day: { type: 'number' },
          },
        },
      },
      required: ['campaign_id'],
    },
  },
  {
    name: 'pause_campaign',
    description: 'Pause a running campaign',
    inputSchema: {
      type: 'object',
      properties: {
        campaign_id: {
          type: 'string',
          description: 'ID of the campaign to pause',
        },
      },
      required: ['campaign_id'],
    },
  },
  {
    name: 'resume_campaign',
    description: 'Resume a paused campaign',
    inputSchema: {
      type: 'object',
      properties: {
        campaign_id: {
          type: 'string',
          description: 'ID of the campaign to resume',
        },
      },
      required: ['campaign_id'],
    },
  },
  {
    name: 'delete_campaign',
    description: 'Delete a campaign',
    inputSchema: {
      type: 'object',
      properties: {
        campaign_id: {
          type: 'string',
          description: 'ID of the campaign to delete',
        },
      },
      required: ['campaign_id'],
    },
  },

  // ========== Lead Tools ==========
  {
    name: 'create_lead',
    description: 'Create a new lead and optionally add to a campaign or list',
    inputSchema: {
      type: 'object',
      properties: {
        email: {
          type: 'string',
          description: 'Lead email address',
        },
        first_name: { type: 'string' },
        last_name: { type: 'string' },
        company_name: { type: 'string' },
        phone: { type: 'string' },
        website: { type: 'string' },
        personalization: {
          type: 'object',
          description: 'Custom personalization fields',
        },
        custom_variables: {
          type: 'object',
          description: 'Additional custom data',
        },
        campaign_id: {
          type: 'string',
          description: 'Campaign to add lead to',
        },
        list_id: {
          type: 'string',
          description: 'List to add lead to',
        },
        skip_if_in_workspace: {
          type: 'boolean',
          description: 'Skip if lead already exists in workspace',
        },
        skip_if_in_campaign: {
          type: 'boolean',
          description: 'Skip if lead already exists in campaign',
        },
        skip_if_in_list: {
          type: 'boolean',
          description: 'Skip if lead already exists in list',
        },
      },
      required: ['email'],
    },
  },
  {
    name: 'bulk_add_leads',
    description: 'Add multiple leads at once to a campaign or list',
    inputSchema: {
      type: 'object',
      properties: {
        leads: {
          type: 'array',
          description: 'Array of leads to add',
          items: {
            type: 'object',
            properties: {
              email: { type: 'string' },
              first_name: { type: 'string' },
              last_name: { type: 'string' },
              company_name: { type: 'string' },
              phone: { type: 'string' },
              website: { type: 'string' },
              personalization: { type: 'object' },
              custom_variables: { type: 'object' },
            },
            required: ['email'],
          },
        },
        campaign_id: {
          type: 'string',
          description: 'Campaign to add leads to',
        },
        list_id: {
          type: 'string',
          description: 'List to add leads to',
        },
        skip_if_in_workspace: { type: 'boolean' },
        skip_if_in_campaign: { type: 'boolean' },
        skip_if_in_list: { type: 'boolean' },
      },
      required: ['leads'],
    },
  },
  {
    name: 'list_leads',
    description: 'List leads with optional filtering',
    inputSchema: {
      type: 'object',
      properties: {
        limit: { type: 'number' },
        campaign_id: {
          type: 'string',
          description: 'Filter by campaign',
        },
        list_id: {
          type: 'string',
          description: 'Filter by list',
        },
        search: {
          type: 'string',
          description: 'Search query',
        },
        interest_status: {
          type: 'string',
          description: 'Filter by interest status',
        },
        starting_after: {
          type: 'string',
          description: 'Cursor for pagination',
        },
      },
    },
  },
  {
    name: 'get_lead',
    description: 'Get details of a specific lead',
    inputSchema: {
      type: 'object',
      properties: {
        lead_id: {
          type: 'string',
          description: 'ID of the lead',
        },
      },
      required: ['lead_id'],
    },
  },
  {
    name: 'update_lead_status',
    description: 'Update the interest status of a lead',
    inputSchema: {
      type: 'object',
      properties: {
        email: {
          type: 'string',
          description: 'Email of the lead',
        },
        interest_status: {
          type: 'string',
          description: 'New interest status (e.g., interested, not_interested, meeting_scheduled)',
        },
      },
      required: ['email', 'interest_status'],
    },
  },
  {
    name: 'delete_lead',
    description: 'Delete a lead',
    inputSchema: {
      type: 'object',
      properties: {
        lead_id: {
          type: 'string',
          description: 'ID of the lead to delete',
        },
      },
      required: ['lead_id'],
    },
  },

  // ========== Email Account Tools ==========
  {
    name: 'create_email_account',
    description: 'Add a new email account to Instantly for sending campaigns',
    inputSchema: {
      type: 'object',
      properties: {
        email: { type: 'string' },
        smtp_host: { type: 'string' },
        smtp_port: { type: 'number' },
        smtp_username: { type: 'string' },
        smtp_password: { type: 'string' },
        imap_host: { type: 'string' },
        imap_port: { type: 'number' },
        imap_username: { type: 'string' },
        imap_password: { type: 'string' },
        warmup_enabled: {
          type: 'boolean',
          description: 'Enable email warmup',
        },
        daily_limit: {
          type: 'number',
          description: 'Maximum emails to send per day',
        },
      },
      required: ['email', 'smtp_host', 'smtp_port', 'smtp_username', 'smtp_password'],
    },
  },
  {
    name: 'list_email_accounts',
    description: 'List all email accounts',
    inputSchema: {
      type: 'object',
      properties: {
        limit: { type: 'number' },
      },
    },
  },
  {
    name: 'get_email_account',
    description: 'Get details of a specific email account',
    inputSchema: {
      type: 'object',
      properties: {
        account_id: {
          type: 'string',
          description: 'ID of the email account',
        },
      },
      required: ['account_id'],
    },
  },
  {
    name: 'delete_email_account',
    description: 'Remove an email account from Instantly',
    inputSchema: {
      type: 'object',
      properties: {
        account_id: {
          type: 'string',
          description: 'ID of the account to delete',
        },
      },
      required: ['account_id'],
    },
  },
  {
    name: 'get_warmup_analytics',
    description: 'Get warmup analytics for email accounts',
    inputSchema: {
      type: 'object',
      properties: {
        emails: {
          type: 'array',
          items: { type: 'string' },
          description: 'List of email addresses to get analytics for',
        },
      },
      required: ['emails'],
    },
  },

  // ========== Analytics Tools ==========
  {
    name: 'get_campaign_analytics',
    description: 'Get detailed analytics for a specific campaign',
    inputSchema: {
      type: 'object',
      properties: {
        campaign_id: {
          type: 'string',
          description: 'ID of the campaign',
        },
      },
      required: ['campaign_id'],
    },
  },
  {
    name: 'get_analytics_overview',
    description: 'Get an overview of analytics across all campaigns',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'get_campaign_daily_analytics',
    description: 'Get daily analytics breakdown for a campaign',
    inputSchema: {
      type: 'object',
      properties: {
        campaign_id: {
          type: 'string',
          description: 'ID of the campaign',
        },
        start_date: {
          type: 'string',
          description: 'Start date (YYYY-MM-DD)',
        },
        end_date: {
          type: 'string',
          description: 'End date (YYYY-MM-DD)',
        },
      },
      required: ['campaign_id'],
    },
  },
];

// Create MCP server
const server = new Server(
  {
    name: 'instantly-mcp-server',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Register tool handlers
server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools,
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      // Campaign handlers
      case 'create_campaign':
        return {
          content: [
            { type: 'text', text: JSON.stringify(await instantly.createCampaign(args), null, 2) },
          ],
        };

      case 'list_campaigns':
        return {
          content: [
            { type: 'text', text: JSON.stringify(await instantly.listCampaigns(args), null, 2) },
          ],
        };

      case 'get_campaign':
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(await instantly.getCampaign(args.campaign_id), null, 2),
            },
          ],
        };

      case 'update_campaign':
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                await instantly.updateCampaign(args.campaign_id, args),
                null,
                2
              ),
            },
          ],
        };

      case 'pause_campaign':
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(await instantly.pauseCampaign(args.campaign_id), null, 2),
            },
          ],
        };

      case 'resume_campaign':
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(await instantly.resumeCampaign(args.campaign_id), null, 2),
            },
          ],
        };

      case 'delete_campaign':
        await instantly.deleteCampaign(args.campaign_id);
        return {
          content: [{ type: 'text', text: 'Campaign deleted successfully' }],
        };

      // Lead handlers
      case 'create_lead':
        return {
          content: [
            { type: 'text', text: JSON.stringify(await instantly.createLead(args), null, 2) },
          ],
        };

      case 'bulk_add_leads':
        return {
          content: [
            { type: 'text', text: JSON.stringify(await instantly.bulkAddLeads(args), null, 2) },
          ],
        };

      case 'list_leads':
        return {
          content: [
            { type: 'text', text: JSON.stringify(await instantly.listLeads(args), null, 2) },
          ],
        };

      case 'get_lead':
        return {
          content: [
            { type: 'text', text: JSON.stringify(await instantly.getLead(args.lead_id), null, 2) },
          ],
        };

      case 'update_lead_status':
        return {
          content: [
            { type: 'text', text: JSON.stringify(await instantly.updateLeadStatus(args), null, 2) },
          ],
        };

      case 'delete_lead':
        await instantly.deleteLead(args.lead_id);
        return {
          content: [{ type: 'text', text: 'Lead deleted successfully' }],
        };

      // Email account handlers
      case 'create_email_account':
        return {
          content: [
            { type: 'text', text: JSON.stringify(await instantly.createAccount(args), null, 2) },
          ],
        };

      case 'list_email_accounts':
        return {
          content: [
            { type: 'text', text: JSON.stringify(await instantly.listAccounts(args), null, 2) },
          ],
        };

      case 'get_email_account':
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(await instantly.getAccount(args.account_id), null, 2),
            },
          ],
        };

      case 'delete_email_account':
        await instantly.deleteAccount(args.account_id);
        return {
          content: [{ type: 'text', text: 'Email account deleted successfully' }],
        };

      case 'get_warmup_analytics':
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(await instantly.getWarmupAnalytics(args), null, 2),
            },
          ],
        };

      // Analytics handlers
      case 'get_campaign_analytics':
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                await instantly.getCampaignAnalytics(args.campaign_id),
                null,
                2
              ),
            },
          ],
        };

      case 'get_analytics_overview':
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(await instantly.getCampaignAnalyticsOverview(), null, 2),
            },
          ],
        };

      case 'get_campaign_daily_analytics':
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(await instantly.getCampaignDailyAnalytics(args), null, 2),
            },
          ],
        };

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    return {
      content: [{ type: 'text', text: `Error: ${errorMessage}` }],
      isError: true,
    };
  }
});

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('Instantly MCP Server running on stdio');
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
