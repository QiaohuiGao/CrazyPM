'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth';
import { projectsAPI } from '@/lib/api';

interface ProjectStep {
  id: number;
  step_type: string;
  step_order: number;
  ai_output: any;
  user_content: string | null;
  status: string;
}

interface Project {
  id: number;
  name: string;
  idea: string;
  description: string | null;
  status: string;
  steps: ProjectStep[];
}

const STEP_META = [
  { type: 'vision_positioning',     label: 'Vision & Positioning',   icon: '🎯', desc: 'Product vision, value proposition, and why now' },          // Why
  { type: 'north_star_okrs',        label: 'North Star & OKRs',      icon: '⭐', desc: 'North Star metric and measurable OKRs' },                   // Why
  { type: 'research_plan',          label: 'User Research',          icon: '🔍', desc: 'Interview guides and surveys to validate assumptions' },     // Who
  { type: 'user_personas',          label: 'User Personas',          icon: '👥', desc: 'Who you\'re building for — with struggling moments and JTBD' }, // Who
  { type: 'roadmap',                label: 'Product Roadmap',        icon: '🗺️', desc: 'Phased roadmap with themes, timelines, and bets' },         // What
  { type: 'feature_prioritization', label: 'Feature Prioritization', icon: '⚖️', desc: 'RICE scoring and MVP scope definition' },                   // What
  { type: 'prd',                    label: 'Product Requirements',   icon: '📋', desc: 'Full PRD with features, user stories, and acceptance criteria' }, // How
  { type: 'gtm_plan',               label: 'Go-to-Market Plan',      icon: '🚀', desc: 'Launch strategy, positioning, channels, and success metrics' }, // Impact
];

function StatusDot({ status }: { status: string }) {
  if (status === 'done' || status === 'edited') return <span className="w-2.5 h-2.5 rounded-full bg-green-500 inline-block shrink-0"></span>;
  if (status === 'generating') return <span className="w-2.5 h-2.5 rounded-full bg-yellow-400 inline-block shrink-0 animate-pulse"></span>;
  return <span className="w-2.5 h-2.5 rounded-full bg-gray-300 inline-block shrink-0"></span>;
}

function StepRenderer({ step }: { step: ProjectStep }) {
  const data = step.ai_output;
  if (!data) return null;

  const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <div className="mb-5">
      <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">{title}</h4>
      {children}
    </div>
  );

  const Tag = ({ text, color = 'bg-purple-100 text-purple-700' }: { text: string; color?: string }) => (
    <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-medium mr-1.5 mb-1.5 ${color}`}>{text}</span>
  );

  if (step.step_type === 'vision_positioning') return (
    <div>
      <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-5 mb-5">
        <p className="text-2xl font-bold text-gray-800 mb-1">{data.product_name}</p>
        <p className="text-lg text-purple-700 font-medium">"{data.one_liner}"</p>
      </div>
      <Section title="Product Vision"><p className="text-gray-700 leading-relaxed">{data.product_vision}</p></Section>
      <Section title="Why Now"><p className="text-gray-700">{data.why_now}</p></Section>
      <Section title="Value Proposition"><p className="text-gray-700">{data.value_proposition}</p></Section>
      <Section title="Target Segments">{data.target_segments?.map((s: string, i: number) => <Tag key={i} text={s} />)}</Section>
      <Section title="Contrarian Insight"><p className="text-gray-700 italic">"{data.contrarian_insight}"</p></Section>
      <Section title="Not Building">{data.not_building?.map((s: string, i: number) => <Tag key={i} text={s} color="bg-red-100 text-red-600" />)}</Section>
    </div>
  );

  if (step.step_type === 'user_personas') return (
    <div>
      <div className="mb-4"><Tag text={`Primary: ${data.primary_persona_name}`} color="bg-green-100 text-green-700" /></div>
      {data.personas?.map((p: any, i: number) => (
        <div key={i} className="border border-gray-200 rounded-xl p-5 mb-4">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xl">👤</span>
            <div><p className="font-semibold text-gray-800">{p.name}</p><p className="text-sm text-gray-500">{p.role}</p></div>
            <span className={`ml-auto text-xs px-2 py-0.5 rounded-full ${p.pain_intensity === 'critical' ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'}`}>{p.pain_intensity}</span>
          </div>
          <Section title="Struggling Moment"><p className="text-gray-700 text-sm bg-yellow-50 p-3 rounded-lg border-l-4 border-yellow-400">{p.struggling_moment}</p></Section>
          <Section title="Job-to-be-Done"><p className="text-gray-700 text-sm font-medium">"{p.primary_job}"</p></Section>
          <Section title="Current Workarounds">{p.current_workarounds?.map((w: string, j: number) => <Tag key={j} text={w} color="bg-gray-100 text-gray-600" />)}</Section>
          <Section title="Trigger to Switch"><p className="text-gray-600 text-sm">{p.trigger_to_switch}</p></Section>
          {p.quote && <p className="text-purple-600 italic text-sm mt-2">"{p.quote}"</p>}
        </div>
      ))}
    </div>
  );

  if (step.step_type === 'research_plan') return (
    <div>
      <Section title="Research Goal"><p className="text-gray-700 bg-blue-50 p-3 rounded-lg">{data.research_goal}</p></Section>
      <Section title="Key Assumptions to Validate">
        {data.key_assumptions?.map((a: any, i: number) => (
          <div key={i} className="border-l-4 border-orange-400 pl-3 mb-3">
            <p className="font-medium text-gray-700 text-sm">{a.assumption}</p>
            <p className="text-xs text-gray-500">Risk if wrong: <span className={a.risk_if_wrong?.startsWith('high') ? 'text-red-500' : 'text-orange-500'}>{a.risk_if_wrong}</span></p>
            <p className="text-xs text-gray-500">Test via: {a.how_to_test}</p>
          </div>
        ))}
      </Section>
      {data.interview_guides?.map((g: any, i: number) => (
        <Section key={i} title={`Interview Guide — ${g.persona_name}`}>
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-xs text-gray-500 mb-2">Screener: {g.screener_question}</p>
            <p className="text-xs font-medium text-gray-600 mb-1">Core Questions:</p>
            <ol className="list-decimal list-inside text-sm text-gray-700 space-y-1">
              {g.core_questions?.map((q: string, j: number) => <li key={j}>{q}</li>)}
            </ol>
          </div>
        </Section>
      ))}
      <Section title="Success Criteria"><p className="text-gray-700">{data.success_criteria}</p></Section>
    </div>
  );

  if (step.step_type === 'prd') return (
    <div>
      <div className="bg-gradient-to-br from-blue-50 to-purple-50 p-5 rounded-xl mb-5">
        <p className="font-bold text-gray-800 text-xl mb-1">{data.product_name}</p>
        <p className="text-gray-600">{data.tldr}</p>
      </div>
      <Section title="Why Now"><p className="text-gray-700">{data.why_now}</p></Section>
      <Section title="Product Goals">{data.product_goals?.map((g: string, i: number) => <div key={i} className="flex items-start gap-2 text-sm text-gray-700 mb-1"><span className="text-green-500 mt-0.5">✓</span>{g}</div>)}</Section>
      <Section title="Features">
        {data.features?.map((f: any, i: number) => (
          <div key={i} className="border rounded-lg p-4 mb-3">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className="font-medium text-gray-800">{f.name}</span>
              <span className={`text-xs px-2 py-0.5 rounded-full ${f.priority === 'must_have' ? 'bg-red-100 text-red-700' : f.priority === 'should_have' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-600'}`}>{f.priority?.replace('_', ' ')}</span>
              <span className="text-xs text-gray-400 ml-auto">{f.appetite}</span>
            </div>
            <p className="text-sm text-gray-600">{f.description}</p>
            <p className="text-xs text-gray-400 mt-1">For: {f.persona} · Addresses: {f.job_addressed}</p>
          </div>
        ))}
      </Section>
      <Section title="Out of Scope">{data.out_of_scope?.map((s: string, i: number) => <Tag key={i} text={s} color="bg-red-100 text-red-600" />)}</Section>
      <Section title="Success Criteria">
        {data.success_criteria?.map((sc: any, i: number) => <div key={i} className="text-sm text-gray-700 mb-1">{sc.metric}: <span className="font-medium">{sc.target}</span> by {sc.timeframe}</div>)}
      </Section>
    </div>
  );

  if (step.step_type === 'feature_prioritization') return (
    <div>
      <div className="bg-purple-50 p-4 rounded-xl mb-5">
        <h4 className="font-semibold text-purple-800 mb-1">MVP Scope</h4>
        {data.mvp_scope?.map((f: string, i: number) => <Tag key={i} text={f} color="bg-purple-100 text-purple-700" />)}
        <p className="text-sm text-purple-700 mt-2">{data.mvp_rationale}</p>
      </div>
      <Section title="Prioritized Features">
        {data.prioritized_features?.sort((a: any, b: any) => b.rice_score - a.rice_score).map((f: any, i: number) => (
          <div key={i} className="border rounded-lg p-4 mb-3">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="font-medium text-gray-800">{f.name}</span>
              <span className={`text-xs px-2 py-0.5 rounded-full ${f.tier === 'now' ? 'bg-green-100 text-green-700' : f.tier === 'next' ? 'bg-blue-100 text-blue-700' : f.tier === 'cut' ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-600'}`}>{f.tier}</span>
              <span className={`text-xs px-2 py-0.5 rounded-full ${f.type === 'cannonball' ? 'bg-red-100 text-red-700' : f.type === 'lead_bullet' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'}`}>{f.type}</span>
              <span className="ml-auto text-sm font-bold text-purple-600">RICE: {Number(f.rice_score || 0).toFixed(1)}</span>
            </div>
            <div className="grid grid-cols-4 gap-2 text-xs text-gray-400 mb-1">
              <span>R:{f.reach}</span><span>I:{f.impact}</span><span>C:{(f.confidence * 100).toFixed(0)}%</span><span>E:{f.effort}w</span>
            </div>
            <p className="text-xs text-gray-500">{f.rationale}</p>
          </div>
        ))}
      </Section>
      {data.what_to_cut?.length > 0 && <Section title="Cut">
        {data.what_to_cut?.map((s: string, i: number) => <p key={i} className="text-sm text-red-600 mb-1">✂ {s}</p>)}
      </Section>}
    </div>
  );

  if (step.step_type === 'roadmap') return (
    <div>
      <div className="bg-gray-50 p-4 rounded-xl mb-5"><p className="text-gray-700">{data.roadmap_vision}</p></div>
      {data.phases?.map((phase: any, i: number) => (
        <div key={i} className="border rounded-xl p-5 mb-4">
          <div className="flex items-center gap-3 mb-3">
            <span className="w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold text-sm shrink-0">{phase.phase}</span>
            <div><p className="font-semibold text-gray-800">{phase.name}</p><p className="text-xs text-gray-400">{phase.timeframe}</p></div>
          </div>
          <p className="text-sm text-purple-700 font-medium mb-2 italic">"{phase.customer_outcome}"</p>
          {phase.initiatives?.map((init: any, j: number) => (
            <div key={j} className="flex items-start gap-2 text-sm mb-2">
              <span className={`mt-0.5 text-xs px-1.5 py-0.5 rounded shrink-0 ${init.type === 'cannonball' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'}`}>{init.type === 'cannonball' ? '🎯' : '🔧'}</span>
              <div><p className="text-gray-700 font-medium">{init.name}</p><p className="text-gray-500 text-xs">{init.success_metric}</p></div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );

  if (step.step_type === 'gtm_plan') return (
    <div>
      <div className="bg-purple-50 p-4 rounded-xl mb-5">
        <p className="font-semibold text-purple-800 mb-1">Positioning Statement</p>
        <p className="text-purple-700 text-sm italic">"{data.positioning_statement}"</p>
      </div>
      <Section title="Headline"><p className="text-xl font-bold text-gray-800">{data.messaging?.headline}</p><p className="text-gray-600 mt-1">{data.messaging?.subheadline}</p></Section>
      <Section title="Channels">
        {data.channels?.map((c: any, i: number) => (
          <div key={i} className="border-l-4 border-purple-400 pl-3 mb-3">
            <div className="flex items-center gap-2"><p className="font-medium text-gray-700">{c.channel}</p><span className={`text-xs px-1.5 py-0.5 rounded ${c.effort === 'low' ? 'bg-green-100 text-green-700' : c.effort === 'high' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>{c.effort} effort</span></div>
            <p className="text-sm text-gray-600">{c.tactic}</p>
          </div>
        ))}
      </Section>
      <Section title="Launch Sequence">
        {Object.entries(data.launch_sequence || {}).map(([key, actions]: [string, any], i) => (
          <div key={i} className="mb-3">
            <p className="text-xs font-semibold text-gray-500 uppercase mb-1">{key.replace('_', ' ')}</p>
            {actions?.map((a: string, j: number) => <p key={j} className="text-sm text-gray-600 mb-0.5">• {a}</p>)}
          </div>
        ))}
      </Section>
      <Section title="Week 1 Success Metrics">{data.success_metrics?.week_1?.map((m: string, i: number) => <p key={i} className="text-sm text-green-700">✓ {m}</p>)}</Section>
    </div>
  );

  if (step.step_type === 'north_star_okrs') return (
    <div>
      <div className="bg-yellow-50 border border-yellow-200 p-5 rounded-xl mb-5">
        <p className="text-xs text-yellow-600 font-semibold uppercase tracking-wider mb-1">North Star Metric</p>
        <p className="text-2xl font-bold text-gray-800">{data.north_star_metric?.name}</p>
        <p className="text-gray-600 text-sm mt-1">{data.north_star_metric?.definition}</p>
        <p className="text-yellow-700 text-sm mt-2 italic">{data.north_star_metric?.why_this_metric}</p>
        <div className="grid grid-cols-2 gap-3 mt-3 text-sm">
          <div><span className="text-gray-400">Baseline:</span> <span className="font-medium">{data.north_star_metric?.current_baseline}</span></div>
          <div><span className="text-gray-400">6mo Target:</span> <span className="font-medium">{data.north_star_metric?.["6_month_target"]}</span></div>
        </div>
      </div>
      <Section title="OKRs">
        {data.okrs?.map((okr: any, i: number) => (
          <div key={i} className="border rounded-xl p-4 mb-4">
            <p className="font-semibold text-gray-800 mb-3">O{i + 1}: {okr.objective}</p>
            {okr.key_results?.map((kr: any, j: number) => (
              <div key={j} className="flex items-start gap-2 text-sm mb-2 pl-3 border-l-2 border-purple-300">
                <div>
                  <p className="text-gray-700">{kr.kr}</p>
                  <p className="text-xs text-gray-400">{kr.baseline} → {kr.target} by {kr.timeframe}</p>
                </div>
              </div>
            ))}
          </div>
        ))}
      </Section>
      {data.anti_metrics?.length > 0 && <Section title="Anti-Metrics (Do NOT Optimize)">{data.anti_metrics?.map((m: string, i: number) => <Tag key={i} text={m} color="bg-red-100 text-red-600" />)}</Section>}
    </div>
  );

  // Generic fallback
  return <pre className="text-xs text-gray-600 bg-gray-50 p-4 rounded-lg overflow-auto">{JSON.stringify(data, null, 2)}</pre>;
}

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user, loadUser } = useAuthStore();
  const projectId = parseInt(params.id as string);

  const [project, setProject] = useState<Project | null>(null);
  const [activeType, setActiveType] = useState('vision_positioning');
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editContent, setEditContent] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { loadUser(); }, [loadUser]);

  useEffect(() => {
    if (!user && typeof window !== 'undefined') {
      if (!localStorage.getItem('token')) { router.push('/login'); return; }
    }
    if (projectId) loadProject();
  }, [user, projectId]);

  const loadProject = async () => {
    try {
      const data = await projectsAPI.get(projectId);
      setProject(data);
      // Auto-select first incomplete step
      const firstIncomplete = data.steps.find((s: ProjectStep) => s.status === 'pending');
      const firstDone = data.steps.find((s: ProjectStep) => s.status === 'done' || s.status === 'edited');
      setActiveType(firstIncomplete?.step_type || firstDone?.step_type || 'vision_positioning');
    } catch {
      router.push('/projects');
    }
    setIsLoading(false);
  };

  const activeStep = project?.steps.find(s => s.step_type === activeType);
  const activeMeta = STEP_META.find(m => m.type === activeType);

  const nextStep = project?.steps.find(s => s.step_order === (activeStep?.step_order ?? 0) + 1);

  const handleGenerate = useCallback(async (stepType = activeType) => {
    if (!project) return;
    setIsGenerating(true);
    setError('');
    setEditMode(false);
    try {
      const updated = await projectsAPI.generateStep(project.id, stepType);
      setProject(prev => prev ? {
        ...prev,
        steps: prev.steps.map(s => s.step_type === stepType ? updated : s)
      } : prev);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Generation failed');
    }
    setIsGenerating(false);
  }, [project, activeType]);

  const handleEdit = () => {
    if (!activeStep) return;
    setEditContent(activeStep.user_content || JSON.stringify(activeStep.ai_output, null, 2));
    setEditMode(true);
  };

  const handleSave = async () => {
    if (!project || !activeStep) return;
    setIsSaving(true);
    try {
      const updated = await projectsAPI.updateStep(project.id, activeType, editContent);
      setProject(prev => prev ? {
        ...prev,
        steps: prev.steps.map(s => s.step_type === activeType ? updated : s)
      } : prev);
      setEditMode(false);
    } catch {
      setError('Save failed');
    }
    setIsSaving(false);
  };

  const handleContinue = () => {
    if (!nextStep) return;
    setActiveType(nextStep.step_type);
    setEditMode(false);
    if (nextStep.status === 'pending') {
      handleGenerate(nextStep.step_type);
    }
  };

  if (isLoading) return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
    </div>
  );

  if (!project) return null;

  return (
    <div className="flex h-[calc(100vh-64px)]">
      {/* Sidebar */}
      <div className="w-64 bg-gray-50 border-r border-gray-200 flex flex-col shrink-0 overflow-y-auto">
        <div className="p-4 border-b border-gray-200">
          <p className="text-xs text-gray-400 mb-1">Project</p>
          <h2 className="font-semibold text-gray-800 leading-tight">{project.name}</h2>
          <p className="text-xs text-gray-500 mt-1 line-clamp-2">{project.idea}</p>
        </div>
        <nav className="p-2 flex-1">
          {project.steps.map(step => {
            const meta = STEP_META.find(m => m.type === step.step_type);
            const isActive = step.step_type === activeType;
            return (
              <button
                key={step.step_type}
                onClick={() => { setActiveType(step.step_type); setEditMode(false); }}
                className={`w-full text-left p-3 rounded-lg mb-1 transition flex items-center gap-2.5 ${isActive ? 'bg-purple-100 text-purple-800' : 'hover:bg-gray-100 text-gray-600'}`}
              >
                <StatusDot status={step.status} />
                <div className="min-w-0">
                  <p className={`text-sm font-medium truncate ${isActive ? 'text-purple-800' : ''}`}>{meta?.label}</p>
                  <p className="text-xs text-gray-400 capitalize">{step.status === 'edited' ? '✏ edited' : step.status}</p>
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-6 py-8">
          {/* Step Header */}
          <div className="mb-6">
            <div className="flex items-center gap-3 mb-1">
              <span className="text-2xl">{activeMeta?.icon}</span>
              <h1 className="text-2xl font-bold text-gray-900">{activeMeta?.label}</h1>
              {activeStep?.status === 'edited' && <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">Edited</span>}
              {activeStep?.status === 'done' && <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Done</span>}
            </div>
            <p className="text-gray-500 text-sm">{activeMeta?.desc}</p>
          </div>

          {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-4">{error}</div>}

          {/* Content Area */}
          {isGenerating ? (
            <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
              <p className="text-gray-600 font-medium">AI is generating {activeMeta?.label}...</p>
              <p className="text-gray-400 text-sm mt-1">This takes about 30-45 seconds</p>
            </div>
          ) : editMode ? (
            <div className="bg-white rounded-2xl border border-gray-200 p-6">
              <p className="text-sm text-gray-500 mb-3">Edit the content below. You can modify the AI-generated output freely — your changes will be used as context for subsequent steps.</p>
              <textarea
                rows={25}
                value={editContent}
                onChange={e => setEditContent(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg font-mono text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
              />
              <div className="flex gap-3 mt-4">
                <button onClick={() => setEditMode(false)} className="flex-1 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium">Cancel</button>
                <button onClick={handleSave} disabled={isSaving} className="flex-1 py-2.5 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 disabled:opacity-50">
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>
          ) : activeStep?.status === 'pending' ? (
            <div className="bg-white rounded-2xl border-2 border-dashed border-gray-300 p-12 text-center">
              <span className="text-5xl mb-4 block">{activeMeta?.icon}</span>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">Ready to generate {activeMeta?.label}</h3>
              <p className="text-gray-500 text-sm mb-6">{activeMeta?.desc}</p>
              <button onClick={() => handleGenerate()} className="px-6 py-3 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 shadow">
                Generate with AI
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-200 p-6">
              {activeStep?.user_content ? (
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">Showing your edited version</span>
                  </div>
                  <pre className="whitespace-pre-wrap text-sm text-gray-700 font-sans leading-relaxed">{activeStep.user_content}</pre>
                </div>
              ) : (
                <StepRenderer step={activeStep!} />
              )}
            </div>
          )}

          {/* Actions */}
          {!isGenerating && activeStep?.status !== 'pending' && (
            <div className="flex gap-3 mt-5">
              {!editMode && (
                <>
                  <button onClick={handleEdit} className="px-4 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium text-sm">
                    ✏ Edit
                  </button>
                  <button onClick={() => handleGenerate()} className="px-4 py-2.5 border border-purple-300 text-purple-700 rounded-lg hover:bg-purple-50 font-medium text-sm">
                    ↻ Regenerate
                  </button>
                  {nextStep && (
                    <button onClick={handleContinue} className="ml-auto px-5 py-2.5 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 text-sm shadow">
                      Continue to {STEP_META.find(m => m.type === nextStep.step_type)?.label} →
                    </button>
                  )}
                  {!nextStep && (
                    <div className="ml-auto flex items-center gap-2 text-green-600 text-sm font-medium">
                      <span className="w-5 h-5 rounded-full bg-green-500 text-white flex items-center justify-center text-xs">✓</span>
                      All steps complete!
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
