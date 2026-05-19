'use client';

import React, { useState } from 'react';
import {
  Settings,
  Mail,
  Shield,
  Zap,
  Sliders,
  Copy,
  Check,
  RefreshCw,
  Info,
  Server,
  Lock,
} from 'lucide-react';

export default function SettingsPage() {
  // Throttling State
  const [rateLimit, setRateLimit] = useState(60);
  const [retryAttempts, setRetryAttempts] = useState(3);
  
  // Webhook State
  const [apiKey, setApiKey] = useState('ff_live_58c281ad9b6de77a2ef69e15f8e');
  const [copied, setCopied] = useState(false);
  const [regenerating, setRegenerating] = useState(false);

  // SMTP Mock State
  const [senderName, setSenderName] = useState('Academy Automator');
  const [senderEmail, setSenderEmail] = useState('no-reply@flowforge.academy');
  const [smtpServer, setSmtpServer] = useState('sandbox.smtp.mailtrap.io');
  const [smtpPort, setSmtpPort] = useState('2525');

  // Form saving state indicator
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleCopyKey = () => {
    navigator.clipboard.writeText(apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRegenerateKey = () => {
    setRegenerating(true);
    setTimeout(() => {
      const chars = 'abcdef0123456789';
      let result = 'ff_live_';
      for (let i = 0; i < 24; i++) {
        result += chars[Math.floor(Math.random() * chars.length)];
      }
      setApiKey(result);
      setRegenerating(false);
    }, 800);
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2000);
    }, 700);
  };

  return (
    <div className="p-6 md:p-8 max-w-4xl space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-white">Engine Settings</h2>
        <p className="text-xs text-slate-400 mt-1">
          Adjust visual canvas rules execution rates, SMTP relay mocks, and access API keys.
        </p>
      </div>

      <form onSubmit={handleSaveSettings} className="space-y-6">
        {/* 1. THROTTLING & PERFORMANCE */}
        <div className="bg-slate-900/20 border border-slate-900 rounded-xl p-5 shadow-xl space-y-4">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <Sliders className="h-4 w-4 text-indigo-400" />
            Execution Rate Throttling
          </h3>
          <p className="text-[11px] text-slate-500">
            Prevent rules loops and conserve backend resources by capping webhook processing frequency.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-400 mb-1.5">
                <span>Max Runs Per Minute</span>
                <span className="text-white font-mono">{rateLimit} execution/min</span>
              </div>
              <input
                type="range"
                min="10"
                max="300"
                step="10"
                value={rateLimit}
                onChange={(e) => setRateLimit(Number(e.target.value))}
                className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5">
                Max Retry Attempts (On Action Failure)
              </label>
              <select
                value={retryAttempts}
                onChange={(e) => setRetryAttempts(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="1">1 Attempt (No retries)</option>
                <option value="3">3 Attempts (Standard backoff)</option>
                <option value="5">5 Attempts (Max resilience)</option>
              </select>
            </div>
          </div>
        </div>

        {/* 2. SMTP MAIL SERVER MOCKS */}
        <div className="bg-slate-900/20 border border-slate-900 rounded-xl p-5 shadow-xl space-y-4">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <Mail className="h-4 w-4 text-indigo-400" />
            Mock Email Relay SMTP Setup
          </h3>
          <p className="text-[11px] text-slate-500">
            Configure mock SMTP details for outgoing congratulatory emails to students.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-2">Sender Display Name</label>
              <input
                type="text"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-2">Sender Email Address</label>
              <input
                type="email"
                value={senderEmail}
                onChange={(e) => setSenderEmail(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-2">SMTP Server Host</label>
              <input
                type="text"
                value={smtpServer}
                onChange={(e) => setSmtpServer(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-2">SMTP Port</label>
              <input
                type="text"
                value={smtpPort}
                onChange={(e) => setSmtpPort(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* 3. API INTEGRATION KEYS (MOCKS) */}
        <div className="bg-slate-900/20 border border-slate-900 rounded-xl p-5 shadow-xl space-y-4">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <Lock className="h-4 w-4 text-indigo-400" />
            Trigger API Integration Tokens
          </h3>
          <p className="text-[11px] text-slate-500">
            Use this bearer token in webhook requests sent to `/api/workflows/[id]/run` from external systems.
          </p>

          <div className="flex items-center gap-2 pt-2">
            <div className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 font-mono text-xs text-slate-300 flex items-center justify-between select-all">
              <span>{apiKey}</span>
              <div className="flex items-center gap-1.5 shrink-0 pl-3">
                <button
                  type="button"
                  onClick={handleCopyKey}
                  className="p-1 rounded text-slate-500 hover:text-white hover:bg-slate-900 transition-all"
                  title="Copy Token"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={handleRegenerateKey}
                  disabled={regenerating}
                  className="p-1 rounded text-slate-500 hover:text-white hover:bg-slate-900 transition-all disabled:opacity-50"
                  title="Regenerate Token"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${regenerating ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>
          </div>
          <span className="text-[10px] text-slate-500 flex items-center gap-1">
            <Info className="h-3 w-3" />
            Keep this token secret. Anyone with access can simulate rule executions for your academy.
          </span>
        </div>

        {/* Action button */}
        <div className="flex justify-end gap-3 items-center">
          {saveSuccess && (
            <span className="text-xs text-emerald-400 font-semibold font-mono animate-pulse">
              ✓ All configurations saved
            </span>
          )}
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 font-semibold text-xs text-white transition-all border border-indigo-500/20 shadow-lg cursor-pointer"
          >
            {saving ? 'Saving changes...' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
