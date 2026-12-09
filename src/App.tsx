import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LearningProvider } from './context/LearningContext';
import { TopNav } from './components/layout/TopNav';
import { CommandPalette } from './components/layout/CommandPalette';
import { ShortcutsModal } from './components/layout/ShortcutsModal';
import { HomePage } from './pages/HomePage';
import { CoursePage } from './pages/CoursePage';
import { KnowledgeGraphPage } from './pages/KnowledgeGraphPage';
import { LessonPage } from './pages/LessonPage';
import { FlashcardReviewPage } from './pages/FlashcardReviewPage';

export const AppShell: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <TopNav />
      <CommandPalette />
      <ShortcutsModal />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/system-design" element={<CoursePage />} />
          <Route path="/system-design/:slug" element={<LessonPage />} />
          <Route path="/graph" element={<KnowledgeGraphPage />} />
          <Route path="/review" element={<FlashcardReviewPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] py-6 text-center text-xs text-[var(--text-muted)]">
        KnowledgeBytes · Visual Interactive Engineering Database · Built for static GitHub Pages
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
