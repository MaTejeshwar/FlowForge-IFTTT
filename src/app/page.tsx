'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Zap,
  Play,
  ArrowRight,
  Sparkles,
  Shield,
  Layers,
  ChevronRight,
  Cpu,
  Mail,
  Lock,
  Star,
  Check,
} from 'lucide-react';

export default function LandingPage() {
  const [activeTab, setActiveTab] = useState<'build' | 'filter' | 'execute'>('build');
  const [demoStatus, setDemoStatus] = useState<'IDLE' | 'RUNNING' | 'SUCCESS'>('IDLE');
  
  const handleTriggerDemo = () => {
    setDemoStatus('RUNNING');
    setTimeout(() => {
      setDemoStatus('SUCCESS');
    }, 1800);
  };

  const resetDemo = () => {
    setDemoStatus('IDLE');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col relative overflow-hidden selection:bg-indigo-500/30 selection:text-white">
      {/* Glow Effects */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[600px] bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-indigo-500/10 via-indigo-950/5 to-transparent blur-[80px] pointer-events-none" />
      <div className="absolute top-[800px] left-0 h-[400px] w-[400px] rounded-full bg-indigo-500/3 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-20 right-0 h-[450px] w-[450px] rounded-full bg-emerald-500/3 blur-[120px] pointer-events-none" />

      {/* Grid Pattern overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-35 pointer-events-none" />

      {/* 1. HEADER */}
      <header className="relative w-full max-w-7xl mx-auto px-6 py-4 flex items-center justify-between border-b border-slate-900 z-20">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 group-hover:border-indigo-500/40 group-hover:shadow-lg group-hover:shadow-indigo-500/10 transition-all duration-300">
            <Zap className="h-5 w-5 fill-indigo-400/10" />
          </div>
          <div>
            <h1 className="font-bold text-sm tracking-tight text-white">FlowForge</h1>
            <span className="text-[9px] text-slate-500 font-semibold font-mono uppercase tracking-wider block -mt-0.5">Academy SaaS</span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-400">
          <a href="#features" className="hover:text-white transition-all">Features</a>
          <a href="#demo" className="hover:text-white transition-all">Interactive Demo</a>
          <a href="#pricing" className="hover:text-white transition-all">Pricing Plans</a>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="text-xs font-semibold text-slate-400 hover:text-white px-3 py-1.5 transition-all"
          >
            Admin Sign In
          </Link>
          <Link
            href="/signup"
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 font-semibold text-xs text-white border border-indigo-500/20 transition-all cursor-pointer shadow-lg shadow-indigo-600/10"
          >
            Start Automating
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </header>

      {/* 2. HERO SECTION */}
      <section className="relative max-w-7xl mx-auto px-6 pt-20 pb-16 text-center z-10 flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-[10px] font-bold tracking-wider uppercase mb-6 animate-pulse">
          <Sparkles className="h-3 w-3" />
          Mini-Zapier for Digital Academies
        </div>

        <h2 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white max-w-3xl leading-[1.1]">
          Automate student learning flows with{' '}
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-indigo-200 to-emerald-400">
            visual rules
          </span>
        </h2>
        
        <p className="mt-6 text-sm md:text-base text-slate-450 max-w-xl leading-relaxed">
          Create If-This-Then-That rules instantly. Unlock modules, trigger email campaigns, and grant credentials when quizzes or tasks complete.
        </p>

        <div className="mt-8 flex items-center justify-center gap-4">
          <Link
            href="/signup"
            className="flex items-center gap-2 px-5 py-3 rounded-lg bg-white hover:bg-slate-100 font-semibold text-xs text-slate-950 shadow-xl transition-all cursor-pointer"
          >
            Create Free Sandbox
            <ArrowRight className="h-4 w-4" />
          </Link>
          <a
            href="#demo"
            className="flex items-center gap-2 px-5 py-3 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs font-semibold transition-all"
          >
            Watch Interactive Sandbox
          </a>
        </div>

        {/* Hero mockup preview */}
        <div className="mt-16 w-full max-w-5xl rounded-2xl border border-slate-900 bg-slate-900/10 p-2.5 shadow-2xl relative overflow-hidden backdrop-blur-md">
          {/* Inner window header mock */}
          <div className="flex items-center justify-between bg-slate-950 border border-slate-850 rounded-t-xl px-4 py-2.5">
            <div className="flex gap-1.5">
              <span className="h-3 w-3 rounded-full bg-rose-500/50" />
              <span className="h-3 w-3 rounded-full bg-amber-500/50" />
              <span className="h-3 w-3 rounded-full bg-emerald-500/50" />
            </div>
            <span className="text-[10px] text-slate-500 font-mono">FlowForge Canvas - Reward High Performers</span>
            <div className="h-3 w-3" />
          </div>

          {/* Canvas mock grid representation */}
          <div className="bg-slate-950/80 border-x border-b border-slate-850 h-[380px] p-6 relative flex flex-col md:flex-row items-center justify-around rounded-b-xl [mask-image:radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white via-white to-white/90">
            {/* Visual background lines mock */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#0c111e_1px,transparent_1px),linear-gradient(to_bottom,#0c111e_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none" />

            {/* Node 1: Trigger */}
            <div className="bg-slate-950/90 border border-indigo-500/30 rounded-xl p-4 w-52 text-left z-10 shadow-xl relative animate-bounce-slow">
              <div className="flex items-center gap-2 mb-2 text-indigo-400 font-bold text-[9px] uppercase tracking-wider">
                <Zap className="h-3.5 w-3.5 fill-indigo-400/10" />
                Event Trigger
              </div>
              <p className="text-xs font-semibold text-white">Quiz Score Submitted</p>
              <div className="text-[9px] text-slate-500 font-mono mt-1 bg-slate-900/60 p-1 rounded border border-slate-850">
                Type: QUIZ_SUBMITTED
              </div>
            </div>

            {/* Line arrow mock */}
            <div className="h-10 w-0.5 md:h-0.5 md:w-16 bg-indigo-500/30 border-dashed border-indigo-500/20 z-10 flex items-center justify-center">
              <ChevronRight className="h-4 w-4 text-indigo-500/40 rotate-90 md:rotate-0" />
            </div>

            {/* Node 2: Condition */}
            <div className="bg-slate-950/90 border border-amber-500/30 rounded-xl p-4 w-52 text-left z-10 shadow-xl relative">
              <div className="flex items-center gap-2 mb-2 text-amber-400 font-bold text-[9px] uppercase tracking-wider">
                <Layers className="h-3.5 w-3.5" />
                Filter Path
              </div>
              <p className="text-xs font-semibold text-white">Score &gt; 90%</p>
              <div className="text-[9px] text-slate-500 font-mono mt-1 bg-slate-900/60 p-1 rounded border border-slate-850">
                field: score, val: 90
              </div>
            </div>

            {/* Line arrow mock */}
            <div className="h-10 w-0.5 md:h-0.5 md:w-16 bg-indigo-500/30 border-dashed border-indigo-500/20 z-10 flex items-center justify-center">
              <ChevronRight className="h-4 w-4 text-indigo-500/40 rotate-90 md:rotate-0" />
            </div>

            {/* Node 3: Actions Chain */}
            <div className="space-y-3 z-10">
              <div className="bg-slate-950/90 border border-emerald-500/30 rounded-xl p-4 w-52 text-left shadow-xl">
                <div className="flex items-center gap-2 mb-1.5 text-emerald-400 font-bold text-[9px] uppercase tracking-wider">
                  <Check className="h-3.5 w-3.5" />
                  Action Steps
                </div>
                <p className="text-xs font-semibold text-white">Send Congrats Email</p>
              </div>
              <div className="bg-slate-950/90 border border-emerald-500/30 rounded-xl p-4 w-52 text-left shadow-xl">
                <p className="text-xs font-semibold text-white">Unlock Module 2</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. INTERACTIVE SIMULATION SANDBOX DEMO */}
      <section id="demo" className="max-w-7xl mx-auto px-6 py-20 z-10 w-full">
        <div className="text-center mb-12">
          <h3 className="text-2xl font-bold text-white">Interactive Engine Simulator</h3>
          <p className="text-xs text-slate-450 mt-1">Test out a live simulation run directly from our landing page.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Controls */}
          <div className="bg-slate-900/20 border border-slate-900 rounded-2xl p-6 flex flex-col justify-between shadow-xl">
            <div className="space-y-4">
              <h4 className="text-sm font-semibold text-white">1. Trigger Parameters</h4>
              <p className="text-xs text-slate-400 leading-normal">
                Simulate a student scoring high marks on an exam. Choose a passing or failing score to test the visual conditional branching.
              </p>
              
              <div className="bg-slate-950 border border-slate-850 rounded-xl p-4 space-y-4">
                <div className="flex justify-between items-center text-xs font-semibold text-slate-400 font-mono">
                  <span>MOCK EXAM SCORE</span>
                  <span className="text-indigo-400 font-bold">95% (Pass Threshold &gt; 90%)</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] text-slate-600 font-mono">0%</span>
                  <input
                    type="range"
                    disabled
                    value={95}
                    className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-not-allowed accent-indigo-500"
                  />
                  <span className="text-[10px] text-slate-600 font-mono">100%</span>
                </div>
              </div>
            </div>

            <div className="mt-8 space-y-3">
              {demoStatus === 'IDLE' && (
                <button
                  onClick={handleTriggerDemo}
                  className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 font-semibold text-xs text-white transition-all cursor-pointer"
                >
                  <Play className="h-4 w-4" />
                  Simulate Trigger Event
                </button>
              )}

              {demoStatus === 'RUNNING' && (
                <button
                  disabled
                  className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-slate-800 text-slate-500 font-semibold text-xs transition-all cursor-not-allowed"
                >
                  <span className="h-4 w-4 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin mr-1" />
                  Traversing Node Tree Paths...
                </button>
              )}

              {demoStatus === 'SUCCESS' && (
                <button
                  onClick={resetDemo}
                  className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 font-semibold text-xs text-white transition-all cursor-pointer"
                >
                  Reset Simulator
                </button>
              )}
            </div>
          </div>

          {/* UNIX Terminal Output representation */}
          <div className="flex flex-col h-[300px] bg-slate-950 border border-slate-900 rounded-2xl overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between bg-slate-900/60 px-4 py-2.5 border-b border-slate-900">
              <div className="flex items-center gap-2">
                <span className="flex gap-1">
                  <span className="h-2 w-2 rounded-full bg-slate-800" />
                  <span className="h-2 w-2 rounded-full bg-slate-800" />
                  <span className="h-2 w-2 rounded-full bg-slate-800" />
                </span>
                <span className="text-[10px] font-mono text-slate-400">execution-engine-v1.log</span>
              </div>
              <span className="text-[10px] text-slate-600 font-mono">CLI MOCK</span>
            </div>

            <div className="flex-1 p-4 overflow-y-auto font-mono text-[11px] leading-relaxed text-slate-400 space-y-2">
              {demoStatus === 'IDLE' && (
                <div className="text-slate-600 italic flex items-center justify-center h-full">
                  Click 'Simulate Trigger Event' to output live operational trace logs...
                </div>
              )}
              {demoStatus === 'RUNNING' && (
                <>
                  <p className="text-indigo-400">[info] Webhook triggered: QUIZ_SUBMITTED</p>
                  <p className="text-slate-500">[info] Payload: &#123; student: "Alice Smith", score: 95 &#125;</p>
                  <p className="text-indigo-400 animate-pulse">[info] Fetching matching active rules...</p>
                </>
              )}
              {demoStatus === 'SUCCESS' && (
                <>
                  <p className="text-indigo-400">[info] Webhook triggered: QUIZ_SUBMITTED</p>
                  <p className="text-slate-500">[info] Payload: &#123; student: "Alice Smith", score: 95 &#125;</p>
                  <p className="text-indigo-400">[info] Loading rule: "Reward High Performers"</p>
                  <p className="text-amber-400">[condition] Evaluating: score (95) GREATER_THAN 90</p>
                  <p className="text-emerald-400">[condition] Evaluation returned TRUE</p>
                  <p className="text-indigo-400">[action] Running action 1: SEND_EMAIL</p>
                  <p className="text-slate-500">[action] Dispatched email via mock SMTP relay: Alice Smith (95%)</p>
                  <p className="text-indigo-400">[action] Running action 2: UNLOCK_MODULE</p>
                  <p className="text-slate-500">[action] Database module unlocked successfully</p>
                  <p className="text-emerald-450 font-bold bg-emerald-500/10 border border-emerald-500/20 rounded p-2 mt-2">
                    ✓ RULE EXECUTION PASSED (SUCCESS)
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 4. CORE FEATURES SHOWCASE */}
      <section id="features" className="max-w-7xl mx-auto px-6 py-24 z-10 border-t border-slate-900/50">
        <div className="text-center max-w-xl mx-auto mb-16">
          <h3 className="text-2xl md:text-3xl font-bold text-white">Engineered for Academic Speed</h3>
          <p className="text-xs text-slate-400 mt-2">
            No complex coding models. Define your rules visually and let our high-speed traversal core process actions.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-slate-900/20 border border-slate-900 hover:border-slate-800 transition-all flex flex-col justify-between shadow-lg">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400 mb-4 border border-indigo-500/20">
              <Cpu className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white">Visual Link Editor</h4>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                Connect triggers, conditionals, and sequential action blocks in React Flow.
              </p>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/20 border border-slate-900 hover:border-slate-800 transition-all flex flex-col justify-between shadow-lg">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400 mb-4 border border-indigo-500/20">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white">Rate-Limit Guard</h4>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                Integrated execution throttle keeps your academy APIs safe from code feedback loops.
              </p>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/20 border border-slate-900 hover:border-slate-800 transition-all flex flex-col justify-between shadow-lg">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400 mb-4 border border-indigo-500/20">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white">Relational DB Sync</h4>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                Prisma sync keeps visual flows and database models locked together at all times.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. PREMIUM PRICING PLANS */}
      <section id="pricing" className="max-w-7xl mx-auto px-6 py-20 z-10 border-t border-slate-900/50">
        <div className="text-center max-w-xl mx-auto mb-16">
          <h3 className="text-2xl md:text-3xl font-bold text-white">Flexible Automation Plans</h3>
          <p className="text-xs text-slate-400 mt-2">Scale rule triggers seamlessly as your academy classroom footprint grows.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {/* Free sandbox card */}
          <div className="bg-slate-900/20 border border-slate-900 rounded-2xl p-6 shadow-lg flex flex-col justify-between relative">
            <div>
              <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest bg-slate-950 px-2 py-0.5 rounded border border-slate-900">Sandbox</span>
              <h4 className="text-lg font-bold text-white mt-4">Free Plan</h4>
              <p className="text-xs text-slate-550 mt-1">For testing academy rule flows</p>
              
              <p className="text-3xl font-black text-white mt-5">$0 <span className="text-xs font-normal text-slate-500">/ forever</span></p>

              <ul className="mt-6 space-y-2 text-xs text-slate-400">
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-indigo-400 shrink-0" />
                  3 Active Automation Rules
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-indigo-400 shrink-0" />
                  100 executions per month
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-indigo-400 shrink-0" />
                  Standard execution logs history
                </li>
              </ul>
            </div>
            
            <Link
              href="/signup"
              className="w-full flex items-center justify-center gap-1.5 mt-8 px-4 py-2 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs font-semibold transition-all"
            >
              Get Started Free
            </Link>
          </div>

          {/* Growth card with glow */}
          <div className="bg-slate-900/40 border border-indigo-500/30 rounded-2xl p-6 shadow-2xl flex flex-col justify-between relative transform scale-[1.03]">
            <div className="absolute top-0 right-6 -translate-y-1/2 bg-indigo-600 text-white text-[9px] font-bold tracking-widest uppercase px-2.5 py-0.5 rounded-full border border-indigo-500">
              POPULAR
            </div>
            <div>
              <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest bg-indigo-950/20 px-2 py-0.5 rounded border border-indigo-900/30">Growth</span>
              <h4 className="text-lg font-bold text-white mt-4">Growth Tier</h4>
              <p className="text-xs text-slate-550 mt-1">For mid-size scaling bootcamps</p>
              
              <p className="text-3xl font-black text-white mt-5">$49 <span className="text-xs font-normal text-slate-500">/ month</span></p>

              <ul className="mt-6 space-y-2 text-xs text-slate-350">
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-indigo-400 shrink-0" />
                  Unlimited Automation Rules
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-indigo-400 shrink-0" />
                  15,000 executions per month
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-indigo-400 shrink-0" />
                  30-day visual logs audit history
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-indigo-400 shrink-0" />
                  Dedicated support channel
                </li>
              </ul>
            </div>
            
            <Link
              href="/signup"
              className="w-full flex items-center justify-center gap-1.5 mt-8 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-all cursor-pointer shadow-lg shadow-indigo-600/10"
            >
              Start Free Trial
            </Link>
          </div>

          {/* Enterprise card */}
          <div className="bg-slate-900/20 border border-slate-900 rounded-2xl p-6 shadow-lg flex flex-col justify-between relative">
            <div>
              <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest bg-slate-950 px-2 py-0.5 rounded border border-slate-900">Custom</span>
              <h4 className="text-lg font-bold text-white mt-4">Enterprise</h4>
              <p className="text-xs text-slate-550 mt-1">For large universities & platforms</p>
              
              <p className="text-3xl font-black text-white mt-5">Custom <span className="text-xs font-normal text-slate-500">pricing</span></p>

              <ul className="mt-6 space-y-2 text-xs text-slate-400">
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-indigo-400 shrink-0" />
                  Custom SLA & Uptime Guarantee
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-indigo-400 shrink-0" />
                  Unlimited executions per month
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-indigo-400 shrink-0" />
                  90-day log history + exportable audit logs
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-indigo-400 shrink-0" />
                  Dedicated database instances
                </li>
              </ul>
            </div>
            
            <Link
              href="/signup"
              className="w-full flex items-center justify-center gap-1.5 mt-8 px-4 py-2 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs font-semibold transition-all"
            >
              Contact Sales
            </Link>
          </div>
        </div>
      </section>

      {/* 6. FOOTER */}
      <footer className="relative mt-auto w-full max-w-7xl mx-auto px-6 py-8 border-t border-slate-900/60 z-20 flex flex-col md:flex-row items-center justify-between gap-4 text-slate-600 text-xs">
        <p>© {new Date().getFullYear()} FlowForge Inc. All rights reserved.</p>
        <div className="flex gap-4">
          <a href="#" className="hover:text-slate-400 transition-all">Privacy Policy</a>
          <a href="#" className="hover:text-slate-400 transition-all">Terms of Service</a>
          <a href="#" className="hover:text-slate-400 transition-all">Developer Documentation</a>
        </div>
      </footer>
    </div>
  );
}
