'use client';

import Link from 'next/link';
import { useAuthStore } from '@/store/auth';
import { useEffect } from 'react';

const STEPS = [
  { icon: '🎯', label: 'Vision & Positioning' },  // Why
  { icon: '⭐', label: 'North Star & OKRs' },     // Why
  { icon: '🔍', label: 'User Research' },          // Who
  { icon: '👥', label: 'User Personas' },          // Who
  { icon: '🗺️', label: 'Product Roadmap' },       // What
  { icon: '⚖️', label: 'Prioritization' },         // What
  { icon: '📋', label: 'PRD' },                    // How
  { icon: '🚀', label: 'GTM Plan' },               // Impact
];

const STANDALONE_TOOLS = [
  { href: '/prd',         icon: '📝', label: 'PRD Generator',       desc: 'Generate a full PRD from an idea' },
  { href: '/feedback',    icon: '💬', label: 'Feedback Analyzer',   desc: 'Extract insights from user feedback' },
  { href: '/research',    icon: '🔍', label: 'User Research',       desc: 'Build interview guides and surveys' },
  { href: '/roadmap',     icon: '🗺️', label: 'Roadmap Generator',  desc: 'Create a phased product roadmap' },
  { href: '/prioritizer', icon: '🎯', label: 'Feature Prioritizer', desc: 'RICE scoring for your feature list' },
  { href: '/sprint',      icon: '🏃', label: 'Sprint Planner',      desc: 'Break work into tickets and goals' },
  { href: '/abtests',     icon: '🧪', label: 'A/B Test Planner',    desc: 'Design rigorous experiments' },
  { href: '/gtm',         icon: '📣', label: 'GTM Planner',         desc: 'Build a launch strategy' },
  { href: '/market',      icon: '📊', label: 'Market Sizing',       desc: 'Estimate TAM / SAM / SOM' },
  { href: '/analysis',    icon: '🔬', label: 'Deep Analysis',       desc: '7-dimension product evaluation' },
];

export default function Home() {
  const { user, loadUser } = useAuthStore();

  useEffect(() => { loadUser(); }, [loadUser]);

  return (
    <div className="min-h-[calc(100vh-64px)]">
      {/* Hero */}
      <section className="bg-zinc-950 text-white py-24 relative overflow-hidden">
        {/* subtle background glow */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(124,58,237,0.15),transparent)]" />
        <div className="max-w-5xl mx-auto px-4 text-center relative">
          <div className="inline-flex items-center gap-2 bg-violet-500/10 border border-violet-500/20 rounded-full px-4 py-1.5 text-sm text-violet-400 font-medium mb-6">
            ✦ 86 frameworks from Lenny's Podcast
          </div>
          <h1 className="text-6xl font-bold mb-4 tracking-tight">CrazyPM</h1>
          <p className="text-2xl mb-3 text-zinc-300 font-medium">AI Product Manager for Technical Founders</p>
          <p className="text-lg text-zinc-500 max-w-2xl mx-auto mb-10">
            From raw idea to launch-ready strategy — vision, research, roadmap, PRD, and GTM in one guided workflow.
          </p>

          {user ? (
            <div className="flex justify-center gap-3 flex-wrap">
              <Link href="/projects" className="px-8 py-3.5 bg-violet-600 text-white rounded-xl font-bold hover:bg-violet-500 shadow-lg shadow-violet-900/30 transition text-lg">
                🗂 My Projects
              </Link>
              <Link href="/skills" className="px-8 py-3.5 bg-zinc-800 border border-zinc-700 rounded-xl font-semibold hover:bg-zinc-700 transition text-lg">
                📚 Browse Skills
              </Link>
            </div>
          ) : (
            <div className="flex justify-center gap-3 flex-wrap">
              <Link href="/register" className="px-8 py-3.5 bg-violet-600 text-white rounded-xl font-bold hover:bg-violet-500 shadow-lg shadow-violet-900/30 transition text-lg">
                Get Started Free
              </Link>
              <Link href="/login" className="px-8 py-3.5 bg-zinc-800 border border-zinc-700 rounded-xl font-semibold hover:bg-zinc-700 transition text-lg">
                Log In
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Two Paths */}
      <section className="py-16 bg-white border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-2xl font-bold text-center text-gray-900 mb-10">Two ways to use CrazyPM</h2>
          <div className="grid md:grid-cols-2 gap-6">

            {/* Path 1: Project Mode */}
            <div className="bg-white rounded-2xl p-7 border border-gray-200 hover:border-violet-300 hover:shadow-lg transition">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center text-xl">🗂</div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Project Mode</h3>
                  <p className="text-violet-600 text-sm font-medium">Guided, sequential workflow</p>
                </div>
              </div>
              <p className="text-gray-500 mb-5">Start from an idea. AI guides you step-by-step through 8 connected phases, each building on the last. Edit anything, go back anytime.</p>
              <div className="flex flex-wrap gap-1.5 mb-6">
                {STEPS.map((s, i) => (
                  <span key={i} className="flex items-center gap-1 text-xs bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full">
                    {s.icon} {s.label}
                  </span>
                ))}
              </div>
              <Link href={user ? "/projects" : "/register"} className="block w-full py-3 text-center bg-violet-600 text-white rounded-xl font-semibold hover:bg-violet-500 transition">
                {user ? 'Open My Projects →' : 'Start a Project →'}
              </Link>
            </div>

            {/* Path 2: Quick Tools */}
            <div className="bg-white rounded-2xl p-7 border border-gray-200 hover:border-blue-300 hover:shadow-lg transition">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center text-xl">🛠</div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Quick Tools</h3>
                  <p className="text-blue-600 text-sm font-medium">Standalone, jump in anytime</p>
                </div>
              </div>
              <p className="text-gray-500 mb-5">Need to write a PRD? Score some features? Plan a sprint? Jump into any tool independently without starting a full project.</p>
              <div className="grid grid-cols-2 gap-2 mb-6">
                {STANDALONE_TOOLS.slice(0, 6).map(tool => (
                  <div key={tool.href} className="flex items-center gap-1.5 text-xs text-gray-500">
                    <span>{tool.icon}</span><span>{tool.label}</span>
                  </div>
                ))}
              </div>
              <Link href={user ? "/prd" : "/register"} className="block w-full py-3 text-center bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-500 transition">
                {user ? 'Open Tools →' : 'Try Quick Tools →'}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Standalone Tools Grid */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-2xl font-bold text-center text-gray-900 mb-2">10 AI-powered PM tools</h2>
          <p className="text-center text-gray-400 mb-10">Each tool applies expert frameworks from Lenny's Newsletter</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {STANDALONE_TOOLS.map(tool => (
              <Link
                key={tool.href}
                href={user ? tool.href : '/register'}
                className="bg-white rounded-xl border border-gray-200 p-4 hover:border-violet-300 hover:shadow-md transition group"
              >
                <div className="text-3xl mb-2">{tool.icon}</div>
                <h3 className="font-semibold text-gray-800 text-sm group-hover:text-violet-700 transition mb-1">{tool.label}</h3>
                <p className="text-xs text-gray-400">{tool.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Skills Library Teaser */}
      <section className="bg-zinc-950 py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 bg-violet-500/10 border border-violet-500/20 rounded-full px-4 py-1.5 text-sm text-violet-400 font-medium mb-6">
            📚 Skills Library
          </div>
          <h2 className="text-3xl font-bold text-white mb-3">86 PM Skills from Lenny's Podcast</h2>
          <p className="text-zinc-400 mb-8 max-w-2xl mx-auto">Strategy, prioritization, user research, growth, leadership, GTM, and more — curated from 100+ podcast episodes featuring Shreyas Doshi, Marty Cagan, Elena Verna, and others.</p>
          <Link href={user ? '/skills' : '/register'} className="inline-block px-7 py-3 bg-violet-600 text-white rounded-xl font-semibold hover:bg-violet-500 transition shadow-lg shadow-violet-900/30">
            Browse Skills Library →
          </Link>
        </div>
      </section>

      {!user && (
        <section className="bg-white border-t border-gray-100 py-14">
          <div className="max-w-2xl mx-auto px-4 text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-3">Start building like a senior PM</h2>
            <p className="text-gray-400 mb-6">Free to get started. No credit card required.</p>
            <Link href="/register" className="inline-block px-8 py-3 bg-violet-600 text-white rounded-xl font-semibold hover:bg-violet-500 transition shadow">
              Get Started Free →
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
