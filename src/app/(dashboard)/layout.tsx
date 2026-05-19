import React from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Zap, LayoutDashboard, Terminal, Settings, LogOut, User } from 'lucide-react';
import SignOutButton from '@/components/SignOutButton';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    redirect('/login');
  }

  return (
    <div className="flex h-screen w-screen bg-slate-950 text-slate-100 overflow-hidden">
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-slate-950 border-r border-slate-900 flex flex-col justify-between shrink-0">
        <div>
          {/* Logo */}
          <div className="p-6 border-b border-slate-900/50">
            <Link href="/dashboard" className="flex items-center gap-2.5 group">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 group-hover:border-indigo-500/40 group-hover:shadow-lg group-hover:shadow-indigo-500/10 transition-all duration-300">
                <Zap className="h-5 w-5 fill-indigo-400/10" />
              </div>
              <div>
                <h1 className="font-bold text-sm tracking-tight text-white">FlowForge</h1>
                <span className="text-[10px] text-slate-500 font-medium font-mono uppercase tracking-wider">IFTTT Engine</span>
              </div>
            </Link>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1.5 mt-4">
            <Link
              href="/dashboard"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-900 border border-transparent hover:border-slate-900 transition-all text-xs font-semibold"
            >
              <LayoutDashboard className="h-4 w-4" />
              Workflows & Stats
            </Link>

            <Link
              href="/logs"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-900 border border-transparent hover:border-slate-900 transition-all text-xs font-semibold"
            >
              <Terminal className="h-4 w-4" />
              Execution Logs
            </Link>

            <Link
              href="/settings"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-900 border border-transparent hover:border-slate-900 transition-all text-xs font-semibold"
            >
              <Settings className="h-4 w-4" />
              Engine Settings
            </Link>
          </nav>
        </div>

        {/* Footer Profile & Sign Out */}
        <div className="p-4 border-t border-slate-900/50 bg-slate-900/10 space-y-3">
          <div className="flex items-center gap-3 px-2">
            <div className="h-8 w-8 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-xs shrink-0">
              <User className="h-4 w-4" />
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-white truncate">{session.user.name || 'Admin'}</p>
              <p className="text-[10px] text-slate-500 font-mono truncate">{session.user.email}</p>
            </div>
          </div>

          <SignOutButton />
        </div>
      </aside>

      {/* Main Content Pane */}
      <main className="flex-1 flex flex-col h-full bg-slate-950 overflow-hidden relative">
        {/* Decorative subtle header background */}
        <div className="absolute top-0 left-0 right-0 h-40 bg-gradient-to-b from-indigo-500/5 to-transparent pointer-events-none" />
        <div className="flex-1 overflow-y-auto z-10 flex flex-col">{children}</div>
      </main>
    </div>
  );
}
