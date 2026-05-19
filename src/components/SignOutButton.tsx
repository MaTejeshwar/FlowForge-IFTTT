'use client';

import React from 'react';
import { signOut } from 'next-auth/react';
import { LogOut } from 'lucide-react';

export default function SignOutButton() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: '/login' })}
      className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-rose-950/10 hover:bg-rose-500 hover:text-white border border-rose-950/20 hover:border-transparent text-rose-400 text-xs font-semibold transition-all duration-200 cursor-pointer"
    >
      <LogOut className="h-3.5 w-3.5" />
      Sign Out Session
    </button>
  );
}
