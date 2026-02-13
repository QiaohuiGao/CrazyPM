'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth';
import { researchAPI } from '@/lib/api';
import { useT } from '@/hooks/useT';

interface ResearchContent {
  product_name: string;
  research_objective: string;
  target_participants: {
    description: string;
    screening_criteria: string[];
    sample_size_recommendation: string;
  };
  interview_guide: {
    introduction_script: string;
    warm_up_questions: Array<{
      question: string;
      purpose: string;
      follow_ups: string[];
    }>;
    core_questions: Array<{
      question: string;
      purpose: string;
      dimension: string;
      follow_ups: string[];
    }>;
    jtbd_questions: Array<{
      question: string;
      purpose: string;
      follow_ups: string[];
    }>;
    closing_questions: Array<{
      question: string;
      purpose: string;
    }>;
    interview_tips: string[];
  };
  survey_template: {
    title: string;
    introduction: string;
    screening_questions: Array<{
      question: string;
      type: string;
      options?: string[];
      required: boolean;
    }>;
    main_questions: Array<{
      question: string;
      type: string;
      options?: string[];
      purpose: string;
    }>;
    demographic_questions: Array<{
      question: string;
      type: string;
      options?: string[];
    }>;
  };
  jtbd_framework: {
    main_job: string;
    related_jobs: string[];
    struggling_moments: Array<{
      situation: string;
      trigger: string;
      current_solution: string;
      frustration: string;
    }>;
    hiring_criteria: {
      functional: string[];
      emotional: string[];
      social: string[];
    };
    competing_solutions: Array<{
      solution: string;
      strengths: string;
      weaknesses: string;
    }>;
  };
  analysis_framework: {
    key_themes_to_watch: string[];
    success_indicators: string[];
    red_flags: string[];
  };
}

export default function ResearchPage() {
  const { user, loadUser } = useAuthStore();
  const router = useRouter();
  const t = useT();

  const [productName, setProductName] = useState('');
  const [productIdea, setProductIdea] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [researchFocus, setResearchFocus] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<ResearchContent | null>(null);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'interview' | 'survey' | 'jtbd'>('interview');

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
      const response = await researchAPI.generate({
        product_name: productName,
        product_idea: productIdea,
        target_audience: targetAudience || undefined,
        research_focus: researchFocus || undefined,
      });
      setResult(response.research_content);
    } catch (err: any) {
      const detail = err.response?.data?.detail;
      let errorMsg: string = t['research.form.error_default'];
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
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">🔬 {t['research.title']}</h1>
        <p className="text-gray-600 mt-2">{t['research.subtitle']}</p>
        <p className="text-sm text-gray-500 mt-1">
          {t['research.usage']
            .replace('{used}', String(user.research_count))
            .replace('{limit}', user.is_premium ? t['research.usage_unlimited'] : '3')}
        </p>
      </div>

      <div className="grid lg:grid-cols-5 gap-8">
        {/* Input Form */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-lg p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t['research.form.product_name']}
              </label>
              <input
                type="text"
                required
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder={t['research.form.product_name_placeholder']}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t['research.form.product_idea']}
              </label>
              <textarea
                required
                rows={4}
                value={productIdea}
                onChange={(e) => setProductIdea(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder={t['research.form.product_idea_placeholder']}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t['research.form.target_audience']}
              </label>
              <input
                type="text"
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder={t['research.form.target_audience_placeholder']}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t['research.form.focus']}
              </label>
              <select
                value={researchFocus}
                onChange={(e) => setResearchFocus(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="">{t['research.form.focus_placeholder']}</option>
                <option value={t['research.form.focus_problem']}>{t['research.form.focus_problem']}</option>
                <option value={t['research.form.focus_solution']}>{t['research.form.focus_solution']}</option>
                <option value={t['research.form.focus_pain']}>{t['research.form.focus_pain']}</option>
                <option value={t['research.form.focus_competitor']}>{t['research.form.focus_competitor']}</option>
                <option value={t['research.form.focus_purchase']}>{t['research.form.focus_purchase']}</option>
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
                  {t['research.form.loading']}
                </>
              ) : (
                t['research.form.submit']
              )}
            </button>
          </form>
        </div>

        {/* Result */}
        <div className="lg:col-span-3 bg-white rounded-xl shadow-lg p-6 overflow-auto max-h-[900px]">
          {!result && !isLoading && (
            <div className="text-center text-gray-500 py-20">
              <div className="text-6xl mb-4">🔬</div>
              <p>{t['research.result.empty']}</p>
            </div>
          )}

          {isLoading && (
            <div className="text-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
              <p className="text-gray-600">{t['research.result.generating']}</p>
              <p className="text-sm text-gray-400 mt-2">{t['research.result.generating_time']}</p>
            </div>
          )}

          {result && (
            <div className="space-y-6">
              {/* Header */}
              <div className="bg-purple-50 p-4 rounded-lg">
                <h2 className="text-xl font-bold text-purple-800">{result.product_name}</h2>
                <p className="text-sm text-purple-700 mt-1">{result.research_objective}</p>
              </div>

              {/* Target Participants */}
              <div>
                <h3 className="font-semibold text-gray-800 mb-2">👥 {t['research.result.participants']}</h3>
                <p className="text-sm text-gray-600">{result.target_participants?.description}</p>
                <div className="mt-2">
                  <p className="text-xs font-medium text-gray-500">{t['research.result.screening']}</p>
                  <ul className="list-disc list-inside text-sm text-gray-600 mt-1">
                    {result.target_participants?.screening_criteria?.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  {t['research.result.sample_size']} {result.target_participants?.sample_size_recommendation}
                </p>
              </div>

              {/* Tabs */}
              <div className="border-b border-gray-200">
                <nav className="flex gap-4">
                  <button
                    onClick={() => setActiveTab('interview')}
                    className={`pb-2 px-1 text-sm font-medium border-b-2 ${
                      activeTab === 'interview'
                        ? 'border-purple-600 text-purple-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    {t['research.tab.interview']}
                  </button>
                  <button
                    onClick={() => setActiveTab('survey')}
                    className={`pb-2 px-1 text-sm font-medium border-b-2 ${
                      activeTab === 'survey'
                        ? 'border-purple-600 text-purple-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    {t['research.tab.survey']}
                  </button>
                  <button
                    onClick={() => setActiveTab('jtbd')}
                    className={`pb-2 px-1 text-sm font-medium border-b-2 ${
                      activeTab === 'jtbd'
                        ? 'border-purple-600 text-purple-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    {t['research.tab.jtbd']}
                  </button>
                </nav>
              </div>

              {/* Interview Guide Tab */}
              {activeTab === 'interview' && result.interview_guide && (
                <div className="space-y-4">
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <h4 className="font-medium text-blue-800 text-sm">{t['research.interview.intro']}</h4>
                    <p className="text-sm text-blue-700 mt-1">{result.interview_guide.introduction_script}</p>
                  </div>

                  <div>
                    <h4 className="font-medium text-gray-800 mb-2">{t['research.interview.warmup']}</h4>
                    {result.interview_guide.warm_up_questions?.map((q, i) => (
                      <div key={i} className="border-l-4 border-green-400 pl-4 mb-3">
                        <p className="font-medium text-gray-800">{q.question}</p>
                        <p className="text-xs text-gray-500 mt-1">{t['research.interview.purpose']} {q.purpose}</p>
                        {q.follow_ups?.length > 0 && (
                          <div className="mt-2">
                            <p className="text-xs text-gray-500">{t['research.interview.followups']}</p>
                            <ul className="list-disc list-inside text-sm text-gray-600">
                              {q.follow_ups.map((f, j) => <li key={j}>{f}</li>)}
                            </ul>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  <div>
                    <h4 className="font-medium text-gray-800 mb-2">{t['research.interview.core']}</h4>
                    {result.interview_guide.core_questions?.map((q, i) => (
                      <div key={i} className="border-l-4 border-purple-400 pl-4 mb-3">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-gray-800">{q.question}</p>
                          <span className={`text-xs px-2 py-0.5 rounded ${
                            q.dimension === 'functional' ? 'bg-blue-100 text-blue-600' :
                            q.dimension === 'emotional' ? 'bg-pink-100 text-pink-600' :
                            'bg-green-100 text-green-600'
                          }`}>{q.dimension}</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">{t['research.interview.purpose']} {q.purpose}</p>
                        {q.follow_ups?.length > 0 && (
                          <div className="mt-2">
                            <p className="text-xs text-gray-500">{t['research.interview.followups']}</p>
                            <ul className="list-disc list-inside text-sm text-gray-600">
                              {q.follow_ups.map((f, j) => <li key={j}>{f}</li>)}
                            </ul>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  <div>
                    <h4 className="font-medium text-gray-800 mb-2">{t['research.interview.jtbd']}</h4>
                    {result.interview_guide.jtbd_questions?.map((q, i) => (
                      <div key={i} className="border-l-4 border-orange-400 pl-4 mb-3">
                        <p className="font-medium text-gray-800">{q.question}</p>
                        <p className="text-xs text-gray-500 mt-1">{t['research.interview.purpose']} {q.purpose}</p>
                      </div>
                    ))}
                  </div>

                  <div className="bg-yellow-50 p-3 rounded-lg">
                    <h4 className="font-medium text-yellow-800 text-sm mb-2">{t['research.interview.tips']}</h4>
                    <ul className="list-disc list-inside text-sm text-yellow-700">
                      {result.interview_guide.interview_tips?.map((tip, i) => (
                        <li key={i}>{tip}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {/* Survey Tab */}
              {activeTab === 'survey' && result.survey_template && (
                <div className="space-y-4">
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <h4 className="font-bold text-blue-800">{result.survey_template.title}</h4>
                    <p className="text-sm text-blue-700 mt-1">{result.survey_template.introduction}</p>
                  </div>

                  <div>
                    <h4 className="font-medium text-gray-800 mb-2">{t['research.survey.screening']}</h4>
                    {result.survey_template.screening_questions?.map((q, i) => (
                      <div key={i} className="bg-gray-50 p-3 rounded-lg mb-2">
                        <p className="font-medium text-gray-800">{q.question}</p>
                        <span className="text-xs text-gray-500">{t['research.survey.type']} {q.type}</span>
                        {q.options && (
                          <ul className="mt-2 space-y-1">
                            {q.options.map((opt, j) => (
                              <li key={j} className="text-sm text-gray-600 flex items-center gap-2">
                                <span className="w-4 h-4 border border-gray-300 rounded"></span>
                                {opt}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>

                  <div>
                    <h4 className="font-medium text-gray-800 mb-2">{t['research.survey.main']}</h4>
                    {result.survey_template.main_questions?.map((q, i) => (
                      <div key={i} className="bg-gray-50 p-3 rounded-lg mb-2">
                        <p className="font-medium text-gray-800">{q.question}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs text-gray-500">{t['research.survey.type']} {q.type}</span>
                          <span className="text-xs text-purple-600">{t['research.survey.purpose']} {q.purpose}</span>
                        </div>
                        {q.options && (
                          <ul className="mt-2 space-y-1">
                            {q.options.map((opt, j) => (
                              <li key={j} className="text-sm text-gray-600 flex items-center gap-2">
                                <span className="w-4 h-4 border border-gray-300 rounded"></span>
                                {opt}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* JTBD Tab */}
              {activeTab === 'jtbd' && result.jtbd_framework && (
                <div className="space-y-4">
                  <div className="bg-orange-50 p-4 rounded-lg">
                    <h4 className="font-medium text-orange-800 mb-2">{t['research.jtbd.main_job']}</h4>
                    <p className="text-sm text-orange-700 italic">&quot;{result.jtbd_framework.main_job}&quot;</p>
                  </div>

                  <div>
                    <h4 className="font-medium text-gray-800 mb-2">{t['research.jtbd.related']}</h4>
                    <ul className="list-disc list-inside text-sm text-gray-600">
                      {result.jtbd_framework.related_jobs?.map((job, i) => (
                        <li key={i}>{job}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-medium text-gray-800 mb-2">{t['research.jtbd.struggling']}</h4>
                    {result.jtbd_framework.struggling_moments?.map((sm, i) => (
                      <div key={i} className="border-l-4 border-red-400 pl-4 mb-3">
                        <p className="font-medium text-gray-800">{sm.situation}</p>
                        <p className="text-sm text-gray-600 mt-1"><strong>{t['research.jtbd.trigger']}</strong> {sm.trigger}</p>
                        <p className="text-sm text-gray-600"><strong>{t['research.jtbd.current_solution']}</strong> {sm.current_solution}</p>
                        <p className="text-sm text-red-600"><strong>{t['research.jtbd.frustration']}</strong> {sm.frustration}</p>
                      </div>
                    ))}
                  </div>

                  <div>
                    <h4 className="font-medium text-gray-800 mb-2">{t['research.jtbd.hiring']}</h4>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="bg-blue-50 p-3 rounded-lg">
                        <h5 className="text-sm font-medium text-blue-800">{t['research.jtbd.functional']}</h5>
                        <ul className="list-disc list-inside text-xs text-blue-700 mt-1">
                          {result.jtbd_framework.hiring_criteria?.functional?.map((c, i) => (
                            <li key={i}>{c}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="bg-pink-50 p-3 rounded-lg">
                        <h5 className="text-sm font-medium text-pink-800">{t['research.jtbd.emotional']}</h5>
                        <ul className="list-disc list-inside text-xs text-pink-700 mt-1">
                          {result.jtbd_framework.hiring_criteria?.emotional?.map((c, i) => (
                            <li key={i}>{c}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="bg-green-50 p-3 rounded-lg">
                        <h5 className="text-sm font-medium text-green-800">{t['research.jtbd.social']}</h5>
                        <ul className="list-disc list-inside text-xs text-green-700 mt-1">
                          {result.jtbd_framework.hiring_criteria?.social?.map((c, i) => (
                            <li key={i}>{c}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium text-gray-800 mb-2">{t['research.jtbd.competing']}</h4>
                    {result.jtbd_framework.competing_solutions?.map((cs, i) => (
                      <div key={i} className="bg-gray-50 p-3 rounded-lg mb-2">
                        <p className="font-medium text-gray-800">{cs.solution}</p>
                        <p className="text-sm text-green-600">{t['research.jtbd.strengths']} {cs.strengths}</p>
                        <p className="text-sm text-red-600">{t['research.jtbd.weaknesses']} {cs.weaknesses}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Analysis Framework */}
              {result.analysis_framework && (
                <div className="bg-gray-50 p-4 rounded-lg mt-4">
                  <h4 className="font-medium text-gray-800 mb-3">{t['research.analysis.title']}</h4>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <p className="text-xs font-medium text-gray-500">{t['research.analysis.themes']}</p>
                      <ul className="list-disc list-inside text-sm text-gray-600 mt-1">
                        {result.analysis_framework.key_themes_to_watch?.map((th, i) => (
                          <li key={i}>{th}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-green-600">{t['research.analysis.success']}</p>
                      <ul className="list-disc list-inside text-sm text-gray-600 mt-1">
                        {result.analysis_framework.success_indicators?.map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-red-600">{t['research.analysis.red_flags']}</p>
                      <ul className="list-disc list-inside text-sm text-gray-600 mt-1">
                        {result.analysis_framework.red_flags?.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
