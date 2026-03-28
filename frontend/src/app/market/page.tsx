'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth';
import { marketAPI } from '@/lib/api';
import { useT } from '@/hooks/useT';

export default function MarketPage() {
  const { user, loadUser } = useAuthStore();
  const router = useRouter();
  const t = useT();

  const [productName, setProductName] = useState('');
  const [productIdea, setProductIdea] = useState('');
  const [targetMarket, setTargetMarket] = useState('');
  const [geography, setGeography] = useState('');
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
      const response = await marketAPI.generate({ product_name: productName, product_idea: productIdea, target_market: targetMarket, geography: geography || undefined });
      setResult(response.content);
    } catch (err: any) {
      setError(err.response?.data?.detail || t['market.form.error_default']);
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) return <div className="min-h-[calc(100vh-64px)] flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div></div>;

  const confidenceColor = (c: string) => ({ high: 'text-green-600', medium: 'text-yellow-600', low: 'text-red-600' }[c] || 'text-gray-600');

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">📊 {t['market.title']}</h1>
        <p className="text-gray-600 mt-2">{t['market.subtitle']}</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t['market.form.product_name']}</label>
              <input type="text" required value={productName} onChange={e => setProductName(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder={t['market.form.product_name_placeholder']} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t['market.form.product_idea']}</label>
              <textarea required rows={3} value={productIdea} onChange={e => setProductIdea(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder={t['market.form.product_idea_placeholder']} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t['market.form.target_market']}</label>
              <textarea required rows={2} value={targetMarket} onChange={e => setTargetMarket(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder={t['market.form.target_market_placeholder']} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t['market.form.geography']}</label>
              <input type="text" value={geography} onChange={e => setGeography(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder={t['market.form.geography_placeholder']} />
            </div>
            {error && <div className="bg-red-50 text-red-500 p-3 rounded-lg text-sm">{error}</div>}
            <button type="submit" disabled={isLoading}
              className="w-full py-3 px-4 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition disabled:opacity-50 flex items-center justify-center">
              {isLoading ? <><div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>{t['market.form.loading']}</> : t['market.form.submit']}
            </button>
          </form>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 overflow-auto max-h-[800px]">
          {!result && !isLoading && (
            <div className="text-center text-gray-500 py-20">
              <div className="text-6xl mb-4">📊</div>
              <p>{t['market.result.empty']}</p>
            </div>
          )}
          {isLoading && (
            <div className="text-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
              <p className="text-gray-600">{t['market.result.generating']}</p>
            </div>
          )}
          {result && (
            <div className="space-y-5">
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: 'TAM', value: result.tam?.value, sub: 'Total Addressable', color: 'bg-blue-50 border-blue-200' },
                  { label: 'SAM', value: result.sam?.value, sub: 'Serviceable', color: 'bg-purple-50 border-purple-200' },
                  { label: 'SOM', value: result.som?.value, sub: '3yr Target', color: 'bg-green-50 border-green-200' },
                ].map((item, i) => (
                  <div key={i} className={`border rounded-lg p-3 text-center ${item.color}`}>
                    <p className="text-xs text-gray-500">{item.sub}</p>
                    <p className="text-lg font-bold text-gray-800">{item.label}</p>
                    <p className="text-sm font-semibold text-gray-700">{item.value}</p>
                  </div>
                ))}
              </div>

              <div>
                <h3 className="font-semibold text-gray-800 mb-2">{t['market.result.methodology']}</h3>
                <div className="space-y-3 text-sm">
                  <div className="border-l-4 border-blue-400 pl-3">
                    <p className="font-medium text-blue-700">TAM</p>
                    <p className="text-gray-600">{result.tam?.methodology}</p>
                  </div>
                  <div className="border-l-4 border-purple-400 pl-3">
                    <p className="font-medium text-purple-700">SAM</p>
                    <p className="text-gray-600">{result.sam?.scoping_rationale}</p>
                  </div>
                  <div className="border-l-4 border-green-400 pl-3">
                    <p className="font-medium text-green-700">SOM</p>
                    <p className="text-gray-600">{result.som?.methodology}</p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-gray-800 mb-2">{t['market.result.assumptions']}</h3>
                <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                  {result.tam?.assumptions?.map((a: string, i: number) => <li key={i}>{a}</li>)}
                </ul>
              </div>

              {result.comparable_companies?.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-800 mb-2">{t['market.result.comparables']}</h3>
                  <div className="space-y-2">
                    {result.comparable_companies.map((c: any, i: number) => (
                      <div key={i} className="bg-gray-50 p-3 rounded-lg text-sm">
                        <span className="font-medium">{c.company}</span> — {c.revenue_reference}
                        <p className="text-xs text-gray-500 mt-0.5">{c.relevance}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="font-semibold text-gray-700">{t['market.result.confidence']}</h3>
                  <span className={`font-medium capitalize ${confidenceColor(result.confidence_level)}`}>{result.confidence_level}</span>
                </div>
                <p className="text-sm text-gray-600">{result.strategic_implications}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
