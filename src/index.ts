import { App } from '@slack/bolt';
import * as dotenv from 'dotenv';
import { researchCompany } from './services/companyResearch';
import { assessCompanyFit } from './utils/fitScore';
import { getSimilarCompanies, saveCompanyToDatabase, saveResearchHistory } from './services/supabaseClient';
import { ResearchResult } from './types';

// Load environment variables
dotenv.config();

// Initialize Slack app
const app = new App({
  token: process.env.SLACK_BOT_TOKEN,
  signingSecret: process.env.SLACK_SIGNING_SECRET,
  socketMode: true,
  appToken: process.env.SLACK_APP_TOKEN,
  port: parseInt(process.env.PORT || '3000')
});

// Extract domain from message text
function extractDomain(text: string): string | null {
  // Remove bot mention
  const cleanText = text.replace(/<@[A-Z0-9]+>/g, '').trim();

  // Try to extract domain
  // Patterns: example.com, https://example.com, www.example.com
  const domainPattern = /(?:https?:\/\/)?(?:www\.)?([a-zA-Z0-9-]+\.[a-zA-Z]{2,})/;
  const match = cleanText.match(domainPattern);

  if (match) {
    return match[1].toLowerCase();
  }

  return null;
}

// Format research results for Slack
function formatResearchResults(result: ResearchResult): string {
  const { assessment, similarCompanies } = result;
  const { companyInfo, isFit, score, reasons } = assessment;

  let message = `*Company Research Results for ${companyInfo.name}*\n`;
  message += `Domain: ${companyInfo.domain}\n\n`;

  // Company details
  message += `*📊 Company Information:*\n`;
  if (companyInfo.description) {
    message += `Description: ${companyInfo.description}\n`;
  }
  if (companyInfo.industry) {
    message += `Industry: ${companyInfo.industry}\n`;
  }
  if (companyInfo.employeeCount) {
    message += `Employees: ${companyInfo.employeeCount}\n`;
  }
  if (companyInfo.estimatedARR) {
    message += `Estimated ARR: $${(companyInfo.estimatedARR / 1000000).toFixed(1)}M\n`;
  }
  if (companyInfo.location) {
    message += `Location: ${companyInfo.location}\n`;
  }
  if (companyInfo.founded) {
    message += `Founded: ${companyInfo.founded}\n`;
  }

  // Fit assessment
  message += `\n*🎯 Fit Assessment for ColdIQ:*\n`;
  message += `Overall Score: ${score}%\n`;
  message += `Status: ${isFit ? '✅ *GOOD FIT*' : '❌ *NOT A FIT*'}\n\n`;

  message += `*Criteria Analysis:*\n`;
  reasons.forEach(reason => {
    message += `${reason}\n`;
  });

  // Similar companies
  if (similarCompanies.length > 0) {
    message += `\n*🏢 Similar Companies We've Worked With (${similarCompanies.length}):*\n`;
    similarCompanies.forEach((company, index) => {
      message += `${index + 1}. *${company.company_name}* (${company.domain})\n`;
      message += `   Industry: ${company.industry || 'N/A'} | `;
      message += `Employees: ${company.employee_count || 'N/A'} | `;
      message += `ARR: $${company.arr ? (company.arr / 1000000).toFixed(1) + 'M' : 'N/A'}\n`;
      if (company.notes) {
        message += `   Notes: ${company.notes}\n`;
      }
    });
  } else {
    message += `\n*🏢 Similar Companies:*\n`;
    message += `No similar companies found in the database yet.\n`;
  }

  return message;
}

// Handle app mentions
app.event('app_mention', async ({ event, client, say }) => {
  try {
    const domain = extractDomain(event.text);

    if (!domain) {
      await say({
        text: `Hi <@${event.user}>! Please provide a company domain to research.\nExample: @bot example.com`,
        thread_ts: event.ts
      });
      return;
    }

    // Send initial acknowledgment
    await say({
      text: `🔍 Researching ${domain}... This may take a moment.`,
      thread_ts: event.ts
    });

    // Research the company
    console.log(`Starting research for ${domain}`);
    const companyInfo = await researchCompany(domain);

    // Assess fit
    const assessment = assessCompanyFit(companyInfo);

    // Get similar companies from Supabase
    let similarCompanies = [];
    if (companyInfo.industry) {
      similarCompanies = await getSimilarCompanies(companyInfo.industry);
    }

    // Prepare result
    const result: ResearchResult = {
      assessment,
      similarCompanies
    };

    // Save to database
    await saveCompanyToDatabase({
      company_name: companyInfo.name,
      domain: companyInfo.domain,
      industry: companyInfo.industry,
      employee_count: companyInfo.employeeCount,
      arr: companyInfo.estimatedARR,
      description: companyInfo.description,
      location: companyInfo.location,
      founded: companyInfo.founded,
      fit_score: assessment.score,
      notes: `Researched via Slack on ${new Date().toISOString()}`
    });

    // Save research history
    await saveResearchHistory({
      domain: companyInfo.domain,
      researched_by: event.user,
      research_data: companyInfo,
      fit_assessment: assessment
    });

    // Send formatted results
    const formattedMessage = formatResearchResults(result);
    await say({
      text: formattedMessage,
      thread_ts: event.ts
    });

  } catch (error) {
    console.error('Error handling app mention:', error);
    await say({
      text: `❌ Sorry, I encountered an error while researching this company. Please try again or check the logs.`,
      thread_ts: event.ts
    });
  }
});

// Handle direct messages to the bot
app.message(async ({ message, say }) => {
  // Only respond to direct messages (not in channels)
  if (message.channel_type === 'im') {
    const text = 'text' in message ? message.text : '';
    const domain = extractDomain(text || '');

    if (!domain) {
      await say(
        `👋 Hi! I'm the Company Research Bot.\n\n` +
        `Send me a company domain to research, and I'll:\n` +
        `• Analyze if they're a good fit for ColdIQ\n` +
        `• Find similar companies we've worked with\n\n` +
        `Example: \`example.com\``
      );
      return;
    }

    // Process the research (same logic as app_mention)
    await say(`🔍 Researching ${domain}... This may take a moment.`);

    const companyInfo = await researchCompany(domain);
    const assessment = assessCompanyFit(companyInfo);

    let similarCompanies = [];
    if (companyInfo.industry) {
      similarCompanies = await getSimilarCompanies(companyInfo.industry);
    }

    const result: ResearchResult = { assessment, similarCompanies };

    await saveCompanyToDatabase({
      company_name: companyInfo.name,
      domain: companyInfo.domain,
      industry: companyInfo.industry,
      employee_count: companyInfo.employeeCount,
      arr: companyInfo.estimatedARR,
      description: companyInfo.description,
      location: companyInfo.location,
      founded: companyInfo.founded,
      fit_score: assessment.score
    });

    const formattedMessage = formatResearchResults(result);
    await say(formattedMessage);
  }
});

// Error handling
app.error(async (error) => {
  console.error('Slack app error:', error);
});

// Start the app
(async () => {
  try {
    await app.start();
    console.log('⚡️ Company Research Bot is running!');
    console.log(`Environment check:`);
    console.log(`- Slack Bot Token: ${process.env.SLACK_BOT_TOKEN ? '✓' : '✗'}`);
    console.log(`- Slack App Token: ${process.env.SLACK_APP_TOKEN ? '✓' : '✗'}`);
    console.log(`- Supabase URL: ${process.env.SUPABASE_URL ? '✓' : '✗'}`);
    console.log(`- Supabase Key: ${process.env.SUPABASE_KEY ? '✓' : '✗'}`);
  } catch (error) {
    console.error('Failed to start app:', error);
    process.exit(1);
  }
})();
