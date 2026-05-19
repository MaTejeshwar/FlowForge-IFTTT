'use client';

import React, { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  Terminal,
  Search,
  Filter,
  CheckCircle,
  XCircle,
  Clock,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  FileCode,
  Calendar,
  Layers,
  AlertTriangle,
} from 'lucide-react';

export default function LogsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialSelectedId = searchParams.get('id');

  const [runs, setRuns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedRunId, setExpandedRunId] = useState<string | null>(initialSelectedId);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<'ALL' | 'SUCCESS' | 'FAILED'>('ALL');

  const fetchRuns = async () => {
    try {
      setLoading(true);
      let url = '/api/runs';
      const params = new URLSearchParams();
      if (status !== 'ALL') params.append('status', status);
      if (search) params.append('search', search);

      const queryString = params.toString();
      if (queryString) url += `?${queryString}`;

      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setRuns(data);
      }
    } catch (e) {
      console.error('Error fetching logs:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRuns();
  }, [status, search]);

  // Set initial expanded row if coming from query parameter link
  useEffect(() => {
    if (initialSelectedId) {
      setExpandedRunId(initialSelectedId);
    }
  }, [initialSelectedId]);

  const toggleExpandRow = (id: string) => {
    setExpandedRunId(expandedRunId === id ? null : id);
  };

  return (
    <div className="p-6 md:p-8 space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-white">Execution Logs</h2>
        <p className="text-xs text-slate-400 mt-1">
          Inspect, audit, and debug visual rule operations and external payloads.
        </p>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-slate-900/20 border border-slate-900 rounded-xl p-4 shadow-md">
        <div className="flex flex-wrap items-center gap-3">
          {/* Status Filter */}
          <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-300">
            <Filter className="h-3.5 w-3.5 text-slate-500" />
            <select
              value={status}
              onChange={(e: any) => setStatus(e.target.value)}
              className="bg-transparent border-none outline-none text-slate-300 cursor-pointer"
            >
              <option value="ALL">All Outcomes</option>
              <option value="SUCCESS">Success Only</option>
              <option value="FAILED">Failed Runs</option>
            </select>
          </div>
        </div>

        {/* Search */}
        <div className="relative w-full md:w-72">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
            <Search className="h-4 w-4" />
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search run variables or error..."
            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-4 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500 transition-all"
          />
        </div>
      </div>

      {/* Logs Table / List */}
      <div className="bg-slate-900/10 border border-slate-900/80 rounded-xl overflow-hidden shadow-xl">
        {loading ? (
          <div className="p-12 text-center text-slate-500 space-y-3">
            <Clock className="h-8 w-8 mx-auto animate-spin text-indigo-400" />
            <p className="text-xs">Querying operational database logs...</p>
          </div>
        ) : runs.length === 0 ? (
          <div className="p-12 text-center text-slate-500 border-slate-900">
            <Terminal className="h-8 w-8 mx-auto mb-2 text-slate-700" />
            <p className="text-xs">No execution runs matched the filters.</p>
            <p className="text-[10px] text-slate-700 mt-0.5">Try widening search tags or firing test events.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-900/50">
            {/* Table Header labels */}
            <div className="grid grid-cols-12 px-5 py-3 bg-slate-950/60 text-[10px] font-bold uppercase tracking-wider text-slate-450 border-b border-slate-900/60 select-none">
              <div className="col-span-4">Rule Name</div>
              <div className="col-span-3">Trigger Source</div>
              <div className="col-span-3">Execution Time</div>
              <div className="col-span-2 text-right">Outcome</div>
            </div>

            {/* Run Item Rows */}
            {runs.map((run) => {
              const isExpanded = expandedRunId === run.id;
              const hasLogs = run.logs && run.logs.length > 0;
              let parsedPayload = {};
              try {
                parsedPayload = JSON.parse(run.triggerPayload);
              } catch (e) {}

              return (
                <div key={run.id} className="transition-all duration-200">
                  {/* Row Summary */}
                  <div
                    onClick={() => toggleExpandRow(run.id)}
                    className={`grid grid-cols-12 px-5 py-4 items-center hover:bg-slate-900/30 cursor-pointer text-xs transition-colors ${
                      isExpanded ? 'bg-slate-900/20' : ''
                    }`}
                  >
                    <div className="col-span-4 font-semibold text-white truncate pr-2">
                      {run.workflow?.name}
                    </div>
                    <div className="col-span-3 font-mono text-[10px] text-slate-400">
                      {run.workflow?.trigger?.type || 'QUIZ_SUBMITTED'}
                    </div>
                    <div className="col-span-3 text-slate-500 flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-slate-700" />
                      {new Date(run.startedAt).toLocaleString([], {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      })}
                    </div>
                    <div className="col-span-2 flex items-center justify-end gap-2 pr-1">
                      {run.status === 'SUCCESS' ? (
                        <span className="flex items-center gap-1 text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 rounded font-bold">
                          <CheckCircle className="h-3 w-3" />
                          SUCCESS
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-[10px] text-rose-400 bg-rose-500/10 border border-rose-500/25 px-2 py-0.5 rounded font-bold">
                          <XCircle className="h-3 w-3" />
                          FAILED
                        </span>
                      )}
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4 text-slate-550 shrink-0" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-slate-550 shrink-0" />
                      )}
                    </div>
                  </div>

                  {/* Expanded Inspector Panel */}
                  {isExpanded && (
                    <div className="px-5 pb-5 pt-2 bg-slate-950/40 border-t border-slate-900/40 grid grid-cols-1 md:grid-cols-2 gap-5 animate-in slide-in-from-top-1 duration-150">
                      {/* JSON Payload Details */}
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
                          <FileCode className="h-4 w-4 text-indigo-400" />
                          Trigger Input Context Variables
                        </div>
                        <div className="bg-slate-950 border border-slate-900 rounded-lg p-4 h-48 overflow-y-auto font-mono text-[10px] text-slate-300">
                          <pre>{JSON.stringify(parsedPayload, null, 2)}</pre>
                        </div>
                      </div>

                      {/* Console operational trace statements */}
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
                          <Terminal className="h-4 w-4 text-indigo-400" />
                          Engine Step-by-Step Traversal Console
                        </div>
                        <div className="bg-slate-950 border border-slate-900 rounded-lg p-4 h-48 overflow-y-auto font-mono text-[10px] space-y-1.5 scrollbar-thin">
                          {hasLogs ? (
                            run.logs.map((log: any, index: number) => (
                              <div
                                key={index}
                                className={`flex gap-2 items-start border-l-2 pl-2 ${
                                  log.level === 'ERROR'
                                    ? 'border-rose-500 text-rose-300 bg-rose-500/5'
                                    : log.level === 'WARNING'
                                    ? 'border-amber-500 text-amber-300 bg-amber-500/5'
                                    : 'border-indigo-500/40 text-slate-350'
                                }`}
                              >
                                <span className="text-slate-600 select-none">
                                  {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                </span>
                                <span>{log.message}</span>
                              </div>
                            ))
                          ) : (
                            <div className="text-slate-600 italic">No operational trace statement written for this execution.</div>
                          )}

                          {run.error && (
                            <div className="text-rose-400 font-semibold bg-rose-550/10 border border-rose-500/25 rounded p-2.5 mt-2 flex items-start gap-2">
                              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                              <div>
                                <p className="text-xs">Execution Error:</p>
                                <p className="text-[10px] font-normal leading-normal">{run.error}</p>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
