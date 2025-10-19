'use client';

import { useState, useEffect } from 'react';

interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: 'pending' | 'email_sent' | 'no_response' | 'voice_call_scheduled' | 'voice_call_made' | 'responded';
  emailSentAt?: string;
  voiceCallAt?: string;
  lastUpdated: string;
}

export default function LeadManager() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newLead, setNewLead] = useState({ name: '', email: '', phone: '' });

  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    try {
      const response = await fetch('/api/leads');
      if (response.ok) {
        const data = await response.json();
        setLeads(data.leads || []);
      }
    } catch (error) {
      console.error('Failed to fetch leads:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLead.name || !newLead.email || !newLead.phone) return;

    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newLead),
      });

      if (response.ok) {
        setNewLead({ name: '', email: '', phone: '' });
        setShowAddForm(false);
        fetchLeads();
      }
    } catch (error) {
      console.error('Failed to add lead:', error);
    }
  };

  const handleSendEmail = async (leadId: string) => {
    try {
      const response = await fetch('/api/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leadId }),
      });

      if (response.ok) {
        fetchLeads();
      }
    } catch (error) {
      console.error('Failed to send email:', error);
    }
  };

  const getStatusColor = (status: Lead['status']) => {
    switch (status) {
      case 'pending': return 'bg-gray-500';
      case 'email_sent': return 'bg-blue-500';
      case 'no_response': return 'bg-yellow-500';
      case 'voice_call_scheduled': return 'bg-orange-500';
      case 'voice_call_made': return 'bg-purple-500';
      case 'responded': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusText = (status: Lead['status']) => {
    return status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  if (isLoading) {
    return (
      <div className="bg-slate-800 rounded-xl shadow-2xl p-8 text-center">
        <div className="text-gray-300">Loading leads...</div>
      </div>
    );
  }

  return (
    <div className="bg-slate-800 rounded-xl shadow-2xl overflow-hidden">
      <div className="p-6 border-b border-slate-700 flex justify-between items-center">
        <h2 className="text-2xl font-bold text-white">Lead Management</h2>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-purple-600 hover:bg-purple-700 text-white font-semibold px-4 py-2 rounded-lg transition-colors"
        >
          {showAddForm ? 'Cancel' : '+ Add Lead'}
        </button>
      </div>

      {showAddForm && (
        <div className="p-6 border-b border-slate-700 bg-slate-750">
          <form onSubmit={handleAddLead} className="space-y-4">
            <div>
              <label className="block text-gray-300 mb-2">Name</label>
              <input
                type="text"
                value={newLead.name}
                onChange={(e) => setNewLead({ ...newLead, name: e.target.value })}
                className="w-full bg-slate-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-600"
                required
              />
            </div>
            <div>
              <label className="block text-gray-300 mb-2">Email</label>
              <input
                type="email"
                value={newLead.email}
                onChange={(e) => setNewLead({ ...newLead, email: e.target.value })}
                className="w-full bg-slate-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-600"
                required
              />
            </div>
            <div>
              <label className="block text-gray-300 mb-2">Phone</label>
              <input
                type="tel"
                value={newLead.phone}
                onChange={(e) => setNewLead({ ...newLead, phone: e.target.value })}
                className="w-full bg-slate-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-600"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold px-4 py-2 rounded-lg transition-colors"
            >
              Add Lead
            </button>
          </form>
        </div>
      )}

      <div className="p-6">
        {leads.length === 0 ? (
          <div className="text-center text-gray-400 py-12">
            <p className="text-lg mb-2">No leads yet</p>
            <p className="text-sm">Add your first lead to start the outreach process</p>
          </div>
        ) : (
          <div className="space-y-4">
            {leads.map((lead) => (
              <div
                key={lead.id}
                className="bg-slate-700 rounded-lg p-4 hover:bg-slate-650 transition-colors"
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="text-white font-semibold text-lg">{lead.name}</h3>
                    <p className="text-gray-400 text-sm">{lead.email}</p>
                    <p className="text-gray-400 text-sm">{lead.phone}</p>
                  </div>
                  <span className={`${getStatusColor(lead.status)} text-white text-xs font-semibold px-3 py-1 rounded-full`}>
                    {getStatusText(lead.status)}
                  </span>
                </div>

                <div className="text-gray-400 text-xs mb-3">
                  Last updated: {new Date(lead.lastUpdated).toLocaleString()}
                </div>

                {lead.status === 'pending' && (
                  <button
                    onClick={() => handleSendEmail(lead.id)}
                    className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
                  >
                    Send Cold Email
                  </button>
                )}

                {lead.emailSentAt && (
                  <div className="text-gray-400 text-xs mt-2">
                    Email sent: {new Date(lead.emailSentAt).toLocaleString()}
                  </div>
                )}

                {lead.voiceCallAt && (
                  <div className="text-gray-400 text-xs mt-2">
                    Voice call: {new Date(lead.voiceCallAt).toLocaleString()}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
