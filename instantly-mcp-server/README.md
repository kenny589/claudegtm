# Instantly.ai MCP Server

A Model Context Protocol (MCP) server that provides seamless integration with the Instantly.ai API. This server enables AI assistants like Claude to manage email campaigns, leads, email accounts, and analytics through Instantly.ai.

## Features

### Campaign Management
- Create, list, update, and delete campaigns
- Pause and resume campaigns
- Configure campaign schedules and tracking settings
- Organize campaigns with tags

### Lead Management
- Add individual leads or bulk import
- List and search leads with filters
- Update lead interest status
- Manage custom variables and personalization
- Prevent duplicate leads with smart skip options

### Email Account Management
- Connect email accounts for sending
- Configure SMTP and IMAP settings
- Enable email warmup
- Set daily sending limits
- Get warmup analytics and health scores

### Analytics & Reporting
- Campaign performance metrics (opens, clicks, replies)
- Daily analytics breakdown
- Overview across all campaigns
- Email warmup analytics
- Engagement rates and trends

## Installation

### Prerequisites

- Node.js 18+ and npm
- An Instantly.ai account with API access (available on Growth plan and above)
- An Instantly.ai API key ([Get your API key](https://app.instantly.ai/app/settings/integrations))

### Setup

1. **Clone or navigate to this directory:**
   ```bash
   cd instantly-mcp-server
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   ```bash
   cp .env.example .env
   ```

   Edit `.env` and add your Instantly.ai API key:
   ```env
   INSTANTLY_API_KEY=your_api_key_here
   ```

4. **Build the server:**
   ```bash
   npm run build
   ```

## Usage

### Running the Server

For development:
```bash
npm run dev
```

For production:
```bash
npm start
```

### Configuring with Claude Desktop

Add this to your Claude Desktop configuration file:

**On macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`

**On Windows:** `%APPDATA%\Claude\claude_desktop_config.json`

```json
{
  "mcpServers": {
    "instantly": {
      "command": "node",
      "args": ["/absolute/path/to/instantly-mcp-server/dist/index.js"],
      "env": {
        "INSTANTLY_API_KEY": "your_api_key_here"
      }
    }
  }
}
```

Replace `/absolute/path/to/instantly-mcp-server` with the actual path to this directory.

## Available Tools

### Campaign Tools

#### create_campaign
Create a new email campaign.

**Parameters:**
- `name` (required): Campaign name
- `from_name`: Sender name
- `track_settings`: Email tracking configuration
- `schedule`: Campaign sending schedule
- `tags`: Tags for organization

**Example:**
```json
{
  "name": "Product Launch Outreach",
  "from_name": "Sarah from Acme",
  "track_settings": {
    "track_opens": true,
    "track_clicks": true
  },
  "schedule": {
    "timezone": "America/New_York",
    "days": ["monday", "tuesday", "wednesday", "thursday", "friday"],
    "start_hour": 9,
    "end_hour": 17,
    "max_new_leads_per_day": 50
  }
}
```

#### list_campaigns
List all campaigns with optional filtering.

**Parameters:**
- `limit`: Maximum results to return
- `search`: Search by campaign name
- `tag_ids`: Filter by tags
- `starting_after`: Pagination cursor

#### get_campaign
Get detailed information about a specific campaign.

**Parameters:**
- `campaign_id` (required): Campaign ID

#### update_campaign
Update campaign settings.

**Parameters:**
- `campaign_id` (required): Campaign ID
- `name`: New campaign name
- `status`: Campaign status (active, paused, completed, draft)
- `from_name`: Sender name
- `track_settings`: Tracking configuration
- `schedule`: Schedule settings

#### pause_campaign / resume_campaign
Pause or resume a campaign.

**Parameters:**
- `campaign_id` (required): Campaign ID

#### delete_campaign
Delete a campaign permanently.

**Parameters:**
- `campaign_id` (required): Campaign ID

### Lead Tools

#### create_lead
Add a new lead to Instantly.

**Parameters:**
- `email` (required): Lead email address
- `first_name`: First name
- `last_name`: Last name
- `company_name`: Company name
- `phone`: Phone number
- `website`: Website URL
- `personalization`: Custom personalization fields
- `custom_variables`: Additional custom data
- `campaign_id`: Add to specific campaign
- `list_id`: Add to specific list
- `skip_if_in_workspace`: Skip if already exists
- `skip_if_in_campaign`: Skip if in campaign
- `skip_if_in_list`: Skip if in list

**Example:**
```json
{
  "email": "john@example.com",
  "first_name": "John",
  "last_name": "Doe",
  "company_name": "Example Corp",
  "personalization": {
    "recent_funding": "$5M Series A"
  },
  "campaign_id": "camp_123",
  "skip_if_in_workspace": true
}
```

#### bulk_add_leads
Add multiple leads at once.

**Parameters:**
- `leads` (required): Array of lead objects
- `campaign_id`: Campaign to add all leads to
- `list_id`: List to add all leads to
- `skip_if_in_workspace`: Skip duplicates
- `skip_if_in_campaign`: Skip if in campaign
- `skip_if_in_list`: Skip if in list

**Example:**
```json
{
  "leads": [
    {
      "email": "lead1@example.com",
      "first_name": "Alice",
      "company_name": "Tech Co"
    },
    {
      "email": "lead2@example.com",
      "first_name": "Bob",
      "company_name": "Innovation Inc"
    }
  ],
  "campaign_id": "camp_123",
  "skip_if_in_workspace": true
}
```

#### list_leads
List and search leads.

**Parameters:**
- `limit`: Maximum results
- `campaign_id`: Filter by campaign
- `list_id`: Filter by list
- `search`: Search query
- `interest_status`: Filter by status
- `starting_after`: Pagination cursor

#### get_lead
Get details of a specific lead.

**Parameters:**
- `lead_id` (required): Lead ID

#### update_lead_status
Update a lead's interest status.

**Parameters:**
- `email` (required): Lead email
- `interest_status` (required): New status (e.g., "interested", "not_interested", "meeting_scheduled")

#### delete_lead
Delete a lead.

**Parameters:**
- `lead_id` (required): Lead ID

### Email Account Tools

#### create_email_account
Connect a new email account for sending.

**Parameters:**
- `email` (required): Email address
- `smtp_host` (required): SMTP server
- `smtp_port` (required): SMTP port
- `smtp_username` (required): SMTP username
- `smtp_password` (required): SMTP password
- `imap_host`: IMAP server
- `imap_port`: IMAP port
- `imap_username`: IMAP username
- `imap_password`: IMAP password
- `warmup_enabled`: Enable warmup
- `daily_limit`: Max emails per day

**Example:**
```json
{
  "email": "outreach@yourcompany.com",
  "smtp_host": "smtp.gmail.com",
  "smtp_port": 587,
  "smtp_username": "outreach@yourcompany.com",
  "smtp_password": "your_app_password",
  "warmup_enabled": true,
  "daily_limit": 50
}
```

#### list_email_accounts
List all connected email accounts.

**Parameters:**
- `limit`: Maximum results

#### get_email_account
Get details of a specific email account.

**Parameters:**
- `account_id` (required): Account ID

#### delete_email_account
Remove an email account.

**Parameters:**
- `account_id` (required): Account ID

#### get_warmup_analytics
Get warmup analytics for email accounts.

**Parameters:**
- `emails` (required): Array of email addresses

**Example:**
```json
{
  "emails": ["outreach@yourcompany.com"]
}
```

### Analytics Tools

#### get_campaign_analytics
Get comprehensive analytics for a campaign.

**Parameters:**
- `campaign_id` (required): Campaign ID

**Returns:**
- Total leads, sent, opened, clicked, replied
- Open rate, click rate, reply rate
- Bounce and unsubscribe counts

#### get_analytics_overview
Get aggregate analytics across all campaigns.

**Returns:**
- Overall performance metrics
- Campaign-by-campaign breakdown
- Total engagement rates

#### get_campaign_daily_analytics
Get daily analytics breakdown.

**Parameters:**
- `campaign_id` (required): Campaign ID
- `start_date`: Start date (YYYY-MM-DD)
- `end_date`: End date (YYYY-MM-DD)

**Returns:**
- Daily metrics for sends, opens, clicks, replies
- Trend analysis over time

## Example Workflows

### Launch a New Campaign

1. **Create the campaign:**
   ```
   Ask Claude: "Create a new Instantly campaign called 'Q1 Outreach' with email tracking enabled"
   ```

2. **Add leads:**
   ```
   Ask Claude: "Add these leads to the Q1 Outreach campaign: john@example.com, jane@example.com"
   ```

3. **Start the campaign:**
   ```
   Ask Claude: "Resume the Q1 Outreach campaign"
   ```

4. **Monitor performance:**
   ```
   Ask Claude: "Show me the analytics for the Q1 Outreach campaign"
   ```

### Bulk Import and Segment

```
Ask Claude: "Add 50 SaaS company leads to a new campaign called 'SaaS Outreach' and skip any that are already in my workspace"
```

### Email Account Management

```
Ask Claude: "Show me the warmup analytics for outreach@mycompany.com"
```

### Performance Analysis

```
Ask Claude: "Give me an overview of all my campaign analytics and identify the best performing campaign"
```

## API Reference

This MCP server uses the [Instantly.ai API v2](https://developer.instantly.ai/). All endpoints use Bearer token authentication with your API key.

### Base URL
```
https://api.instantly.ai/api/v2
```

### Authentication
All requests include:
```
Authorization: Bearer YOUR_API_KEY
```

### Rate Limits
Refer to [Instantly.ai's rate limits](https://developer.instantly.ai/) for current limits.

## Development

### Project Structure

```
instantly-mcp-server/
├── src/
│   ├── index.ts              # MCP server implementation
│   ├── instantly-client.ts   # Instantly.ai API client
│   └── types.ts              # TypeScript type definitions
├── dist/                     # Compiled JavaScript (generated)
├── package.json
├── tsconfig.json
├── .env.example
└── README.md
```

### Building

```bash
npm run build
```

### Watch Mode

For development with auto-rebuild:
```bash
npm run watch
```

### Testing

You can test individual API calls using the Instantly API client:

```typescript
import { InstantlyClient } from './src/instantly-client.js';

const client = new InstantlyClient(process.env.INSTANTLY_API_KEY!);

// Test listing campaigns
const campaigns = await client.listCampaigns({ limit: 10 });
console.log(campaigns);
```

## Troubleshooting

### "INSTANTLY_API_KEY environment variable is required"
Make sure you've created a `.env` file with your API key or passed it through the MCP configuration.

### "Instantly API Error: Unauthorized"
- Verify your API key is correct
- Check that your Instantly.ai plan includes API access (Growth plan or higher)
- Generate a new API key from [Instantly.ai settings](https://app.instantly.ai/app/settings/integrations)

### "Tool not found" errors
Make sure you've built the server (`npm run build`) and restarted Claude Desktop after updating the configuration.

### Network errors
- Check your internet connection
- Verify Instantly.ai API status
- Review rate limits in your Instantly.ai account

## Security Best Practices

1. **Never commit your `.env` file** - It's already in `.gitignore`
2. **Use environment variables** for the API key, not hardcoded values
3. **Rotate API keys regularly** from your Instantly.ai dashboard
4. **Limit API key scope** if Instantly.ai offers scoped keys in the future
5. **Monitor usage** through your Instantly.ai dashboard

## Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - feel free to use this in your own projects!

## Support

- **Instantly.ai API Docs**: https://developer.instantly.ai/
- **Instantly.ai Help Center**: https://help.instantly.ai/
- **MCP Documentation**: https://modelcontextprotocol.io/

## Changelog

### Version 1.0.0
- Initial release
- Campaign management (create, list, update, delete, pause, resume)
- Lead management (create, bulk add, list, update status, delete)
- Email account management (create, list, get, delete)
- Analytics (campaign analytics, overview, daily breakdown, warmup analytics)
- Full TypeScript support
- Comprehensive error handling
