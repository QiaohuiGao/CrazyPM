'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth';
import { prdAPI } from '@/lib/api';
import { useT } from '@/hooks/useT';

interface PRDContent {
  product_name: string;
  product_vision: string;
  why_now: string;
  product_goals: string[];
  user_personas: Array<{
    name: string;
    description: string;
    struggling_moment: string;
    jobs_to_be_done: string[];
    pain_points: string[];
  }>;
  features: Array<{
    name: string;
    description: string;
    priority: string;
    user_story: string;
    appetite: string;
  }>;
  success_criteria: string[];
  strategic_narrative: string;
}

export default function PRDPage() {
  const { user, loadUser } = useAuthStore();
  const router = useRouter();
  const t = useT();

  const [productName, setProductName] = useState('');
  const [productIdea, setProductIdea] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [problem, setProblem] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<PRDContent | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  useEffect(() => {
    if (!user && typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (!token) {
        router.push('/login');
      }
    }
  }, [user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await prdAPI.generate({
        product_name: productName,
        product_idea: productIdea,
        target_audience: targetAudience || undefined,
        problem: problem || undefined,
      });
      setResult(response.prd_content);
    } catch (err: any) {
      const detail = err.response?.data?.detail;
      let errorMsg: string = t['prd.form.error_default'];
      if (typeof detail === 'string') errorMsg = detail;
      else if (Array.isArray(detail) && detail.length > 0) {
        errorMsg = detail.map((e: any) => e.msg || e.message || '').filter(Boolean).join(', ') || errorMsg;
      }
      setError(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">📝 {t['prd.title']}</h1>
        <p className="text-gray-600 mt-2">{t['prd.subtitle']}</p>
        <p className="text-sm text-gray-500 mt-1">
          {t['prd.usage']
            .replace('{used}', String(user.prd_count))
            .replace('{limit}', user.is_premium ? t['prd.usage_unlimited'] : '3')}
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Input Form */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t['prd.form.product_name']}
              </label>
              <input
                type="text"
                required
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder={t['prd.form.product_name_placeholder']}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t['prd.form.product_idea']}
              </label>
              <textarea
                required
                rows={4}
                value={productIdea}
                onChange={(e) => setProductIdea(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder={t['prd.form.product_idea_placeholder']}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t['prd.form.target_audience']}
              </label>
              <input
                type="text"
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder={t['prd.form.target_audience_placeholder']}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t['prd.form.problem']}
              </label>
              <textarea
                rows={3}
                value={problem}
                onChange={(e) => setProblem(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder={t['prd.form.problem_placeholder']}
              />
            </div>

            {error && (
              <div className="bg-red-50 text-red-500 p-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 px-4 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  {t['prd.form.loading']}
                </>
              ) : (
                t['prd.form.submit']
              )}
            </button>
          </form>
        </div>

        {/* Result */}
        <div className="bg-white rounded-xl shadow-lg p-6 overflow-auto max-h-[800px]">
          {!result && !isLoading && (
            <div className="text-center text-gray-500 py-20">
              <div className="text-6xl mb-4">📄</div>
              <p>{t['prd.result.empty']}</p>
            </div>
          )}

          {isLoading && (
            <div className="text-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
              <p className="text-gray-600">{t['prd.result.generating']}</p>
              <p className="text-sm text-gray-400 mt-2">{t['prd.result.generating_time']}</p>
            </div>
          )}

          {result && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{result.product_name}</h2>
                <p className="text-purple-600 font-medium mt-2">{result.product_vision}</p>
              </div>

              <div>
                <h3 className="font-semibold text-gray-800 mb-2">🎯 {t['prd.result.why_now']}</h3>
                <p className="text-gray-600 text-sm">{result.why_now}</p>
              </div>

              <div>
                <h3 className="font-semibold text-gray-800 mb-2">🎯 {t['prd.result.goals']}</h3>
                <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                  {result.product_goals?.map((goal, i) => (
                    <li key={i}>{goal}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="font-semibold text-gray-800 mb-2">👤 {t['prd.result.personas']}</h3>
                {result.user_personas?.map((persona, i) => (
                  <div key={i} className="bg-gray-50 p-4 rounded-lg mb-3">
                    <h4 className="font-medium text-gray-800">{persona.name}</h4>
                    <p className="text-sm text-gray-600 mt-1">{persona.description}</p>
                    <p className="text-sm text-purple-600 mt-2">
                      <strong>{t['prd.result.struggling_moment']}</strong> {persona.struggling_moment}
                    </p>
                  </div>
                ))}
              </div>

              <div>
                <h3 className="font-semibold text-gray-800 mb-2">✨ {t['prd.result.features']}</h3>
                {result.features?.map((feature, i) => (
                  <div key={i} className="border-l-4 border-purple-500 pl-4 mb-3">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium text-gray-800">{feature.name}</h4>
                      <span className={`text-xs px-2 py-0.5 rounded ${
                        feature.priority === 'must-have'
                          ? 'bg-red-100 text-red-600'
                          : feature.priority === 'should-have'
                          ? 'bg-yellow-100 text-yellow-600'
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {feature.priority}
                      </span>
                      <span className="text-xs text-gray-400">{feature.appetite}</span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{feature.description}</p>
                    <p className="text-xs text-gray-500 mt-1 italic">{feature.user_story}</p>
                  </div>
                ))}
              </div>

              <div>
                <h3 className="font-semibold text-gray-800 mb-2">📊 {t['prd.result.success_criteria']}</h3>
                <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                  {result.success_criteria?.map((criteria, i) => (
                    <li key={i}>{criteria}</li>
                  ))}
                </ul>
              </div>

              <div className="bg-purple-50 p-4 rounded-lg">
                <h3 className="font-semibold text-purple-800 mb-2">💡 {t['prd.result.strategic_narrative']}</h3>
                <p className="text-sm text-purple-700">{result.strategic_narrative}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
