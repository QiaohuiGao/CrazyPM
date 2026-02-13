'use client';

import Link from 'next/link';
import { useAuthStore } from '@/store/auth';
import { useEffect } from 'react';
import { useT } from '@/hooks/useT';

export default function Home() {
  const { user, loadUser } = useAuthStore();
  const t = useT();

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  return (
    <div className="min-h-[calc(100vh-64px)]">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-purple-600 via-indigo-600 to-blue-600 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl font-bold mb-6">
            🚀 {t['home.title']}
          </h1>
          <p className="text-2xl mb-4 opacity-90">
            {t['home.subtitle']}
          </p>
          <p className="text-lg mb-8 opacity-80 max-w-2xl mx-auto">
            {t['home.description']}
          </p>
          <div className="flex justify-center space-x-4">
            {user ? (
              <Link
                href="/prd"
                className="px-8 py-3 bg-white text-purple-600 rounded-lg font-semibold hover:bg-gray-100 transition shadow-lg"
              >
                {t['home.cta.start_prd']}
              </Link>
            ) : (
              <>
                <Link
                  href="/register"
                  className="px-8 py-3 bg-white text-purple-600 rounded-lg font-semibold hover:bg-gray-100 transition shadow-lg"
                >
                  {t['home.cta.free_start']}
                </Link>
                <Link
                  href="/login"
                  className="px-8 py-3 border-2 border-white rounded-lg font-semibold hover:bg-white/10 transition"
                >
                  {t['home.cta.login']}
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-800">
            {t['home.features.title']}
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            {/* PRD Generator */}
            <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition">
              <div className="text-4xl mb-4">📝</div>
              <h3 className="text-xl font-semibold mb-3 text-gray-800">
                {t['home.features.prd.title']}
              </h3>
              <p className="text-gray-600 mb-4">
                {t['home.features.prd.desc']}
              </p>
              <ul className="text-sm text-gray-500 space-y-1">
                <li>✓ {t['home.features.prd.f1']}</li>
                <li>✓ {t['home.features.prd.f2']}</li>
                <li>✓ {t['home.features.prd.f3']}</li>
              </ul>
            </div>

            {/* Feedback Analyzer */}
            <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition">
              <div className="text-4xl mb-4">📊</div>
              <h3 className="text-xl font-semibold mb-3 text-gray-800">
                {t['home.features.feedback.title']}
              </h3>
              <p className="text-gray-600 mb-4">
                {t['home.features.feedback.desc']}
              </p>
              <ul className="text-sm text-gray-500 space-y-1">
                <li>✓ {t['home.features.feedback.f1']}</li>
                <li>✓ {t['home.features.feedback.f2']}</li>
                <li>✓ {t['home.features.feedback.f3']}</li>
              </ul>
            </div>

            {/* User Research */}
            <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition">
              <div className="text-4xl mb-4">🔬</div>
              <h3 className="text-xl font-semibold mb-3 text-gray-800">
                {t['home.features.research.title']}
              </h3>
              <p className="text-gray-600 mb-4">
                {t['home.features.research.desc']}
              </p>
              <ul className="text-sm text-gray-500 space-y-1">
                <li>✓ {t['home.features.research.f1']}</li>
                <li>✓ {t['home.features.research.f2']}</li>
                <li>✓ {t['home.features.research.f3']}</li>
              </ul>
            </div>

            {/* Roadmap Generator */}
            <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition">
              <div className="text-4xl mb-4">🗺️</div>
              <h3 className="text-xl font-semibold mb-3 text-gray-800">
                {t['home.features.roadmap.title']}
              </h3>
              <p className="text-gray-600 mb-4">
                {t['home.features.roadmap.desc']}
              </p>
              <ul className="text-sm text-gray-500 space-y-1">
                <li>✓ {t['home.features.roadmap.f1']}</li>
                <li>✓ {t['home.features.roadmap.f2']}</li>
                <li>✓ {t['home.features.roadmap.f3']}</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gray-100 py-16">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="text-2xl font-bold mb-4 text-gray-800">
            {t['home.cta.bottom_title']}
          </h2>
          <p className="text-gray-600 mb-6">
            {t['home.cta.bottom_desc']}
          </p>
          {!user && (
            <Link
              href="/register"
              className="inline-block px-8 py-3 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition"
            >
              {t['home.cta.bottom_register']}
            </Link>
          )}
        </div>
      </section>
    </div>
  );
}
