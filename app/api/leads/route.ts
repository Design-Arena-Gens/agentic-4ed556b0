import { NextRequest, NextResponse } from 'next/server';

// In-memory storage (in production, use Vercel KV or a database)
let leads: any[] = [];

export async function GET() {
  try {
    return NextResponse.json({ leads });
  } catch (error) {
    console.error('Get leads error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch leads' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const { name, email, phone } = await req.json();

    if (!name || !email || !phone) {
      return NextResponse.json(
        { error: 'Name, email, and phone are required' },
        { status: 400 }
      );
    }

    const newLead = {
      id: Date.now().toString(),
      name,
      email,
      phone,
      status: 'pending',
      lastUpdated: new Date().toISOString(),
    };

    leads.push(newLead);

    return NextResponse.json({ lead: newLead });
  } catch (error) {
    console.error('Add lead error:', error);
    return NextResponse.json(
      { error: 'Failed to add lead' },
      { status: 500 }
    );
  }
}
