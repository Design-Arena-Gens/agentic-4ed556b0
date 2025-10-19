// In-memory storage for leads
// In production, replace this with Vercel KV, Supabase, or another database

interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: 'pending' | 'email_sent' | 'no_response' | 'voice_call_scheduled' | 'voice_call_made' | 'responded';
  emailSentAt?: string;
  voiceCallAt?: string;
  lastUpdated: string;
  emailContent?: string;
  voiceScript?: string;
}

export const leads: Lead[] = [];

export function getLeads() {
  return leads;
}

export function addLead(lead: Lead) {
  leads.push(lead);
  return lead;
}

export function updateLead(id: string, updates: Partial<Lead>) {
  const index = leads.findIndex(l => l.id === id);
  if (index !== -1) {
    leads[index] = { ...leads[index], ...updates };
    return leads[index];
  }
  return null;
}

export function getLead(id: string) {
  return leads.find(l => l.id === id);
}
