'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth';
import { prioritizerAPI } from '@/lib/api';
import { useT } from '@/hooks/useT';

export default function PrioritizerPage() {
  const { user, loadUser } = useAuthStore();
  const router = useRouter();
  const t = useT();

  const [productName, setProductName] = useState('');
  const [features, setFeatures] = useState('');
  const [context, setContext] = useState('');
  const [goals, setGoals] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');

  useEffect(() => { loadUser(); }, [loadUser]);
  useEffect(() => {
    if (!user && typeof window !== 'undefined') {
      if (!localStorage.getItem('token')) router.push('/login');
    }
  }, [user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setResult(null);
    try {
      const response = await prioritizerAPI.generate({ product_name: productName, features, context: context || undefined, goals: goals || undefined });
      setResult(response.content);
    } catch (err: any) {
      setError(err.response?.data?.detail || t['prioritizer.form.error_default']);
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) return <div className="min-h-[calc(100vh-64px)] flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div></div>;

  const priorityColor = (type: string) => {
    if (type === 'cannonball') return 'bg-red-100 text-red-700';
    if (type === 'lead_bullet') return 'bg-blue-100 text-blue-700';
    return 'bg-gray-100 text-gray-600';
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">🎯 {t['prioritizer.title']}</h1>
        <p className="text-gray-600 mt-2">{t['prioritizer.subtitle']}</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t['prioritizer.form.product_name']}</label>
              <input type="text" required value={productName} onChange={e => setProductName(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder={t['prioritizer.form.product_name_placeholder']} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t['prioritizer.form.features']}</label>
              <textarea required rows={6} value={features} onChange={e => setFeatures(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder={t['prioritizer.form.features_placeholder']} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t['prioritizer.form.goals']}</label>
              <input type="text" value={goals} onChange={e => setGoals(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder={t['prioritizer.form.goals_placeholder']} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t['prioritizer.form.context']}</label>
              <textarea rows={2} value={context} onChange={e => setContext(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder={t['prioritizer.form.context_placeholder']} />
            </div>
            {error && <div className="bg-red-50 text-red-500 p-3 rounded-lg text-sm">{error}</div>}
            <button type="submit" disabled={isLoading}
              className="w-full py-3 px-4 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition disabled:opacity-50 flex items-center justify-center">
              {isLoading ? <><div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>{t['prioritizer.form.loading']}</> : t['prioritizer.form.submit']}
            </button>
          </form>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 overflow-auto max-h-[800px]">
          {!result && !isLoading && (
            <div className="text-center text-gray-500 py-20">
              <div className="text-6xl mb-4">🎯</div>
              <p>{t['prioritizer.result.empty']}</p>
            </div>
          )}
          {isLoading && (
            <div className="text-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
              <p className="text-gray-600">{t['prioritizer.result.generating']}</p>
            </div>
          )}
          {result && (
            <div className="space-y-6">
              <div className="bg-purple-50 p-4 rounded-lg">
                <h3 className="font-semibold text-purple-800 mb-1">💡 {t['prioritizer.result.recommended_focus']}</h3>
                <p className="text-sm text-purple-700">{result.recommended_focus}</p>
              </div>

              <div>
                <h3 className="font-semibold text-gray-800 mb-3">📊 {t['prioritizer.result.features']}</h3>
                {result.features?.sort((a: any, b: any) => a.priority_rank - b.priority_rank).map((f: any, i: number) => (
                  <div key={i} className="border rounded-lg p-4 mb-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-bold text-gray-400">#{f.priority_rank}</span>
                        <h4 className="font-medium text-gray-800">{f.name}</h4>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${priorityColor(f.portfolio_type)}`}>{f.portfolio_type}</span>
                      </div>
                      <span className="text-sm font-bold text-purple-600">RICE: {f.rice_score?.toFixed(1)}</span>
                    </div>
                    <div className="grid grid-cols-4 gap-2 text-xs text-gray-500 mb-2">
                      <span>Reach: {f.rice_reach}</span>
                      <span>Impact: {f.rice_impact}</span>
                      <span>Conf: {(f.rice_confidence * 100).toFixed(0)}%</span>
                      <span>Effort: {f.rice_effort}mo</span>
                    </div>
                    <p className="text-sm text-gray-600">{f.rationale}</p>
                  </div>
                ))}
              </div>

              {result.what_to_cut?.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-800 mb-2">🚫 {t['prioritizer.result.what_to_cut']}</h3>
                  <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                    {result.what_to_cut.map((item: string, i: number) => <li key={i}>{item}</li>)}
                  </ul>
                </div>
              )}

              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold text-gray-700 mb-1">{t['prioritizer.result.narrative']}</h3>
                <p className="text-sm text-gray-600">{result.strategic_narrative}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
