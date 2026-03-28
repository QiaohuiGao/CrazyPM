'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/store/auth';
import { projectsAPI } from '@/lib/api';

interface Project {
  id: number;
  name: string;
  idea: string;
  status: string;
  steps_done: number;
  created_at: string;
}

export default function ProjectsPage() {
  const { user, loadUser } = useAuthStore();
  const router = useRouter();

  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState('');
  const [idea, setIdea] = useState('');
  const [description, setDescription] = useState('');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { loadUser(); }, [loadUser]);

  useEffect(() => {
    if (!user && typeof window !== 'undefined') {
      if (!localStorage.getItem('token')) { router.push('/login'); return; }
    }
    loadProjects();
  }, [user]);

  const loadProjects = async () => {
    try {
      const data = await projectsAPI.list();
      setProjects(data);
    } catch { /* ignore */ }
    setIsLoading(false);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setError('');
    try {
      const project = await projectsAPI.create({ name, idea, description: description || undefined });
      router.push(`/projects/${project.id}`);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to create project');
      setCreating(false);
    }
  };

  const stepsLabel = (done: number) => {
    const total = 8;
    if (done === 0) return 'Not started';
    if (done === total) return 'Complete';
    return `${done}/${total} steps`;
  };

  const progressColor = (done: number) => {
    if (done === 0) return 'bg-gray-200';
    if (done < 4) return 'bg-blue-400';
    if (done < 8) return 'bg-purple-500';
    return 'bg-green-500';
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Projects</h1>
          <p className="text-gray-500 mt-1">Sequential AI-assisted product development from idea to launch</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="px-5 py-2.5 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition shadow"
        >
          + New Project
        </button>
      </div>

      {/* Create Modal */}
      {showCreate && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Start a New Project</h2>
            <p className="text-gray-500 mb-6 text-sm">Describe your idea — AI will guide you through 8 steps from vision to launch.</p>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Project Name *</label>
                <input type="text" required value={name} onChange={e => setName(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="e.g., AI PM Assistant" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Product Idea *</label>
                <textarea required rows={4} value={idea} onChange={e => setIdea(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Describe what you want to build, the problem it solves, and who it's for..." />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Additional Context</label>
                <input type="text" value={description} onChange={e => setDescription(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Team size, market, constraints, etc. (optional)" />
              </div>
              {error && <p className="text-red-500 text-sm">{error}</p>}
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowCreate(false)}
                  className="flex-1 py-3 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50">
                  Cancel
                </button>
                <button type="submit" disabled={creating}
                  className="flex-1 py-3 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 disabled:opacity-50 flex items-center justify-center">
                  {creating ? <><div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>Creating...</> : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Project List */}
      {isLoading ? (
        <div className="text-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div></div>
      ) : projects.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border-2 border-dashed border-gray-300">
          <div className="text-6xl mb-4">🚀</div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">No projects yet</h3>
          <p className="text-gray-500 mb-6">Create your first project and let AI guide you from idea to launch.</p>
          <button onClick={() => setShowCreate(true)} className="px-6 py-3 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700">
            Start Your First Project
          </button>
        </div>
      ) : (
        <div className="grid gap-4">
          {projects.map(p => (
            <Link key={p.id} href={`/projects/${p.id}`}
              className="bg-white rounded-xl shadow hover:shadow-md transition p-6 flex items-center gap-6 group">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-1">
                  <h3 className="text-lg font-semibold text-gray-900 group-hover:text-purple-700 transition truncate">{p.name}</h3>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${p.steps_done === 8 ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                    {stepsLabel(p.steps_done)}
                  </span>
                </div>
                <p className="text-gray-500 text-sm truncate">{p.idea}</p>
              </div>
              <div className="flex flex-col items-end gap-2 shrink-0">
                <div className="w-32 bg-gray-200 rounded-full h-2">
                  <div className={`h-2 rounded-full transition-all ${progressColor(p.steps_done)}`} style={{ width: `${(p.steps_done / 8) * 100}%` }}></div>
                </div>
                <span className="text-xs text-gray-400">{new Date(p.created_at).toLocaleDateString()}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
