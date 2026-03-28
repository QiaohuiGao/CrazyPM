'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth';
import { analysisAPI } from '@/lib/api';
import { useT } from '@/hooks/useT';

export default function AnalysisPage() {
  const { user, loadUser } = useAuthStore();
  const router = useRouter();
  const t = useT();

  const [productName, setProductName] = useState('');
  const [productIdea, setProductIdea] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [problem, setProblem] = useState('');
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
      const response = await analysisAPI.generate({
        product_name: productName,
        product_idea: productIdea,
        target_audience: targetAudience || undefined,
        problem: problem || undefined,
      });
      setResult(response.content);
    } catch (err: any) {
      setError(err.response?.data?.detail || t['analysis.form.error_default']);
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) return <div className="min-h-[calc(100vh-64px)] flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div></div>;

  const verdictColor = (v: string) => ({ GO: 'bg-green-100 text-green-700 border-green-300', NO_GO: 'bg-red-100 text-red-700 border-red-300', CONDITIONAL_GO: 'bg-yellow-100 text-yellow-700 border-yellow-300' }[v] || 'bg-gray-100 text-gray-700');
  const scoreColor = (s: number) => s >= 70 ? 'text-green-600' : s >= 50 ? 'text-yellow-600' : 'text-red-600';

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">🔬 {t['analysis.title']}</h1>
        <p className="text-gray-600 mt-2">{t['analysis.subtitle']}</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t['analysis.form.product_name']}</label>
              <input type="text" required value={productName} onChange={e => setProductName(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder={t['analysis.form.product_name_placeholder']} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t['analysis.form.product_idea']}</label>
              <textarea required rows={4} value={productIdea} onChange={e => setProductIdea(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder={t['analysis.form.product_idea_placeholder']} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t['analysis.form.target_audience']}</label>
              <input type="text" value={targetAudience} onChange={e => setTargetAudience(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder={t['analysis.form.target_audience_placeholder']} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t['analysis.form.problem']}</label>
              <textarea rows={2} value={problem} onChange={e => setProblem(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder={t['analysis.form.problem_placeholder']} />
            </div>
            {error && <div className="bg-red-50 text-red-500 p-3 rounded-lg text-sm">{error}</div>}
            <button type="submit" disabled={isLoading}
              className="w-full py-3 px-4 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition disabled:opacity-50 flex items-center justify-center">
              {isLoading ? <><div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>{t['analysis.form.loading']}</> : t['analysis.form.submit']}
            </button>
          </form>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 overflow-auto max-h-[800px]">
          {!result && !isLoading && (
            <div className="text-center text-gray-500 py-20">
              <div className="text-6xl mb-4">🔬</div>
              <p>{t['analysis.result.empty']}</p>
              <p className="text-xs text-gray-400 mt-2">{t['analysis.result.empty_desc']}</p>
            </div>
          )}
          {isLoading && (
            <div className="text-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
              <p className="text-gray-600">{t['analysis.result.generating']}</p>
              <p className="text-sm text-gray-400 mt-2">{t['analysis.result.generating_time']}</p>
            </div>
          )}
          {result && (
            <div className="space-y-5">
              <div className="flex items-center gap-4">
                <span className={`text-4xl font-bold ${scoreColor(result.overall_score)}`}>{result.overall_score}</span>
                <div>
                  <span className={`px-3 py-1 rounded-full border text-sm font-bold ${verdictColor(result.verdict)}`}>{result.verdict?.replace('_', ' ')}</span>
                  <p className="text-xs text-gray-500 mt-1">Confidence: {result.verdict_confidence}</p>
                </div>
              </div>

              <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">{result.executive_summary}</p>

              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: t['analysis.result.problem'], data: result.problem_validation, score: result.problem_validation?.problem_score },
                  { label: t['analysis.result.market'], data: result.market_opportunity, score: result.market_opportunity?.market_score },
                  { label: t['analysis.result.pmf'], data: result.pmf_assessment, score: result.pmf_assessment?.pmf_score },
                  { label: t['analysis.result.competitive'], data: result.competitive_landscape, score: result.competitive_landscape?.competitive_score },
                ].map((item, i) => (
                  <div key={i} className="border rounded-lg p-3">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs font-medium text-gray-600">{item.label}</span>
                      <span className={`text-sm font-bold ${scoreColor((item.score || 0) * 10)}`}>{item.score}/10</span>
                    </div>
                    <div className="h-1.5 bg-gray-200 rounded-full">
                      <div className="h-1.5 bg-purple-500 rounded-full" style={{ width: `${(item.score || 0) * 10}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <h3 className="font-semibold text-gray-800 mb-2">🎯 MVP</h3>
                <div className="bg-blue-50 p-3 rounded-lg text-sm">
                  <p className="font-medium text-blue-800">{result.mvp_definition?.scooter_description}</p>
                  <p className="text-blue-600 text-xs mt-1">{result.mvp_definition?.appetite}</p>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-gray-800 mb-2">⭐ {t['analysis.result.north_star']}</h3>
                <p className="font-medium text-gray-700">{result.north_star_okrs?.north_star_metric}</p>
                <p className="text-xs text-gray-500 mt-1">{result.north_star_okrs?.north_star_rationale}</p>
              </div>

              <div>
                <h3 className="font-semibold text-gray-800 mb-2">⚠️ {t['analysis.result.top_risks']}</h3>
                {result.top_risks?.map((r: any, i: number) => (
                  <div key={i} className="border-l-4 border-orange-400 pl-3 mb-2">
                    <p className="text-sm font-medium text-gray-700">{r.risk} <span className={`text-xs ml-1 ${r.severity === 'critical' ? 'text-red-500' : 'text-orange-500'}`}>[{r.severity}]</span></p>
                    <p className="text-xs text-gray-500">{r.mitigation}</p>
                  </div>
                ))}
              </div>

              <div className="bg-purple-50 p-4 rounded-lg">
                <h3 className="font-semibold text-purple-800 mb-2">{t['analysis.result.next_steps']}</h3>
                <ol className="list-decimal list-inside space-y-1">
                  {result.next_steps?.map((step: string, i: number) => (
                    <li key={i} className="text-sm text-purple-700">{step}</li>
                  ))}
                </ol>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
