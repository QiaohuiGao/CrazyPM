'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth';
import { sprintAPI } from '@/lib/api';
import { useT } from '@/hooks/useT';

export default function SprintPage() {
  const { user, loadUser } = useAuthStore();
  const router = useRouter();
  const t = useT();

  const [productName, setProductName] = useState('');
  const [featuresToBuild, setFeaturesToBuild] = useState('');
  const [teamSize, setTeamSize] = useState('');
  const [sprintDuration, setSprintDuration] = useState('2 weeks');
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
      const response = await sprintAPI.generate({
        product_name: productName,
        features_to_build: featuresToBuild,
        team_size: teamSize ? parseInt(teamSize) : undefined,
        sprint_duration: sprintDuration,
        context: context || undefined,
      });
      setResult(response.content);
    } catch (err: any) {
      setError(err.response?.data?.detail || t['sprint.form.error_default']);
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) return <div className="min-h-[calc(100vh-64px)] flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div></div>;

  const typeColor = (type: string) => {
    if (type === 'feature') return 'bg-blue-100 text-blue-700';
    if (type === 'bug') return 'bg-red-100 text-red-700';
    if (type === 'chore') return 'bg-gray-100 text-gray-600';
    return 'bg-yellow-100 text-yellow-700';
  };

  const priorityColor = (p: string) => {
    if (p === 'P0') return 'bg-red-500 text-white';
    if (p === 'P1') return 'bg-orange-400 text-white';
    return 'bg-gray-200 text-gray-700';
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">🏃 {t['sprint.title']}</h1>
        <p className="text-gray-600 mt-2">{t['sprint.subtitle']}</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t['sprint.form.product_name']}</label>
              <input type="text" required value={productName} onChange={e => setProductName(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder={t['sprint.form.product_name_placeholder']} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t['sprint.form.features']}</label>
              <textarea required rows={5} value={featuresToBuild} onChange={e => setFeaturesToBuild(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder={t['sprint.form.features_placeholder']} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">{t['sprint.form.team_size']}</label>
                <input type="number" min="1" max="20" value={teamSize} onChange={e => setTeamSize(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="e.g. 3" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">{t['sprint.form.duration']}</label>
                <select value={sprintDuration} onChange={e => setSprintDuration(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent">
                  <option value="1 week">1 week</option>
                  <option value="2 weeks">2 weeks</option>
                  <option value="3 weeks">3 weeks</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t['sprint.form.context']}</label>
              <textarea rows={2} value={context} onChange={e => setContext(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder={t['sprint.form.context_placeholder']} />
            </div>
            {error && <div className="bg-red-50 text-red-500 p-3 rounded-lg text-sm">{error}</div>}
            <button type="submit" disabled={isLoading}
              className="w-full py-3 px-4 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition disabled:opacity-50 flex items-center justify-center">
              {isLoading ? <><div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>{t['sprint.form.loading']}</> : t['sprint.form.submit']}
            </button>
          </form>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 overflow-auto max-h-[800px]">
          {!result && !isLoading && (
            <div className="text-center text-gray-500 py-20">
              <div className="text-6xl mb-4">🏃</div>
              <p>{t['sprint.result.empty']}</p>
            </div>
          )}
          {isLoading && (
            <div className="text-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
              <p className="text-gray-600">{t['sprint.result.generating']}</p>
            </div>
          )}
          {result && (
            <div className="space-y-6">
              <div className="bg-purple-50 p-4 rounded-lg">
                <h3 className="font-semibold text-purple-800 mb-1">🎯 {t['sprint.result.goal']}</h3>
                <p className="text-purple-700 font-medium">{result.sprint_goal}</p>
                <p className="text-xs text-purple-500 mt-1">{result.sprint_duration_days} days · {result.team_capacity_hours}h capacity</p>
              </div>

              <div>
                <h3 className="font-semibold text-gray-800 mb-3">🎫 {t['sprint.result.tickets']} ({result.tickets?.length})</h3>
                {result.tickets?.map((ticket: any, i: number) => (
                  <div key={i} className="border rounded-lg p-4 mb-3">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <span className="text-xs text-gray-400 font-mono">{ticket.id}</span>
                      <span className={`text-xs px-2 py-0.5 rounded ${typeColor(ticket.type)}`}>{ticket.type}</span>
                      <span className={`text-xs px-2 py-0.5 rounded ${priorityColor(ticket.priority)}`}>{ticket.priority}</span>
                      <span className="font-medium text-gray-800 flex-1">{ticket.title}</span>
                      <span className="text-xs text-gray-400">{ticket.estimate_hours}h</span>
                    </div>
                    <p className="text-xs text-gray-500 italic mb-2">{ticket.user_story}</p>
                    {ticket.acceptance_criteria?.length > 0 && (
                      <div>
                        <p className="text-xs font-medium text-gray-600 mb-1">{t['sprint.result.acceptance_criteria']}</p>
                        <ul className="list-disc list-inside text-xs text-gray-500 space-y-0.5">
                          {ticket.acceptance_criteria.map((ac: string, j: number) => <li key={j}>{ac}</li>)}
                        </ul>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {result.sprint_risks?.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-800 mb-2">⚠️ {t['sprint.result.risks']}</h3>
                  {result.sprint_risks.map((r: any, i: number) => (
                    <div key={i} className="text-sm mb-2">
                      <span className="text-orange-600 font-medium">{r.risk}</span>
                      <span className="text-gray-500"> → {r.mitigation}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
