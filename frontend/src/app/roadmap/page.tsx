'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth';
import { roadmapAPI } from '@/lib/api';
import { useT } from '@/hooks/useT';

interface RoadmapContent {
  product_name: string;
  roadmap_vision: string;
  north_star_metric: {
    metric: string;
    current_baseline: string;
    target: string;
  };
  strategic_themes: Array<{
    theme: string;
    description: string;
    business_impact: string;
  }>;
  phases: Array<{
    name: string;
    timeframe: string;
    goal: string;
    theme_type: string;
    initiatives: Array<{
      name: string;
      description: string;
      priority: string;
      appetite: string;
      success_criteria: string[];
      dependencies: string[];
      risks: string[];
    }>;
    key_results: Array<{
      metric: string;
      target: string;
    }>;
    milestone: string;
  }>;
  resource_considerations: {
    team_structure: string;
    skills_needed: string[];
    external_dependencies: string[];
  };
  risks_and_mitigations: Array<{
    risk: string;
    likelihood: string;
    impact: string;
    mitigation: string;
  }>;
  decision_points: Array<{
    timing: string;
    question: string;
    criteria: string;
  }>;
  out_of_scope: string[];
  strategic_narrative: string;
}

export default function RoadmapPage() {
  const { user, loadUser } = useAuthStore();
  const router = useRouter();
  const t = useT();

  const [productName, setProductName] = useState('');
  const [productDescription, setProductDescription] = useState('');
  const [currentState, setCurrentState] = useState('');
  const [goals, setGoals] = useState('');
  const [constraints, setConstraints] = useState('');
  const [timeframe, setTimeframe] = useState('12 weeks');

  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<RoadmapContent | null>(null);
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
      const response = await roadmapAPI.generate({
        product_name: productName,
        product_description: productDescription,
        current_state: currentState || undefined,
        goals: goals || undefined,
        constraints: constraints || undefined,
        timeframe: timeframe,
      });
      setResult(response.roadmap_content);
    } catch (err: any) {
      const detail = err.response?.data?.detail;
      let errorMsg: string = t['roadmap.form.error_default'];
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

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'P0': return 'bg-red-100 text-red-600';
      case 'P1': return 'bg-orange-100 text-orange-600';
      case 'P2': return 'bg-yellow-100 text-yellow-600';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  const getThemeColor = (themeType: string) => {
    switch (themeType) {
      case 'cannonball': return 'border-red-500 bg-red-50';
      case 'lead_bullet': return 'border-blue-500 bg-blue-50';
      case 'maintenance': return 'border-gray-500 bg-gray-50';
      default: return 'border-purple-500 bg-purple-50';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">🗺️ {t['roadmap.title']}</h1>
        <p className="text-gray-600 mt-2">{t['roadmap.subtitle']}</p>
        <p className="text-sm text-gray-500 mt-1">
          {t['roadmap.usage']
            .replace('{used}', String(user.roadmap_count))
            .replace('{limit}', user.is_premium ? t['roadmap.usage_unlimited'] : '3')}
        </p>
      </div>

      <div className="grid lg:grid-cols-5 gap-8">
        {/* Input Form */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-lg p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t['roadmap.form.product_name']}
              </label>
              <input
                type="text"
                required
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder={t['roadmap.form.product_name_placeholder']}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t['roadmap.form.description']}
              </label>
              <textarea
                required
                rows={3}
                value={productDescription}
                onChange={(e) => setProductDescription(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder={t['roadmap.form.description_placeholder']}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t['roadmap.form.current_state']}
              </label>
              <textarea
                rows={2}
                value={currentState}
                onChange={(e) => setCurrentState(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder={t['roadmap.form.current_state_placeholder']}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t['roadmap.form.goals']}
              </label>
              <textarea
                rows={2}
                value={goals}
                onChange={(e) => setGoals(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder={t['roadmap.form.goals_placeholder']}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t['roadmap.form.constraints']}
              </label>
              <input
                type="text"
                value={constraints}
                onChange={(e) => setConstraints(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder={t['roadmap.form.constraints_placeholder']}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t['roadmap.form.timeframe']}
              </label>
              <select
                value={timeframe}
                onChange={(e) => setTimeframe(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="6 weeks">{t['roadmap.form.timeframe_6w']}</option>
                <option value="12 weeks">{t['roadmap.form.timeframe_12w']}</option>
                <option value="6 months">{t['roadmap.form.timeframe_6m']}</option>
                <option value="12 months">{t['roadmap.form.timeframe_12m']}</option>
              </select>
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
                  {t['roadmap.form.loading']}
                </>
              ) : (
                t['roadmap.form.submit']
              )}
            </button>
          </form>
        </div>

        {/* Result */}
        <div className="lg:col-span-3 bg-white rounded-xl shadow-lg p-6 overflow-auto max-h-[900px]">
          {!result && !isLoading && (
            <div className="text-center text-gray-500 py-20">
              <div className="text-6xl mb-4">🗺️</div>
              <p>{t['roadmap.result.empty']}</p>
            </div>
          )}

          {isLoading && (
            <div className="text-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
              <p className="text-gray-600">{t['roadmap.result.generating']}</p>
              <p className="text-sm text-gray-400 mt-2">{t['roadmap.result.generating_time']}</p>
            </div>
          )}

          {result && (
            <div className="space-y-6">
              {/* Header */}
              <div className="bg-gradient-to-r from-purple-500 to-indigo-500 text-white p-4 rounded-lg">
                <h2 className="text-xl font-bold">{result.product_name} {t['roadmap.result.roadmap_suffix']}</h2>
                <p className="text-sm text-white/80 mt-1">{result.roadmap_vision}</p>
              </div>

              {/* North Star Metric */}
              {result.north_star_metric && (
                <div className="bg-yellow-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-yellow-800 mb-2">⭐ {t['roadmap.result.north_star']}</h3>
                  <p className="text-lg font-bold text-yellow-900">{result.north_star_metric.metric}</p>
                  <div className="flex gap-4 mt-2 text-sm">
                    <span className="text-yellow-700">{t['roadmap.result.current']} {result.north_star_metric.current_baseline}</span>
                    <span className="text-yellow-700">{t['roadmap.result.target']} {result.north_star_metric.target}</span>
                  </div>
                </div>
              )}

              {/* Strategic Themes */}
              {result.strategic_themes && result.strategic_themes.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-800 mb-3">🎯 {t['roadmap.result.themes']}</h3>
                  <div className="grid gap-3">
                    {result.strategic_themes.map((theme, i) => (
                      <div key={i} className="bg-gray-50 p-3 rounded-lg">
                        <h4 className="font-medium text-gray-800">{theme.theme}</h4>
                        <p className="text-sm text-gray-600 mt-1">{theme.description}</p>
                        <p className="text-xs text-purple-600 mt-1">{t['roadmap.result.business_impact']} {theme.business_impact}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Phases */}
              {result.phases && result.phases.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-800 mb-3">📅 {t['roadmap.result.phases']}</h3>
                  <div className="space-y-4">
                    {result.phases.map((phase, i) => (
                      <div key={i} className={`border-l-4 rounded-lg p-4 ${getThemeColor(phase.theme_type)}`}>
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-bold text-gray-800">{phase.name}</h4>
                          <div className="flex items-center gap-2">
                            <span className="text-xs bg-white px-2 py-1 rounded">{phase.timeframe}</span>
                            <span className={`text-xs px-2 py-1 rounded ${
                              phase.theme_type === 'cannonball' ? 'bg-red-200 text-red-700' :
                              phase.theme_type === 'lead_bullet' ? 'bg-blue-200 text-blue-700' :
                              'bg-gray-200 text-gray-700'
                            }`}>{phase.theme_type}</span>
                          </div>
                        </div>
                        <p className="text-sm text-gray-700 mb-3">{phase.goal}</p>

                        {/* Initiatives */}
                        <div className="space-y-2 mb-3">
                          {phase.initiatives?.map((init, j) => (
                            <div key={j} className="bg-white p-3 rounded-lg">
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2">
                                    <h5 className="font-medium text-gray-800">{init.name}</h5>
                                    <span className={`text-xs px-2 py-0.5 rounded ${getPriorityColor(init.priority)}`}>
                                      {init.priority}
                                    </span>
                                    <span className="text-xs text-gray-500">{init.appetite}</span>
                                  </div>
                                  <p className="text-sm text-gray-600 mt-1">{init.description}</p>
                                </div>
                              </div>
                              {init.success_criteria && init.success_criteria.length > 0 && (
                                <div className="mt-2">
                                  <p className="text-xs text-gray-500">{t['roadmap.result.success_criteria']}</p>
                                  <ul className="list-disc list-inside text-xs text-gray-600">
                                    {init.success_criteria.map((c, k) => <li key={k}>{c}</li>)}
                                  </ul>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>

                        {/* Key Results */}
                        {phase.key_results && phase.key_results.length > 0 && (
                          <div className="flex flex-wrap gap-2 mb-2">
                            {phase.key_results.map((kr, j) => (
                              <span key={j} className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                                {kr.metric}: {kr.target}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="text-xs text-gray-500 mt-2">
                          <strong>{t['roadmap.result.milestone']}</strong> {phase.milestone}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Risks */}
              {result.risks_and_mitigations && result.risks_and_mitigations.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-800 mb-3">⚠️ {t['roadmap.result.risks']}</h3>
                  <div className="space-y-2">
                    {result.risks_and_mitigations.map((r, i) => (
                      <div key={i} className="bg-red-50 p-3 rounded-lg">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-gray-800">{r.risk}</p>
                          <span className={`text-xs px-2 py-0.5 rounded ${
                            r.likelihood === 'high' ? 'bg-red-200 text-red-700' :
                            r.likelihood === 'medium' ? 'bg-yellow-200 text-yellow-700' :
                            'bg-green-200 text-green-700'
                          }`}>{r.likelihood}</span>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">{t['roadmap.result.mitigation']} {r.mitigation}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Decision Points */}
              {result.decision_points && result.decision_points.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-800 mb-3">🔀 {t['roadmap.result.decisions']}</h3>
                  <div className="space-y-2">
                    {result.decision_points.map((dp, i) => (
                      <div key={i} className="bg-blue-50 p-3 rounded-lg">
                        <div className="flex items-center gap-2">
                          <span className="text-xs bg-blue-200 text-blue-700 px-2 py-0.5 rounded">{dp.timing}</span>
                          <p className="font-medium text-gray-800">{dp.question}</p>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">{t['roadmap.result.decision_criteria']} {dp.criteria}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Strategic Narrative */}
              {result.strategic_narrative && (
                <div className="bg-purple-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-purple-800 mb-2">💡 {t['roadmap.result.narrative']}</h3>
                  <p className="text-sm text-purple-700">{result.strategic_narrative}</p>
                </div>
              )}

              {/* Out of Scope */}
              {result.out_of_scope && result.out_of_scope.length > 0 && (
                <div className="bg-gray-100 p-4 rounded-lg">
                  <h3 className="font-semibold text-gray-700 mb-2">🚫 {t['roadmap.result.out_of_scope']}</h3>
                  <ul className="list-disc list-inside text-sm text-gray-600">
                    {result.out_of_scope.map((item, i) => (
                      <li key={i}>{item}</li>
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
