import { NextRequest, NextResponse } from 'next/server';
import { leads } from '../../../../lib/storage';

// This endpoint should be called by a cron job (Vercel Cron or similar)
// to check for email responses and trigger voice calls

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    // Verify cron secret to prevent unauthorized access
    const authHeader = req.headers.get('authorization');
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const now = new Date();
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    // Find leads that need follow-up
    const leadsToFollowUp = leads.filter((lead) => {
      if (lead.status !== 'email_sent') return false;
      if (!lead.emailSentAt) return false;

      const emailSentDate = new Date(lead.emailSentAt);
      return emailSentDate < oneDayAgo;
    });

    console.log(`Found ${leadsToFollowUp.length} leads needing follow-up`);

    // Process each lead
    for (const lead of leadsToFollowUp) {
      await processLeadFollowUp(lead.id);
    }

    return NextResponse.json({
      success: true,
      processed: leadsToFollowUp.length,
    });
  } catch (error) {
    console.error('Cron job error:', error);
    return NextResponse.json(
      { error: 'Failed to process cron job' },
      { status: 500 }
    );
  }
}

async function processLeadFollowUp(leadId: string) {
  const leadIndex = leads.findIndex((l) => l.id === leadId);
  if (leadIndex === -1) return;

  const lead = leads[leadIndex];

  // In production, check actual email responses via email provider API
  // For demo purposes, we assume no response
  const hasResponse = await checkEmailResponse(lead.email);

  if (!hasResponse) {
    // Update status to no_response
    leads[leadIndex] = {
      ...lead,
      status: 'no_response',
      lastUpdated: new Date().toISOString(),
    };

    // Trigger voice call
    await makeVoiceCall(leadId);
  } else {
    leads[leadIndex] = {
      ...lead,
      status: 'responded',
      lastUpdated: new Date().toISOString(),
    };
  }
}

async function checkEmailResponse(email: string): Promise<boolean> {
  // In production, integrate with email provider API (Gmail, Outlook, etc.)
  // to check if the recipient has replied

  // For demo purposes, return false (no response)
  return false;
}

async function makeVoiceCall(leadId: string) {
  const leadIndex = leads.findIndex((l) => l.id === leadId);
  if (leadIndex === -1) return;

  const lead = leads[leadIndex];

  // In production, integrate with voice AI service (Bland.ai, Vapi.ai, etc.)
  const voiceCallPayload = {
    phone_number: lead.phone,
    from: process.env.VOICE_PHONE_NUMBER || '+1234567890',
    task: `You are calling ${lead.name} as a follow-up to a cold email about AI-powered outreach solutions.

    Your goal is to:
    1. Introduce yourself professionally
    2. Reference the email sent yesterday
    3. Gauge their interest in automating their outreach process
    4. Offer to schedule a demo or answer questions
    5. Be conversational and natural

    If they're interested, collect their availability for a demo. If not interested, politely thank them and end the call.`,
    voice: 'maya', // Professional female voice
    language: 'en',
  };

  console.log('Voice call payload:', voiceCallPayload);

  // In production, make actual API call to voice service:
  // const response = await fetch('https://api.bland.ai/v1/calls', {
  //   method: 'POST',
  //   headers: {
  //     'Authorization': `Bearer ${process.env.BLAND_API_KEY}`,
  //     'Content-Type': 'application/json',
  //   },
  //   body: JSON.stringify(voiceCallPayload),
  // });

  leads[leadIndex] = {
    ...lead,
    status: 'voice_call_made',
    voiceCallAt: new Date().toISOString(),
    lastUpdated: new Date().toISOString(),
  };

  console.log(`Voice call scheduled for ${lead.name} at ${lead.phone}`);
}
