# AI Outreach Agent

Automated cold email outreach with AI-powered voice follow-ups.

## Features

- **AI Chat Assistant**: Interactive chatbot for outreach strategy and campaign management
- **Lead Management**: Add and track leads through the outreach pipeline
- **Automated Cold Emails**: AI-generated personalized cold emails
- **Smart Follow-ups**: Automatically detects non-responses within 24 hours
- **Voice Call Integration**: AI voice agent makes follow-up calls automatically
- **Status Tracking**: Real-time lead status updates and activity logs

## How It Works

1. **Add Leads**: Input lead information (name, email, phone)
2. **Send Cold Email**: AI generates and sends personalized cold emails
3. **Response Monitoring**: System checks for email responses every hour
4. **Automated Follow-up**: If no response within 24 hours, triggers voice call
5. **Voice Agent Call**: AI voice agent makes natural follow-up call

## Setup

```bash
npm install
npm run dev
```

## Deployment

```bash
vercel deploy --prod
```

## Tech Stack

- Next.js 14, TypeScript, Tailwind CSS
- OpenAI GPT-4, Resend, Bland.ai
- Vercel Cron for automated checking
