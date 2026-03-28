'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useAuthStore } from '@/store/auth';
import { useRegionStore } from '@/store/region';
import { useT } from '@/hooks/useT';
import { useRouter } from 'next/navigation';

const TOOLS = [
  { href: '/prd',         label: 'PRD Generator',        icon: '📝' },
  { href: '/feedback',    label: 'Feedback Analyzer',    icon: '💬' },
  { href: '/research',    label: 'User Research',        icon: '🔍' },
  { href: '/roadmap',     label: 'Roadmap',              icon: '🗺️' },
  { href: '/prioritizer', label: 'Feature Prioritizer',  icon: '🎯' },
  { href: '/sprint',      label: 'Sprint Planner',       icon: '🏃' },
  { href: '/abtests',     label: 'A/B Tests',            icon: '🧪' },
  { href: '/gtm',         label: 'GTM Planner',          icon: '🚀' },
  { href: '/market',      label: 'Market Sizing',        icon: '📊' },
  { href: '/analysis',    label: 'Deep Analysis',        icon: '🔬' },
];

export default function Header() {
  const { user, logout } = useAuthStore();
  const { region, setRegion } = useRegionStore();
  const t = useT();
  const router = useRouter();
  const [toolsOpen, setToolsOpen] = useState(false);

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  return (
    <header className="bg-zinc-950 text-white border-b border-zinc-800 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center space-x-2 shrink-0">
            <span className="text-2xl">🚀</span>
            <span className="text-xl font-bold">CrazyPM</span>
          </Link>

          <nav className="flex items-center space-x-1">
            {user ? (
              <>
                <Link href="/dashboard" className="px-3 py-2 rounded-md text-sm font-medium text-zinc-300 hover:text-white hover:bg-zinc-800 transition whitespace-nowrap">
                  Dashboard
                </Link>
                <Link href="/projects" className="px-3 py-2 rounded-md text-sm font-medium text-zinc-300 hover:text-white hover:bg-zinc-800 transition whitespace-nowrap">
                  🗂 Projects
                </Link>
                <Link href="/skills" className="px-3 py-2 rounded-md text-sm font-medium text-zinc-300 hover:text-white hover:bg-zinc-800 transition whitespace-nowrap">
                  📚 Skills
                </Link>

                {/* Tools Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setToolsOpen(!toolsOpen)}
                    onBlur={() => setTimeout(() => setToolsOpen(false), 150)}
                    className="px-3 py-2 rounded-md text-sm font-medium text-zinc-300 hover:text-white hover:bg-zinc-800 transition flex items-center gap-1 whitespace-nowrap"
                  >
                    🛠 Tools <span className="text-xs opacity-70">{toolsOpen ? '▲' : '▼'}</span>
                  </button>
                  {toolsOpen && (
                    <div className="absolute top-full right-0 mt-1 w-52 bg-zinc-900 rounded-xl shadow-xl border border-zinc-700 py-2 z-50">
                      {TOOLS.map(tool => (
                        <Link
                          key={tool.href}
                          href={tool.href}
                          onClick={() => setToolsOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-zinc-300 hover:bg-zinc-800 hover:text-white transition"
                        >
                          <span>{tool.icon}</span>
                          <span>{tool.label}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center space-x-2 ml-2 pl-2 border-l border-white/20">
                  <span className="text-sm text-zinc-400 hidden lg:block truncate max-w-24">{user.name || user.email}</span>
                  <button onClick={handleLogout} className="px-3 py-1 bg-zinc-800 rounded-md text-sm text-zinc-300 hover:bg-zinc-700 hover:text-white transition whitespace-nowrap">
                    {t['header.logout']}
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link href="/login" className="px-4 py-2 text-sm font-medium text-zinc-300 hover:text-white hover:bg-zinc-800 rounded-md transition">
                  {t['header.login']}
                </Link>
                <Link href="/register" className="px-4 py-2 bg-violet-600 text-white rounded-md text-sm font-medium hover:bg-violet-500 transition">
                  {t['header.register']}
                </Link>
              </>
            )}
            <button
              onClick={() => setRegion(region === 'cn' ? 'na' : 'cn')}
              className="ml-1 px-3 py-1 bg-zinc-800 rounded-md text-sm font-medium text-zinc-400 hover:bg-zinc-700 hover:text-white transition"
              title="Switch region"
            >
              🌐 {region === 'cn' ? 'CN' : 'NA'}
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
}
