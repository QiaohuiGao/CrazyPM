'use client';

import { useState } from 'react';
import { SKILLS, CATEGORIES, type Skill } from '@/lib/data/skills';

const CATEGORY_ICONS: Record<string, string> = {
  'Strategy': '🎯',
  'Product Management': '📋',
  'User Research': '🔍',
  'Shipping & Execution': '🚢',
  'Leadership': '🧭',
  'Hiring & Team': '👥',
  'Growth': '📈',
  'Sales & GTM': '📣',
  'AI & Technology': '🤖',
  'Career': '🌟',
  'Business': '💼',
};

function SkillCard({ skill }: { skill: Skill }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="bg-white rounded-xl border border-gray-200 hover:border-purple-300 hover:shadow-md transition overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full text-left p-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <h3 className="font-semibold text-gray-900">{skill.name}</h3>
              <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full shrink-0">
                {CATEGORY_ICONS[skill.category] || '📌'} {skill.category}
              </span>
            </div>
            <p className="text-sm text-gray-500 leading-relaxed">{skill.description}</p>
          </div>
          <span className="text-gray-400 shrink-0 mt-0.5">{expanded ? '▲' : '▼'}</span>
        </div>
      </button>

      {expanded && (
        <div className="border-t border-gray-100 px-5 pb-5">
          {/* Steps */}
          <div className="mt-4">
            <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Framework Steps</h4>
            <div className="space-y-3">
              {skill.steps.map((step, i) => (
                <div key={i} className="flex gap-3">
                  <span className="w-6 h-6 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">{i + 1}</span>
                  <div>
                    <p className="font-medium text-gray-800 text-sm">{step.name}</p>
                    <p className="text-gray-600 text-sm">{step.description}</p>
                    {step.key_insight && (
                      <p className="text-purple-600 text-xs mt-1 italic">💡 {step.key_insight}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-5">
            {/* Success Signs */}
            <div>
              <h4 className="text-xs font-semibold text-green-600 uppercase tracking-wider mb-2">✓ Success Signs</h4>
              <ul className="space-y-1">
                {skill.success_signs.map((s, i) => (
                  <li key={i} className="text-xs text-gray-600 flex items-start gap-1.5">
                    <span className="text-green-400 mt-0.5 shrink-0">●</span> {s}
                  </li>
                ))}
              </ul>
            </div>
            {/* Common Mistakes */}
            <div>
              <h4 className="text-xs font-semibold text-red-500 uppercase tracking-wider mb-2">✗ Common Mistakes</h4>
              <ul className="space-y-1">
                {skill.common_mistakes.map((m, i) => (
                  <li key={i} className="text-xs text-gray-600 flex items-start gap-1.5">
                    <span className="text-red-400 mt-0.5 shrink-0">●</span> {m}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function SkillsPage() {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const filtered = SKILLS.filter(skill => {
    const matchesSearch = !search ||
      skill.name.toLowerCase().includes(search.toLowerCase()) ||
      skill.description.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = !activeCategory || skill.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">📚 PM Skills Library</h1>
        <p className="text-gray-500 mt-2">
          {SKILLS.length} frameworks from Lenny's Newsletter and top PM practitioners. Click any skill to expand the full framework.
        </p>
      </div>

      {/* Search + Filter */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search skills..."
          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent mb-3"
        />
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveCategory(null)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition ${!activeCategory ? 'bg-purple-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          >
            All ({SKILLS.length})
          </button>
          {CATEGORIES.map(cat => {
            const count = SKILLS.filter(s => s.category === cat).length;
            return (
              <button
                key={cat}
                onClick={() => setActiveCategory(activeCategory === cat ? null : cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition ${activeCategory === cat ? 'bg-purple-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
              >
                {CATEGORY_ICONS[cat] || '📌'} {cat} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Results count */}
      <p className="text-sm text-gray-400 mb-4">
        Showing {filtered.length} of {SKILLS.length} skills
      </p>

      {/* Skills Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-3">🔍</p>
          <p>No skills match "{search}"</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(skill => (
            <SkillCard key={skill.id} skill={skill} />
          ))}
        </div>
      )}
    </div>
  );
}
