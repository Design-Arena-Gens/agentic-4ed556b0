import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'demo-key',
});

// Import leads storage (in production, use Vercel KV or a database)
import { leads } from '../../../lib/storage';

export async function POST(req: NextRequest) {
  try {
    const { leadId } = await req.json();

    if (!leadId) {
      return NextResponse.json(
        { error: 'Lead ID is required' },
        { status: 400 }
      );
    }

    const leadIndex = leads.findIndex((l: any) => l.id === leadId);
    if (leadIndex === -1) {
      return NextResponse.json(
        { error: 'Lead not found' },
        { status: 404 }
      );
    }

    const lead = leads[leadIndex];

    // Generate personalized email using AI
    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are an expert at writing compelling cold emails. Write a personalized, professional cold email that gets responses.',
        },
        {
          role: 'user',
          content: `Write a cold email to ${lead.name} at ${lead.email}. The email should introduce our AI-powered outreach solution that automates follow-ups. Keep it concise, valuable, and include a clear call-to-action.`,
        },
      ],
      temperature: 0.8,
      max_tokens: 300,
    });

    const emailContent = completion.choices[0].message.content || '';

    // In production, send via Resend or similar email service
    console.log('Sending email to:', lead.email);
    console.log('Email content:', emailContent);

    // Update lead status
    leads[leadIndex] = {
      ...lead,
      status: 'email_sent',
      emailSentAt: new Date().toISOString(),
      lastUpdated: new Date().toISOString(),
      emailContent,
    };

    // Schedule check for response after 24 hours
    setTimeout(() => {
      checkEmailResponse(leadId);
    }, 24 * 60 * 60 * 1000); // 24 hours

    return NextResponse.json({
      success: true,
      message: 'Email sent successfully',
      emailContent,
    });
  } catch (error) {
    console.error('Send email error:', error);
    return NextResponse.json(
      { error: 'Failed to send email' },
      { status: 500 }
    );
  }
}

async function checkEmailResponse(leadId: string) {
  const leadIndex = leads.findIndex((l: any) => l.id === leadId);
  if (leadIndex === -1) return;

  const lead = leads[leadIndex];

  // In production, check actual email responses via email provider API
  // For demo, we'll simulate no response
  const hasResponse = false;

  if (!hasResponse && lead.status === 'email_sent') {
    leads[leadIndex] = {
      ...lead,
      status: 'no_response',
      lastUpdated: new Date().toISOString(),
    };

    // Schedule voice call
    scheduleVoiceCall(leadId);
  }
}

async function scheduleVoiceCall(leadId: string) {
  const leadIndex = leads.findIndex((l: any) => l.id === leadId);
  if (leadIndex === -1) return;

  const lead = leads[leadIndex];

  leads[leadIndex] = {
    ...lead,
    status: 'voice_call_scheduled',
    lastUpdated: new Date().toISOString(),
  };

  // Make voice call immediately (in production, you might schedule this)
  makeVoiceCall(leadId);
}

async function makeVoiceCall(leadId: string) {
  const leadIndex = leads.findIndex((l: any) => l.id === leadId);
  if (leadIndex === -1) return;

  const lead = leads[leadIndex];

  // In production, integrate with Bland.ai, Vapi.ai, or similar voice AI service
  console.log('Making voice call to:', lead.phone);

  const voiceScript = `
    Hi ${lead.name}, this is an automated follow-up call regarding our recent email about AI-powered outreach solutions.

    We noticed you haven't had a chance to respond yet. I wanted to personally reach out to see if you'd be interested in learning how our platform can help automate your outreach process and increase response rates.

    Would you like to schedule a quick demo, or do you have any questions I can answer right now?
  `;

  console.log('Voice script:', voiceScript);

  leads[leadIndex] = {
    ...lead,
    status: 'voice_call_made',
    voiceCallAt: new Date().toISOString(),
    lastUpdated: new Date().toISOString(),
    voiceScript,
  };
}
