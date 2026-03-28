'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth';
import { abtestAPI } from '@/lib/api';
import { useT } from '@/hooks/useT';

export default function ABTestPage() {
  const { user, loadUser } = useAuthStore();
  const router = useRouter();
  const t = useT();

  const [productName, setProductName] = useState('');
  const [hypothesis, setHypothesis] = useState('');
  const [metric, setMetric] = useState('');
  const [context, setContext] = useState('');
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
      const response = await abtestAPI.generate({ product_name: productName, hypothesis, metric_to_move: metric, context: context || undefined });
      setResult(response.content);
    } catch (err: any) {
      setError(err.response?.data?.detail || t['abtest.form.error_default']);
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) return <div className="min-h-[calc(100vh-64px)] flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div></div>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">🧪 {t['abtest.title']}</h1>
        <p className="text-gray-600 mt-2">{t['abtest.subtitle']}</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t['abtest.form.product_name']}</label>
              <input type="text" required value={productName} onChange={e => setProductName(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder={t['abtest.form.product_name_placeholder']} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t['abtest.form.hypothesis']}</label>
              <textarea required rows={3} value={hypothesis} onChange={e => setHypothesis(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder={t['abtest.form.hypothesis_placeholder']} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t['abtest.form.metric']}</label>
              <input type="text" required value={metric} onChange={e => setMetric(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder={t['abtest.form.metric_placeholder']} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t['abtest.form.context']}</label>
              <textarea rows={2} value={context} onChange={e => setContext(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder={t['abtest.form.context_placeholder']} />
            </div>
            {error && <div className="bg-red-50 text-red-500 p-3 rounded-lg text-sm">{error}</div>}
            <button type="submit" disabled={isLoading}
              className="w-full py-3 px-4 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition disabled:opacity-50 flex items-center justify-center">
              {isLoading ? <><div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>{t['abtest.form.loading']}</> : t['abtest.form.submit']}
            </button>
          </form>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 overflow-auto max-h-[800px]">
          {!result && !isLoading && (
            <div className="text-center text-gray-500 py-20">
              <div className="text-6xl mb-4">🧪</div>
              <p>{t['abtest.result.empty']}</p>
            </div>
          )}
          {isLoading && (
            <div className="text-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
              <p className="text-gray-600">{t['abtest.result.generating']}</p>
            </div>
          )}
          {result && (
            <div className="space-y-5">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="font-semibold text-blue-800 mb-1">💡 {t['abtest.result.hypothesis']}</h3>
                <p className="text-sm text-blue-700">{result.hypothesis}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="border rounded-lg p-3">
                  <h4 className="font-medium text-gray-700 mb-1">Control</h4>
                  <p className="text-sm text-gray-600">{result.control_variant?.description}</p>
                </div>
                {result.test_variants?.map((v: any, i: number) => (
                  <div key={i} className="border-2 border-blue-300 rounded-lg p-3">
                    <h4 className="font-medium text-blue-700 mb-1">{v.name}</h4>
                    <p className="text-sm text-gray-600">{v.description}</p>
                  </div>
                ))}
              </div>

              <div className="border rounded-lg p-4">
                <h3 className="font-semibold text-gray-800 mb-3">{t['abtest.result.test_design']}</h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div><span className="text-gray-500">Primary Metric:</span> <span className="font-medium">{result.primary_metric?.name}</span></div>
                  <div><span className="text-gray-500">Traffic Split:</span> <span className="font-medium">{result.traffic_split}</span></div>
                  <div><span className="text-gray-500">Sample Size:</span> <span className="font-medium">{result.required_sample_size?.toLocaleString()} / variant</span></div>
                  <div><span className="text-gray-500">Duration:</span> <span className="font-medium">{result.estimated_duration_days} days</span></div>
                </div>
                {result.primary_metric?.minimum_detectable_effect && (
                  <p className="text-xs text-gray-500 mt-2">MDE: {result.primary_metric.minimum_detectable_effect}</p>
                )}
              </div>

              <div className="bg-green-50 p-4 rounded-lg">
                <h3 className="font-semibold text-green-800 mb-2">{t['abtest.result.decision_criteria']}</h3>
                <div className="space-y-1 text-sm">
                  <p><span className="text-green-700 font-medium">Ship:</span> {result.decision_criteria?.ship_if}</p>
                  <p><span className="text-yellow-700 font-medium">Iterate:</span> {result.decision_criteria?.iterate_if}</p>
                  <p><span className="text-red-700 font-medium">Kill:</span> {result.decision_criteria?.kill_if}</p>
                </div>
              </div>

              {result.pre_launch_checklist?.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-800 mb-2">{t['abtest.result.checklist']}</h3>
                  <ul className="space-y-1">
                    {result.pre_launch_checklist.map((item: string, i: number) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                        <span className="mt-0.5 text-gray-400">☐</span> {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
