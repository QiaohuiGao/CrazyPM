'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth';
import { gtmAPI } from '@/lib/api';
import { useT } from '@/hooks/useT';

export default function GTMPage() {
  const { user, loadUser } = useAuthStore();
  const router = useRouter();
  const t = useT();

  const [productName, setProductName] = useState('');
  const [description, setDescription] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [launchPhase, setLaunchPhase] = useState('initial launch');
  const [constraints, setConstraints] = useState('');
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
      const response = await gtmAPI.generate({
        product_name: productName,
        product_description: description,
        target_audience: targetAudience,
        launch_phase: launchPhase,
        constraints: constraints || undefined,
      });
      setResult(response.content);
    } catch (err: any) {
      setError(err.response?.data?.detail || t['gtm.form.error_default']);
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) return <div className="min-h-[calc(100vh-64px)] flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div></div>;

  const tierColor = (tier: number) => ['', 'bg-red-100 text-red-700', 'bg-yellow-100 text-yellow-700', 'bg-gray-100 text-gray-600'][tier] || 'bg-gray-100 text-gray-600';

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">🚀 {t['gtm.title']}</h1>
        <p className="text-gray-600 mt-2">{t['gtm.subtitle']}</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t['gtm.form.product_name']}</label>
              <input type="text" required value={productName} onChange={e => setProductName(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder={t['gtm.form.product_name_placeholder']} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t['gtm.form.description']}</label>
              <textarea required rows={3} value={description} onChange={e => setDescription(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder={t['gtm.form.description_placeholder']} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t['gtm.form.target_audience']}</label>
              <input type="text" required value={targetAudience} onChange={e => setTargetAudience(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder={t['gtm.form.target_audience_placeholder']} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t['gtm.form.launch_phase']}</label>
              <select value={launchPhase} onChange={e => setLaunchPhase(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent">
                <option value="initial launch">{t['gtm.form.phase_initial']}</option>
                <option value="feature launch">{t['gtm.form.phase_feature']}</option>
                <option value="v2 relaunch">{t['gtm.form.phase_relaunch']}</option>
                <option value="new market entry">{t['gtm.form.phase_market']}</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t['gtm.form.constraints']}</label>
              <input type="text" value={constraints} onChange={e => setConstraints(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder={t['gtm.form.constraints_placeholder']} />
            </div>
            {error && <div className="bg-red-50 text-red-500 p-3 rounded-lg text-sm">{error}</div>}
            <button type="submit" disabled={isLoading}
              className="w-full py-3 px-4 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition disabled:opacity-50 flex items-center justify-center">
              {isLoading ? <><div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>{t['gtm.form.loading']}</> : t['gtm.form.submit']}
            </button>
          </form>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 overflow-auto max-h-[800px]">
          {!result && !isLoading && (
            <div className="text-center text-gray-500 py-20">
              <div className="text-6xl mb-4">🚀</div>
              <p>{t['gtm.result.empty']}</p>
            </div>
          )}
          {isLoading && (
            <div className="text-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
              <p className="text-gray-600">{t['gtm.result.generating']}</p>
            </div>
          )}
          {result && (
            <div className="space-y-5">
              <div className="flex items-center gap-3">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${tierColor(result.launch_tier)}`}>Tier {result.launch_tier}</span>
                <span className="text-sm text-gray-500">{result.launch_tier_rationale}</span>
              </div>

              <div className="bg-purple-50 p-4 rounded-lg">
                <h3 className="font-semibold text-purple-800 mb-2">{t['gtm.result.positioning']}</h3>
                <p className="text-purple-700 font-medium text-sm">"{result.positioning?.why_switch_statement}"</p>
                <p className="text-xs text-purple-600 mt-2">{t['gtm.result.differentiator']}: {result.positioning?.key_differentiator}</p>
              </div>

              <div>
                <h3 className="font-semibold text-gray-800 mb-2">{t['gtm.result.messaging']}</h3>
                <p className="font-semibold text-gray-700">{result.messaging?.headline}</p>
                <p className="text-sm text-gray-600 mt-1">{result.messaging?.subheadline}</p>
              </div>

              <div>
                <h3 className="font-semibold text-gray-800 mb-2">{t['gtm.result.channels']}</h3>
                {result.channels?.map((c: any, i: number) => (
                  <div key={i} className="border-l-4 border-purple-400 pl-3 mb-3">
                    <p className="font-medium text-gray-700">{c.channel} <span className="text-xs text-gray-400">({c.timing})</span></p>
                    <ul className="list-disc list-inside text-xs text-gray-500 mt-1">
                      {c.tactics?.map((tactic: string, j: number) => <li key={j}>{tactic}</li>)}
                    </ul>
                  </div>
                ))}
              </div>

              <div>
                <h3 className="font-semibold text-gray-800 mb-2">{t['gtm.result.checklist']}</h3>
                {result.pre_launch_checklist?.map((item: any, i: number) => (
                  <div key={i} className="flex items-start gap-2 text-sm mb-2">
                    <span className="text-gray-400 mt-0.5">☐</span>
                    <div>
                      <span className="font-medium text-gray-700">[{item.category}]</span> {item.item}
                      <span className="text-xs text-gray-400 ml-1">— {item.due}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-green-50 p-4 rounded-lg">
                <h3 className="font-semibold text-green-800 mb-2">{t['gtm.result.success_metrics']}</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs font-medium text-green-700 mb-1">Day 7</p>
                    <ul className="list-disc list-inside text-xs text-green-600">
                      {result.success_metrics?.day_7?.map((m: string, i: number) => <li key={i}>{m}</li>)}
                    </ul>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-green-700 mb-1">Day 30</p>
                    <ul className="list-disc list-inside text-xs text-green-600">
                      {result.success_metrics?.day_30?.map((m: string, i: number) => <li key={i}>{m}</li>)}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
