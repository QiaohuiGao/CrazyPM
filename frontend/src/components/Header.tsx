'use client';

import Link from 'next/link';
import { useAuthStore } from '@/store/auth';
import { useRegionStore } from '@/store/region';
import { useT } from '@/hooks/useT';
import { useRouter } from 'next/navigation';

export default function Header() {
  const { user, logout } = useAuthStore();
  const { region, setRegion } = useRegionStore();
  const t = useT();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  const toggleRegion = () => {
    setRegion(region === 'cn' ? 'na' : 'cn');
  };

  return (
    <header className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center space-x-2">
            <span className="text-2xl">🚀</span>
            <span className="text-xl font-bold">CrazyPM</span>
          </Link>

          <nav className="flex items-center space-x-4">
            {user ? (
              <>
                <Link
                  href="/dashboard"
                  className="px-3 py-2 rounded-md text-sm font-medium hover:bg-white/10 transition"
                >
                  {t['header.dashboard']}
                </Link>
                <Link
                  href="/prd"
                  className="px-3 py-2 rounded-md text-sm font-medium hover:bg-white/10 transition"
                >
                  {t['header.prd']}
                </Link>
                <Link
                  href="/feedback"
                  className="px-3 py-2 rounded-md text-sm font-medium hover:bg-white/10 transition"
                >
                  {t['header.feedback']}
                </Link>
                <Link
                  href="/research"
                  className="px-3 py-2 rounded-md text-sm font-medium hover:bg-white/10 transition"
                >
                  {t['header.research']}
                </Link>
                <Link
                  href="/roadmap"
                  className="px-3 py-2 rounded-md text-sm font-medium hover:bg-white/10 transition"
                >
                  {t['header.roadmap']}
                </Link>
                <div className="flex items-center space-x-3 ml-4 pl-4 border-l border-white/20">
                  <span className="text-sm opacity-80">{user.name || user.email}</span>
                  <button
                    onClick={handleLogout}
                    className="px-3 py-1 bg-white/10 rounded-md text-sm hover:bg-white/20 transition"
                  >
                    {t['header.logout']}
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-4 py-2 text-sm font-medium hover:bg-white/10 rounded-md transition"
                >
                  {t['header.login']}
                </Link>
                <Link
                  href="/register"
                  className="px-4 py-2 bg-white text-purple-600 rounded-md text-sm font-medium hover:bg-gray-100 transition"
                >
                  {t['header.register']}
                </Link>
              </>
            )}
            <button
              onClick={toggleRegion}
              className="ml-2 px-3 py-1 bg-white/10 rounded-md text-sm font-medium hover:bg-white/20 transition"
              title="Switch region / 切换地区"
            >
              🌐 {region === 'cn' ? 'CN' : 'NA'}
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
}
