import React from 'react';
import { databaseTrack } from '@/data/databaseTrack';
import { systemDesignTrack } from '@/data/systemDesignTrack';
import { Link, BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom';
import { LearningProvider } from './context/LearningContext';
import { TopNav } from './components/layout/TopNav';
import { CommandPalette } from './components/layout/CommandPalette';
import { ShortcutsModal } from './components/layout/ShortcutsModal';
import { HomePage } from './pages/HomePage';
import { CoursePage } from './pages/CoursePage';
import { KnowledgeGraphPage } from './pages/KnowledgeGraphPage';
import { LessonPage } from './pages/LessonPage';
import { FlashcardReviewPage } from './pages/FlashcardReviewPage';
import { HardwareExplorer3DPage } from './pages/HardwareExplorer3DPage';

const LegacySystemDesignLessonRedirect: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  return <Navigate to={`/courses/system-design/lessons/${slug ?? ''}`} replace />;
};

export const AppShell: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <TopNav />
      <CommandPalette />
      <ShortcutsModal />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />

          {/* Scalable Multi-Course Routes */}
          <Route path="/courses/:trackSlug" element={<CoursePage />} />
          <Route path="/courses/:trackSlug/lessons/:slug" element={<LessonPage />} />
          <Route path="/courses/:trackSlug/graph" element={<KnowledgeGraphPage />} />
          <Route path="/courses/:trackSlug/review" element={<FlashcardReviewPage />} />
          <Route path="/courses/:trackSlug/explore-3d" element={<HardwareExplorer3DPage />} />

          {/* Global Interleaved Spaced-Repetition Queue */}
          <Route path="/review" element={<FlashcardReviewPage />} />

          {/* Backwards-Compatible Redirects */}
          <Route path="/system-design" element={<Navigate to="/courses/system-design" replace />} />
          <Route path="/system-design/:slug" element={<LegacySystemDesignLessonRedirect />} />
          <Route path="/graph" element={<Navigate to="/courses/system-design/graph" replace />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] py-10 text-xs text-[var(--text-muted)]">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:grid-cols-2 lg:grid-cols-4 sm:px-6">
          <div className="space-y-2">
            <div className="text-sm font-extrabold text-[var(--text-primary)]">KnowledgeBytes Studio</div>
            <p className="leading-relaxed">
              Visual-first CS &amp; Engineering platform modeled on human cognitive science:
              analogies first, live step-traces, and SM-2 spaced repetition.
            </p>
          </div>
          <div className="space-y-1.5">
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--text-primary)]">
              Courses
            </div>
            <Link to="/courses/dsa" className="block hover:text-[var(--accent-primary)]">
              Data Structures &amp; Algorithms (28 Labs)
            </Link>
            <Link to="/courses/system-design" className="block hover:text-[var(--accent-primary)]">
              System Design ({systemDesignTrack.lessons.length} Labs)
            </Link>
            <Link to="/courses/computer-hardware" className="block hover:text-[var(--accent-primary)]">
              Computer Hardware 3D (12 Labs)
            </Link>
            <Link to="/courses/high-performance-computing" className="block hover:text-[var(--accent-primary)]">
              High Performance Computing (12 Labs)
            </Link>
            <Link to="/courses/operating-systems" className="block hover:text-[var(--accent-primary)]">Operating Systems (12 Labs)</Link>
            <Link to="/courses/distributed-ai-infra" className="block hover:text-[var(--accent-primary)]">Distributed AI &amp; Inference Systems (12 Labs)</Link>
            <Link to="/courses/database-internals" className="block hover:text-[var(--accent-primary)]">Database Internals ({databaseTrack.lessons.length} Labs)</Link>
          </div>
          <div className="space-y-1.5">
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--text-primary)]">
              Learning Science Tools
            </div>
            <Link to="/review" className="block hover:text-[var(--accent-primary)]">
              SM-2 Interleaved Review Deck
            </Link>
            <Link to="/courses/dsa/graph" className="block hover:text-[var(--accent-primary)]">
              DSA Concept Dependency Graph
            </Link>
            <Link to="/courses/computer-hardware/explore-3d" className="block hover:text-[var(--accent-primary)]">
              Interactive 3D PC Teardown
            </Link>
          </div>
          <div className="space-y-1.5">
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--text-primary)]">
              Platform
            </div>
            <p>Local-first progress storage · Zero accounts required · Keyboard friendly (⌘K, ?)</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export function App() {
  const basename = import.meta.env.BASE_URL ?? '/';
  return (
    <LearningProvider>
      <BrowserRouter basename={basename}>
        <AppShell />
      </BrowserRouter>
    </LearningProvider>
  );
}

export default App;
