# Slack Company Research Agent

A Slack bot that researches companies to determine if they're a good fit for ColdIQ, and finds similar companies in your Supabase database.

## Features

- **Company Research**: Automatically researches companies by domain name
- **Fit Assessment**: Evaluates companies based on:
  - Employee count (15-200 employees)
  - Industry (SaaS, Recruiting, Payments)
  - Annual Recurring Revenue ($1M+)
- **Similar Companies**: Finds similar companies you've worked with based on industry
- **Database Storage**: Saves all researched companies to Supabase
- **Research History**: Tracks all research attempts for analytics

## Architecture

```
src/
├── index.ts                    # Main Slack bot application
├── services/
│   ├── companyResearch.ts     # Company research logic
│   └── supabaseClient.ts      # Supabase integration
├── utils/
│   └── fitScore.ts            # Fit assessment logic
└── types/
    └── index.ts               # TypeScript type definitions
```

## Prerequisites

- Node.js 18+ and npm
- A Slack workspace where you can install apps
- A Supabase account and project

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to the SQL Editor in your Supabase dashboard
3. Run the schema from `supabase/schema.sql` to create the tables
4. Get your project URL and anon key from Settings > API

### 3. Create a Slack App

1. Go to [api.slack.com/apps](https://api.slack.com/apps)
2. Click "Create New App" > "From scratch"
3. Name it "Company Research Bot" and select your workspace

#### Configure OAuth & Permissions:
Add these Bot Token Scopes:
- `app_mentions:read` - View messages that mention the bot
- `chat:write` - Send messages
- `im:history` - View messages in DMs
- `im:read` - View DM info
- `im:write` - Start DMs

#### Enable Socket Mode:
1. Go to "Socket Mode" in the sidebar
2. Enable Socket Mode
3. Generate an App-Level Token with `connections:write` scope
4. Save the token (starts with `xapp-`)

#### Enable Event Subscriptions:
1. Go to "Event Subscriptions"
2. Enable Events
3. Subscribe to these bot events:
   - `app_mention`
   - `message.im`

#### Install the App:
1. Go to "Install App" in the sidebar
2. Click "Install to Workspace"
3. Authorize the app
4. Copy the Bot User OAuth Token (starts with `xoxb-`)

### 4. Configure Environment Variables

1. Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

2. Fill in your credentials:
```env
# Slack Configuration
SLACK_BOT_TOKEN=xoxb-your-bot-token-here
SLACK_SIGNING_SECRET=your-signing-secret-here
SLACK_APP_TOKEN=xapp-your-app-token-here

# Supabase Configuration
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your-supabase-anon-key-here

# Optional: Port for the Slack app
PORT=3000
```

You can find:
- **Bot Token**: OAuth & Permissions > Bot User OAuth Token
- **Signing Secret**: Basic Information > Signing Secret
- **App Token**: Basic Information > App-Level Tokens

### 5. Build and Run

```bash
# Build TypeScript
npm run build

# Start the bot
npm start

# Or run in development mode with auto-reload
npm run dev
```

You should see:
```
⚡️ Company Research Bot is running!
Environment check:
- Slack Bot Token: ✓
- Slack App Token: ✓
- Supabase URL: ✓
- Supabase Key: ✓
```

## Usage

### In Slack Channels

Mention the bot with a company domain:
```
@Company Research Bot example.com
```

### Direct Messages

Send a domain directly to the bot:
```
example.com
```

### Example Response

```
Company Research Results for Example

📊 Company Information:
Industry: SaaS
Employees: 85
Estimated ARR: $2.5M
Location: San Francisco, CA

🎯 Fit Assessment for ColdIQ:
Overall Score: 100%
Status: ✅ GOOD FIT

Criteria Analysis:
✓ Employee count (85) is within target range (15-200)
✓ Industry (SaaS) matches target sectors
✓ ARR ($2.5M) meets $1M+ threshold

🏢 Similar Companies We've Worked With (3):
1. Acme Corp (acme.io)
   Industry: SaaS | Employees: 120 | ARR: $3.2M

2. TechStart (techstart.com)
   Industry: SaaS | Employees: 45 | ARR: $1.8M
```

## Enhancing Company Research

The current implementation uses basic web scraping. For production, integrate with professional APIs:

### Recommended Services:

1. **Clearbit** - Company enrichment
   ```typescript
   // In companyResearch.ts
   const response = await axios.get(
     `https://company.clearbit.com/v2/companies/find?domain=${domain}`,
     { headers: { Authorization: `Bearer ${process.env.CLEARBIT_API_KEY}` }}
   );
   ```

2. **Apollo.io** - Company and employee data
   ```typescript
   const response = await axios.post(
     'https://api.apollo.io/v1/organizations/enrich',
     { domain },
     { headers: { 'X-Api-Key': process.env.APOLLO_API_KEY }}
   );
   ```

3. **Crunchbase** - Funding and revenue data
4. **LinkedIn API** - Employee count and company info

## Database Schema

### Companies Table
- `id`: UUID primary key
- `company_name`: Company name
- `domain`: Unique company domain
- `industry`: Industry/sector
- `employee_count`: Number of employees
- `arr`: Annual Recurring Revenue
- `company_type`: SaaS, Recruiting, Payments, etc.
- `description`: Company description
- `location`: Company location
- `founded`: Year founded
- `notes`: Additional notes
- `is_customer`: Boolean flag
- `fit_score`: 0-100 score
- `created_at`, `updated_at`: Timestamps

### Research History Table
- `id`: UUID primary key
- `domain`: Researched domain
- `researched_by`: Slack user ID
- `research_data`: JSONB of full research data
- `fit_assessment`: JSONB of assessment results
- `created_at`: Timestamp

## Customization

### Adjust Fit Criteria

Edit `src/utils/fitScore.ts` to change the assessment criteria:

```typescript
// Change employee range
if (companyInfo.employeeCount >= 10 && companyInfo.employeeCount <= 500) {
  // ...
}

// Add new industries
const targetIndustries = ['saas', 'ecommerce', 'healthcare'];

// Change ARR threshold
if (companyInfo.estimatedARR >= 500000) {
  // ...
}
```

### Add More Data Points

Add fields to the `CompanyInfo` interface in `src/types/index.ts`:

```typescript
export interface CompanyInfo {
  // ... existing fields
  techStack?: string[];
  fundingRound?: string;
  investors?: string[];
}
```

## Troubleshooting

### Bot doesn't respond
- Check that Socket Mode is enabled
- Verify all tokens are correct in `.env`
- Ensure the bot is installed in your workspace
- Check the app is running (`npm start`)

### Database errors
- Verify Supabase credentials are correct
- Check that the schema has been applied
- Ensure the anon key has the right permissions

### Research returns limited data
- Consider integrating with paid APIs (Clearbit, Apollo)
- Check network connectivity
- Review logs for error messages

## Development

```bash
# Watch mode for development
npm run watch

# In another terminal
npm run dev
```

## Production Deployment

### Using Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --production
COPY . .
RUN npm run build
CMD ["npm", "start"]
```

### Using PM2

```bash
npm install -g pm2
pm2 start dist/index.js --name company-research-bot
pm2 save
pm2 startup
```

### Environment Variables in Production

Ensure all required environment variables are set:
- `SLACK_BOT_TOKEN`
- `SLACK_SIGNING_SECRET`
- `SLACK_APP_TOKEN`
- `SUPABASE_URL`
- `SUPABASE_KEY`

## Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## License

MIT
