'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Zap,
  Play,
  Copy,
  Trash2,
  Plus,
  Search,
  Filter,
  CheckCircle,
  XCircle,
  Clock,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  Activity,
  AlertCircle,
  Loader2,
} from 'lucide-react';

// Recharts components loaded dynamically
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

export default function DashboardPage() {
  const router = useRouter();

  // State Management
  const [stats, setStats] = useState<any>(null);
  const [workflows, setWorkflows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');
  
  // New Workflow Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newWfName, setNewWfName] = useState('');
  const [newWfDesc, setNewWfDesc] = useState('');
  const [createLoading, setCreateLoading] = useState(false);

  // SSR hydration safeguard for Recharts
  const [mounted, setMounted] = useState(false);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      const statsRes = await fetch('/api/dashboard/stats');
      const wfRes = await fetch('/api/workflows');

      if (statsRes.ok && wfRes.ok) {
        const statsData = await statsRes.json();
        const wfData = await wfRes.json();
        setStats(statsData);
        setWorkflows(wfData);
      }
    } catch (e) {
      console.error('Error fetching dashboard data:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    setMounted(true);
  }, []);

  // Toggle workflow status (Optimistic UI update!)
  const handleToggleStatus = async (id: string, currentActive: boolean) => {
    // Optimistic Update
    setWorkflows((prev) =>
      prev.map((wf) => (wf.id === id ? { ...wf, isActive: !currentActive } : wf))
    );

    try {
      const res = await fetch(`/api/workflows/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ isActive: !currentActive }),
      });

      if (!res.ok) throw new Error();
      
      // Update local statistics counters too
      setStats((prev: any) => {
        if (!prev) return prev;
        const diff = !currentActive ? 1 : -1;
        return {
          ...prev,
          activeWorkflows: prev.activeWorkflows + diff,
        };
      });
    } catch (e) {
      // Revert if error
      setWorkflows((prev) =>
        prev.map((wf) => (wf.id === id ? { ...wf, isActive: currentActive } : wf))
      );
      alert('Failed to update workflow status');
    }
  };

  // Duplicate workflow
  const handleDuplicate = async (id: string) => {
    try {
      const res = await fetch(`/api/workflows/${id}/duplicate`, {
        method: 'POST',
      });
      if (res.ok) {
        fetchDashboardData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Delete workflow
  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this workflow? This action is permanent.')) return;

    // Optimistic Delete
    const originalWorkflows = [...workflows];
    setWorkflows((prev) => prev.filter((wf) => wf.id !== id));

    try {
      const res = await fetch(`/api/workflows/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      fetchDashboardData();
    } catch (e) {
      setWorkflows(originalWorkflows);
      alert('Failed to delete workflow');
    }
  };

  // Create new workflow
  const handleCreateWorkflow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWfName) return;

    setCreateLoading(true);
    try {
      const res = await fetch('/api/workflows', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name: newWfName, description: newWfDesc }),
      });

      if (res.ok) {
        const newWf = await res.json();
        router.push(`/workflows/${newWf.id}`);
      } else {
        alert('Failed to create workflow');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setCreateLoading(false);
      setShowCreateModal(false);
    }
  };

  // Filter workflows list
  const filteredWorkflows = workflows.filter((wf) => {
    const matchesSearch =
      wf.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (wf.description && wf.description.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesStatus =
      statusFilter === 'ALL'
        ? true
        : statusFilter === 'ACTIVE'
        ? wf.isActive
        : !wf.isActive;

    return matchesSearch && matchesStatus;
  });

  const successRate = stats
    ? stats.successfulRuns + stats.failedRuns > 0
      ? Math.round((stats.successfulRuns / (stats.successfulRuns + stats.failedRuns)) * 100)
      : 100
    : 0;

  if (loading) {
    return (
      <div className="p-8 space-y-6">
        <div className="flex justify-between items-center">
          <div className="h-8 w-48 bg-slate-900 rounded-lg animate-pulse" />
          <div className="h-10 w-36 bg-slate-900 rounded-lg animate-pulse" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-slate-900/60 rounded-xl border border-slate-900 animate-pulse" />
          ))}
        </div>
        <div className="h-64 bg-slate-900/40 rounded-xl border border-slate-900 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 space-y-8">
      {/* 1. DASHBOARD HEADER */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white">Automation Engine</h2>
          <p className="text-xs text-slate-400 mt-1">
            Create visual rules, trigger automated tasks, and monitor executions.
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 font-semibold text-xs text-white transition-all border border-indigo-500/20 shadow-lg shadow-indigo-600/10 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          New Automation Rule
        </button>
      </div>

      {/* 2. STATS OVERVIEW CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/40 border border-slate-900/80 rounded-xl p-5 shadow-xl hover:border-slate-800 transition-all">
          <div className="flex justify-between items-center text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Active Workflows</span>
            <Zap className="h-4 w-4 text-indigo-400" />
          </div>
          <p className="text-2xl font-bold text-white mt-2">
            {stats?.activeWorkflows || 0}{' '}
            <span className="text-xs font-normal text-slate-500">/ {stats?.totalWorkflows || 0} total</span>
          </p>
        </div>

        <div className="bg-slate-900/40 border border-slate-900/80 rounded-xl p-5 shadow-xl hover:border-slate-800 transition-all">
          <div className="flex justify-between items-center text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Success Runs</span>
            <CheckCircle className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-bold text-emerald-400 mt-2">{stats?.successfulRuns || 0}</p>
        </div>

        <div className="bg-slate-900/40 border border-slate-900/80 rounded-xl p-5 shadow-xl hover:border-slate-800 transition-all">
          <div className="flex justify-between items-center text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Failed Runs</span>
            <XCircle className="h-4 w-4 text-rose-400" />
          </div>
          <p className="text-2xl font-bold text-rose-400 mt-2">{stats?.failedRuns || 0}</p>
        </div>

        <div className="bg-slate-900/40 border border-slate-900/80 rounded-xl p-5 shadow-xl hover:border-slate-800 transition-all">
          <div className="flex justify-between items-center text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Success Rate</span>
            <TrendingUp className="h-4 w-4 text-indigo-400" />
          </div>
          <p className="text-2xl font-bold text-white mt-2">
            {successRate}%{' '}
            <span className="text-xs font-normal text-slate-500">runs passed</span>
          </p>
        </div>
      </div>

      {/* 3. CHARTS & RECENT RUNS FEED */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Analytics Chart */}
        <div className="lg:col-span-2 bg-slate-900/20 border border-slate-900/80 rounded-xl p-5 shadow-xl">
          <div className="flex justify-between items-center mb-5">
            <div>
              <h3 className="text-sm font-semibold text-white">Execution Metrics</h3>
              <p className="text-[10px] text-slate-500">Historical performance chart over past 7 days</p>
            </div>
            <div className="flex items-center gap-4 text-[10px] font-semibold tracking-wider uppercase font-mono">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                Success
              </span>
              <span className="flex items-center gap-1.5 text-indigo-400">
                <span className="h-2 w-2 rounded-full bg-indigo-500" />
                Failed
              </span>
            </div>
          </div>
          <div className="h-64 w-full">
            {mounted && stats?.chartData ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorSuccess" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorFailed" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#0f172a" vertical={false} />
                  <XAxis dataKey="date" stroke="#475569" fontSize={10} tickLine={false} />
                  <YAxis stroke="#475569" fontSize={10} tickLine={false} />
                  <Tooltip
                    contentStyle={{ background: '#090d16', border: '1px solid #1e293b', borderRadius: '8px' }}
                    labelStyle={{ color: '#94a3b8', fontSize: '11px', fontFamily: 'monospace' }}
                    itemStyle={{ fontSize: '12px' }}
                  />
                  <Area type="monotone" dataKey="success" stroke="#10b981" fillOpacity={1} fill="url(#colorSuccess)" strokeWidth={2} />
                  <Area type="monotone" dataKey="failed" stroke="#6366f1" fillOpacity={1} fill="url(#colorFailed)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full flex items-center justify-center text-slate-500">
                Loading charts...
              </div>
            )}
          </div>
        </div>

        {/* Recent Executions Log Feed */}
        <div className="bg-slate-900/20 border border-slate-900/80 rounded-xl p-5 shadow-xl flex flex-col h-[348px]">
          <div className="flex justify-between items-center pb-3 border-b border-slate-900 mb-4 shrink-0">
            <div>
              <h3 className="text-sm font-semibold text-white">Recent Activities</h3>
              <p className="text-[10px] text-slate-500">Live operational execution status</p>
            </div>
            <button
              onClick={() => router.push('/logs')}
              className="text-[10px] font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-all cursor-pointer"
            >
              See all
              <ChevronRight className="h-3 w-3" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 pr-1 scrollbar-thin">
            {stats?.recentActivity?.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-slate-600 text-xs">
                <Clock className="h-8 w-8 mb-2" />
                No executions recorded yet.
              </div>
            ) : (
              stats?.recentActivity?.map((run: any) => (
                <div
                  key={run.id}
                  onClick={() => router.push(`/logs?id=${run.id}`)}
                  className="p-3 rounded-lg bg-slate-900/40 border border-slate-900 hover:border-slate-800 transition-all cursor-pointer flex items-center justify-between"
                >
                  <div className="overflow-hidden pr-2">
                    <p className="text-xs font-semibold text-white truncate">{run.workflow?.name}</p>
                    <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                      {new Date(run.startedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                  <span className="shrink-0">
                    {run.status === 'SUCCESS' ? (
                      <CheckCircle className="h-4.5 w-4.5 text-emerald-400" />
                    ) : (
                      <XCircle className="h-4.5 w-4.5 text-rose-400" />
                    )}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* 4. WORKFLOWS FILTER & LIST */}
      <div className="bg-slate-900/10 border border-slate-900/80 rounded-xl p-5 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-900 pb-5 mb-5">
          <h3 className="text-sm font-semibold text-white">Automation Rules</h3>
          
          <div className="flex flex-wrap items-center gap-3">
            {/* Search Input */}
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                <Search className="h-4 w-4" />
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search rule..."
                className="w-full md:w-56 bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-4 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500 transition-all"
              />
            </div>

            {/* Filter Dropdown */}
            <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-300">
              <Filter className="h-3.5 w-3.5 text-slate-500" />
              <select
                value={statusFilter}
                onChange={(e: any) => setStatusFilter(e.target.value)}
                className="bg-transparent border-none outline-none text-slate-300 cursor-pointer"
              >
                <option value="ALL">All Statuses</option>
                <option value="ACTIVE">Active Rules</option>
                <option value="INACTIVE">Disabled Rules</option>
              </select>
            </div>
          </div>
        </div>

        {/* Workflows Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredWorkflows.map((wf) => (
            <div
              key={wf.id}
              className="bg-slate-950/60 border border-slate-900 hover:border-slate-800 rounded-xl p-5 shadow-lg flex flex-col justify-between hover:shadow-indigo-500/[0.01] transition-all relative overflow-hidden group"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <h4 className="text-sm font-semibold text-white group-hover:text-indigo-400 transition-colors truncate max-w-[200px]">
                    {wf.name}
                  </h4>
                  
                  {/* Status Toggle Switch */}
                  <button
                    onClick={() => handleToggleStatus(wf.id, wf.isActive)}
                    className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      wf.isActive ? 'bg-indigo-600' : 'bg-slate-800'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                        wf.isActive ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
                <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 h-8 leading-relaxed">
                  {wf.description || 'No description provided.'}
                </p>

                <div className="flex items-center gap-1.5 mt-4">
                  <span className="text-[9px] font-bold tracking-wider uppercase bg-slate-900 border border-slate-850 px-2 py-0.5 rounded text-slate-400 font-mono">
                    Trigger: {wf.trigger?.type || 'QUIZ_SUBMITTED'}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-slate-900/60 pt-4 mt-5">
                <span className="text-[10px] text-slate-500 font-mono">
                  {wf._count?.runs || 0} runs total
                </span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleDuplicate(wf.id)}
                    className="p-1.5 rounded bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-900 transition-all cursor-pointer"
                    title="Duplicate Rule"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(wf.id)}
                    className="p-1.5 rounded bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white border border-rose-500/20 hover:border-transparent transition-all cursor-pointer"
                    title="Delete Rule"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => router.push(`/workflows/${wf.id}`)}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded bg-indigo-600/10 hover:bg-indigo-600 text-indigo-400 hover:text-white border border-indigo-500/10 hover:border-transparent text-xs font-semibold transition-all cursor-pointer"
                  >
                    Edit Rule
                    <ChevronRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}

          {filteredWorkflows.length === 0 && (
            <div className="col-span-full py-12 text-center text-slate-600 border border-dashed border-slate-900 rounded-xl">
              <Zap className="h-8 w-8 mx-auto mb-2 text-slate-700" />
              <p className="text-xs">No matching automation rules found.</p>
              <p className="text-[10px] text-slate-700 mt-0.5">Click "New Automation Rule" to get started.</p>
            </div>
          )}
        </div>
      </div>

      {/* 5. NEW WORKFLOW DIALOG MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-md rounded-2xl p-6 shadow-2xl relative overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent" />
            
            <h3 className="text-base font-bold text-white mb-2">Create Automation Rule</h3>
            <p className="text-xs text-slate-500 mb-5">Define the administrative events to start automating academy tasks.</p>

            <form onSubmit={handleCreateWorkflow} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Rule Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Reward High Performers"
                  value={newWfName}
                  onChange={(e) => setNewWfName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Description</label>
                <input
                  type="text"
                  placeholder="e.g. Unlocks module 3 when exam score is >90%"
                  value={newWfDesc}
                  onChange={(e) => setNewWfDesc(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-850 hover:text-white text-xs font-semibold transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createLoading || !newWfName}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-xs font-semibold text-white transition-all cursor-pointer"
                >
                  {createLoading ? (
                    <>
                      <Loader2 className="h-3 w-3 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    'Create Rule'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
