'use client';

import { useState } from 'react';
import ChatInterface from './components/ChatInterface';
import LeadManager from './components/LeadManager';

export default function Home() {
  const [activeTab, setActiveTab] = useState<'chat' | 'leads'>('chat');

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-white mb-4">
            AI Outreach Agent
          </h1>
          <p className="text-gray-300 text-lg">
            Automated cold email outreach with AI-powered voice follow-ups
          </p>
        </div>

        <div className="flex gap-4 mb-6 justify-center">
          <button
            onClick={() => setActiveTab('chat')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              activeTab === 'chat'
                ? 'bg-purple-600 text-white shadow-lg'
                : 'bg-slate-800 text-gray-300 hover:bg-slate-700'
            }`}
          >
            AI Chat Assistant
          </button>
          <button
            onClick={() => setActiveTab('leads')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              activeTab === 'leads'
                ? 'bg-purple-600 text-white shadow-lg'
                : 'bg-slate-800 text-gray-300 hover:bg-slate-700'
            }`}
          >
            Lead Management
          </button>
        </div>

        {activeTab === 'chat' ? <ChatInterface /> : <LeadManager />}
      </div>
    </main>
  );
}
