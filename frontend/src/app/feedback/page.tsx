'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth';
import { feedbackAPI } from '@/lib/api';
import { useT } from '@/hooks/useT';

interface AnalysisContent {
  summary: string;
  feedback_count_analyzed: number;
  key_themes: Array<{
    theme: string;
    frequency: string;
    sentiment: string;
    description: string;
    example_quotes: string[];
  }>;
  sentiment_overview: {
    positive_percentage: number;
    negative_percentage: number;
    neutral_percentage: number;
    overall_sentiment: string;
  };
  action_items: Array<{
    action: string;
    priority: string;
    impact: string;
    reasoning: string;
    confidence: number;
  }>;
  recommendations: string[];
}

export default function FeedbackPage() {
  const { user, loadUser } = useAuthStore();
  const router = useRouter();
  const t = useT();

  const [productName, setProductName] = useState('');
  const [feedbackData, setFeedbackData] = useState('');
  const [feedbackSource, setFeedbackSource] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AnalysisContent | null>(null);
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
      const response = await feedbackAPI.analyze({
        product_name: productName,
        feedback_data: feedbackData,
        feedback_source: feedbackSource || undefined,
      });
      setResult(response.analysis_content);
    } catch (err: any) {
      const detail = err.response?.data?.detail;
      let errorMsg: string = t['feedback.form.error_default'];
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
        <h1 className="text-3xl font-bold text-gray-900">📊 {t['feedback.title']}</h1>
        <p className="text-gray-600 mt-2">{t['feedback.subtitle']}</p>
        <p className="text-sm text-gray-500 mt-1">
          {t['feedback.usage']
            .replace('{used}', String(user.analysis_count))
            .replace('{limit}', user.is_premium ? t['feedback.usage_unlimited'] : '5')}
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Input Form */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t['feedback.form.product_name']}
              </label>
              <input
                type="text"
                required
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder={t['feedback.form.product_name_placeholder']}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t['feedback.form.source']}
              </label>
              <select
                value={feedbackSource}
                onChange={(e) => setFeedbackSource(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="">{t['feedback.form.source_placeholder']}</option>
                <option value={t['feedback.form.source_interview']}>{t['feedback.form.source_interview']}</option>
                <option value={t['feedback.form.source_survey']}>{t['feedback.form.source_survey']}</option>
                <option value={t['feedback.form.source_appstore']}>{t['feedback.form.source_appstore']}</option>
                <option value={t['feedback.form.source_social']}>{t['feedback.form.source_social']}</option>
                <option value={t['feedback.form.source_support']}>{t['feedback.form.source_support']}</option>
                <option value={t['feedback.form.source_other']}>{t['feedback.form.source_other']}</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t['feedback.form.data']}
              </label>
              <textarea
                required
                rows={10}
                value={feedbackData}
                onChange={(e) => setFeedbackData(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent font-mono text-sm"
                placeholder={t['feedback.form.data_placeholder']}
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
                  {t['feedback.form.loading']}
                </>
              ) : (
                t['feedback.form.submit']
              )}
            </button>
          </form>
        </div>

        {/* Result */}
        <div className="bg-white rounded-xl shadow-lg p-6 overflow-auto max-h-[800px]">
          {!result && !isLoading && (
            <div className="text-center text-gray-500 py-20">
              <div className="text-6xl mb-4">📊</div>
              <p>{t['feedback.result.empty']}</p>
            </div>
          )}

          {isLoading && (
            <div className="text-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
              <p className="text-gray-600">{t['feedback.result.generating']}</p>
              <p className="text-sm text-gray-400 mt-2">{t['feedback.result.generating_time']}</p>
            </div>
          )}

          {result && (
            <div className="space-y-6">
              {/* Summary */}
              <div className="bg-purple-50 p-4 rounded-lg">
                <h3 className="font-semibold text-purple-800 mb-2">📝 {t['feedback.result.summary']}</h3>
                <p className="text-sm text-purple-700">{result.summary}</p>
                <p className="text-xs text-purple-500 mt-2">
                  {t['feedback.result.analyzed_count'].replace('{n}', String(result.feedback_count_analyzed))}
                </p>
              </div>

              {/* Sentiment */}
              <div>
                <h3 className="font-semibold text-gray-800 mb-3">😊 {t['feedback.result.sentiment']}</h3>
                <div className="flex gap-4">
                  <div className="flex-1 bg-green-50 p-3 rounded-lg text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {result.sentiment_overview.positive_percentage}%
                    </div>
                    <div className="text-xs text-green-600">{t['feedback.result.positive']}</div>
                  </div>
                  <div className="flex-1 bg-gray-50 p-3 rounded-lg text-center">
                    <div className="text-2xl font-bold text-gray-600">
                      {result.sentiment_overview.neutral_percentage}%
                    </div>
                    <div className="text-xs text-gray-600">{t['feedback.result.neutral']}</div>
                  </div>
                  <div className="flex-1 bg-red-50 p-3 rounded-lg text-center">
                    <div className="text-2xl font-bold text-red-600">
                      {result.sentiment_overview.negative_percentage}%
                    </div>
                    <div className="text-xs text-red-600">{t['feedback.result.negative']}</div>
                  </div>
                </div>
              </div>

              {/* Themes */}
              <div>
                <h3 className="font-semibold text-gray-800 mb-3">🏷️ {t['feedback.result.themes']}</h3>
                {result.key_themes?.map((theme, i) => (
                  <div key={i} className="border-l-4 border-purple-500 pl-4 mb-4">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium text-gray-800">{theme.theme}</h4>
                      <span className={`text-xs px-2 py-0.5 rounded ${
                        theme.sentiment === 'positive'
                          ? 'bg-green-100 text-green-600'
                          : theme.sentiment === 'negative'
                          ? 'bg-red-100 text-red-600'
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {theme.sentiment}
                      </span>
                      <span className="text-xs text-gray-400">{theme.frequency}</span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{theme.description}</p>
                    {theme.example_quotes?.length > 0 && (
                      <div className="mt-2 space-y-1">
                        {theme.example_quotes.slice(0, 2).map((quote, j) => (
                          <p key={j} className="text-xs text-gray-500 italic">
                            &quot;{quote}&quot;
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Action Items */}
              <div>
                <h3 className="font-semibold text-gray-800 mb-3">✅ {t['feedback.result.actions']}</h3>
                {result.action_items?.map((item, i) => (
                  <div key={i} className="bg-gray-50 p-4 rounded-lg mb-3">
                    <div className="flex items-start justify-between">
                      <h4 className="font-medium text-gray-800 flex-1">{item.action}</h4>
                      <span className={`text-xs px-2 py-0.5 rounded ml-2 ${
                        item.priority === 'high'
                          ? 'bg-red-100 text-red-600'
                          : item.priority === 'medium'
                          ? 'bg-yellow-100 text-yellow-600'
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {item.priority}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{item.reasoning}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-xs text-gray-400">{t['feedback.result.impact']}: {item.impact}</span>
                      <span className="text-xs text-gray-400">
                        {t['feedback.result.confidence']}: {Math.round(item.confidence * 100)}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Recommendations */}
              <div>
                <h3 className="font-semibold text-gray-800 mb-2">💡 {t['feedback.result.recommendations']}</h3>
                <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                  {result.recommendations?.map((rec, i) => (
                    <li key={i}>{rec}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
