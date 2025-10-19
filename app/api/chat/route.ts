import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'demo-key',
});

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json();

    const systemPrompt = `You are an AI outreach assistant specializing in cold email campaigns and follow-up strategies.

Your capabilities:
- Help users craft effective cold emails
- Provide outreach strategies and best practices
- Assist with lead management
- Explain how the automated follow-up system works

Key features of this system:
1. Users can add leads with name, email, and phone number
2. Send personalized cold emails to leads
3. Track email responses automatically
4. If no response within 24 hours, schedule an automated voice call
5. Voice agent makes follow-up calls with natural conversation

Be helpful, professional, and provide actionable advice for cold outreach campaigns.`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages,
      ],
      temperature: 0.7,
      max_tokens: 500,
    });

    return NextResponse.json({
      message: completion.choices[0].message.content,
    });
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { error: 'Failed to process chat request' },
      { status: 500 }
    );
  }
}
