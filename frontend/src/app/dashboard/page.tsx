'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/store/auth';
import { prdAPI, feedbackAPI } from '@/lib/api';
import { useT } from '@/hooks/useT';

interface PRD {
  id: number;
  product_name: string;
  created_at: string;
}

interface Analysis {
  id: number;
  product_name: string;
  created_at: string;
}

export default function DashboardPage() {
  const { user, loadUser } = useAuthStore();
  const router = useRouter();
  const t = useT();
  const [prds, setPrds] = useState<PRD[]>([]);
  const [analyses, setAnalyses] = useState<Analysis[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  useEffect(() => {
    if (!user && typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (!token) {
        router.push('/login');
        return;
      }
    }

    const loadData = async () => {
      try {
        const [prdsData, analysesData] = await Promise.all([
          prdAPI.list(),
          feedbackAPI.list(),
        ]);
        setPrds(prdsData);
        setAnalyses(analysesData);
      } catch {
        // Ignore errors
      } finally {
        setIsLoading(false);
      }
    };

    if (user) {
      loadData();
    }
  }, [user, router]);

  if (!user || isLoading) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  const remaining = (max: number, used: number) =>
    user.is_premium
      ? t['dashboard.stats.unlimited']
      : t['dashboard.stats.remaining'].replace('{n}', String(Math.max(0, max - used)));

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          👋 {t['dashboard.greeting']}, {user.name || user.email.split('@')[0]}!
        </h1>
        <p className="text-gray-600 mt-2">{t['dashboard.welcome']}</p>
      </div>

      {/* Stats */}
      <div className="grid md:grid-cols-5 gap-4 mb-8">
        <div className="bg-white rounded-xl shadow p-6">
          <div className="text-3xl font-bold text-purple-600">{user.prd_count}</div>
          <div className="text-gray-600 text-sm">{t['dashboard.stats.prd']}</div>
          <div className="text-xs text-gray-400 mt-1">{remaining(3, user.prd_count)}</div>
        </div>
        <div className="bg-white rounded-xl shadow p-6">
          <div className="text-3xl font-bold text-blue-600">{user.analysis_count}</div>
          <div className="text-gray-600 text-sm">{t['dashboard.stats.feedback']}</div>
          <div className="text-xs text-gray-400 mt-1">{remaining(5, user.analysis_count)}</div>
        </div>
        <div className="bg-white rounded-xl shadow p-6">
          <div className="text-3xl font-bold text-teal-600">{user.research_count}</div>
          <div className="text-gray-600 text-sm">{t['dashboard.stats.research']}</div>
          <div className="text-xs text-gray-400 mt-1">{remaining(3, user.research_count)}</div>
        </div>
        <div className="bg-white rounded-xl shadow p-6">
          <div className="text-3xl font-bold text-orange-600">{user.roadmap_count}</div>
          <div className="text-gray-600 text-sm">{t['dashboard.stats.roadmap']}</div>
          <div className="text-xs text-gray-400 mt-1">{remaining(3, user.roadmap_count)}</div>
        </div>
        <div className="bg-white rounded-xl shadow p-6">
          <div className="text-3xl font-bold text-green-600">
            {user.is_premium ? 'Pro' : 'Free'}
          </div>
          <div className="text-gray-600 text-sm">{t['dashboard.stats.account_type']}</div>
          {!user.is_premium && (
            <button className="text-xs text-purple-600 hover:underline mt-1">
              {t['dashboard.stats.upgrade']}
            </button>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Link
          href="/prd"
          className="bg-gradient-to-r from-purple-500 to-indigo-500 text-white rounded-xl p-5 hover:shadow-lg transition"
        >
          <div className="text-2xl mb-2">📝</div>
          <h3 className="text-lg font-semibold">{t['dashboard.actions.gen_prd']}</h3>
          <p className="text-white/80 text-xs mt-1">{t['dashboard.actions.gen_prd_desc']}</p>
        </Link>
        <Link
          href="/feedback"
          className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl p-5 hover:shadow-lg transition"
        >
          <div className="text-2xl mb-2">📊</div>
          <h3 className="text-lg font-semibold">{t['dashboard.actions.analyze']}</h3>
          <p className="text-white/80 text-xs mt-1">{t['dashboard.actions.analyze_desc']}</p>
        </Link>
        <Link
          href="/research"
          className="bg-gradient-to-r from-teal-500 to-emerald-500 text-white rounded-xl p-5 hover:shadow-lg transition"
        >
          <div className="text-2xl mb-2">🔬</div>
          <h3 className="text-lg font-semibold">{t['dashboard.actions.research']}</h3>
          <p className="text-white/80 text-xs mt-1">{t['dashboard.actions.research_desc']}</p>
        </Link>
        <Link
          href="/roadmap"
          className="bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl p-5 hover:shadow-lg transition"
        >
          <div className="text-2xl mb-2">🗺️</div>
          <h3 className="text-lg font-semibold">{t['dashboard.actions.roadmap']}</h3>
          <p className="text-white/80 text-xs mt-1">{t['dashboard.actions.roadmap_desc']}</p>
        </Link>
      </div>

      {/* Recent Items */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Recent PRDs */}
        <div className="bg-white rounded-xl shadow p-6">
          <h3 className="font-semibold text-gray-800 mb-4">📄 {t['dashboard.recent.prds']}</h3>
          {prds.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>{t['dashboard.recent.no_prds']}</p>
              <Link href="/prd" className="text-purple-600 hover:underline text-sm">
                {t['dashboard.recent.gen_first']}
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {prds.slice(0, 5).map((prd) => (
                <div
                  key={prd.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div>
                    <div className="font-medium text-gray-800">{prd.product_name}</div>
                    <div className="text-xs text-gray-500">
                      {new Date(prd.created_at).toLocaleDateString(t['dashboard.date_locale'])}
                    </div>
                  </div>
                  <Link
                    href={`/prd/${prd.id}`}
                    className="text-sm text-purple-600 hover:underline"
                  >
                    {t['dashboard.recent.view']}
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Analyses */}
        <div className="bg-white rounded-xl shadow p-6">
          <h3 className="font-semibold text-gray-800 mb-4">📊 {t['dashboard.recent.analyses']}</h3>
          {analyses.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>{t['dashboard.recent.no_analyses']}</p>
              <Link href="/feedback" className="text-purple-600 hover:underline text-sm">
                {t['dashboard.recent.start_analysis']}
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {analyses.slice(0, 5).map((analysis) => (
                <div
                  key={analysis.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div>
                    <div className="font-medium text-gray-800">{analysis.product_name}</div>
                    <div className="text-xs text-gray-500">
                      {new Date(analysis.created_at).toLocaleDateString(t['dashboard.date_locale'])}
                    </div>
                  </div>
                  <Link
                    href={`/feedback/${analysis.id}`}
                    className="text-sm text-purple-600 hover:underline"
                  >
                    {t['dashboard.recent.view']}
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
