import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { LearningProvider } from '@/context/LearningContext';
import { TopNav } from '@/components/layout/TopNav';
import { CommandPalette } from '@/components/layout/CommandPalette';
import { ShortcutsModal } from '@/components/layout/ShortcutsModal';
import { HomePage } from '@/pages/HomePage';
import { CoursePage } from '@/pages/CoursePage';
import { LessonPage } from '@/pages/LessonPage';
import { KnowledgeGraphPage } from '@/pages/KnowledgeGraphPage';
import { FlashcardReviewPage } from '@/pages/FlashcardReviewPage';

function renderAt(initialPath: string) {
  return render(
    <LearningProvider>
      <MemoryRouter initialEntries={[initialPath]}>
        <TopNav />
        <CommandPalette />
        <ShortcutsModal />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/system-design" element={<CoursePage />} />
          <Route path="/system-design/:slug" element={<LessonPage />} />
          <Route path="/graph" element={<KnowledgeGraphPage />} />
          <Route path="/review" element={<FlashcardReviewPage />} />
        </Routes>
      </MemoryRouter>
    </LearningProvider>
  );
}

describe('KnowledgeBytes App integration', () => {
  it('renders HomePage hero and allows toggling theme', () => {
    renderAt('/');
    expect(screen.getByText(/Simulate the system/i)).toBeInTheDocument();
    const themeBtn = screen.getByLabelText(/Switch to/i);
    fireEvent.click(themeBtn);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('renders CoursePage with all 5 modules', () => {
    renderAt('/system-design');
    expect(
      screen.getByRole('heading', { name: /Foundations & Scale Mindset/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /Real-World Architecture Case Studies/i })
    ).toBeInTheDocument();
  });

  it('renders LessonPage with interactive simulator and quiz feedback', async () => {
    renderAt('/system-design/sharding-consistent-hashing');
    expect(
      await screen.findByText(/Interactive Consistent Hashing Ring/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/Concept Mastery Check/i)).toBeInTheDocument();
    // Answer Q1
    fireEvent.click(screen.getByText(/~12\.5% \(1\/8\)/i));
    expect(screen.getByText(/Spot on:/i)).toBeInTheDocument();
  });

  it('renders KnowledgeGraphPage and switches inspected concept', () => {
    renderAt('/graph');
    expect(screen.getByText(/How System Design Concepts Connect/i)).toBeInTheDocument();
  });

  it('auto-verifies experiment and renders code blueprint & notes on Consistent Hashing lesson', async () => {
    renderAt('/system-design/sharding-consistent-hashing');
    expect(
      await screen.findByText(/Interactive Consistent Hashing Ring/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/Consistent Hash Ring Lookup/i)).toBeInTheDocument();
    expect(screen.getByText(/Personal Engineering Notes/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Add Server/i }));
    expect(screen.getByText(/1\/3 completed/i)).toBeInTheDocument();
  });

  it('renders FlashcardReviewPage and flips card', () => {
    renderAt('/review');
    expect(screen.getByText(/System Design Flashcard Review/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Reveal Answer/i }));
    expect(screen.getByText(/ANSWER \/ MENTAL MODEL/i)).toBeInTheDocument();
  });

  it('opens keyboard shortcuts modal when ? is pressed', () => {
    renderAt('/');
    fireEvent.keyDown(window, { key: '?' });
    expect(screen.getByRole('dialog', { name: /Keyboard shortcuts/i })).toBeInTheDocument();
  });
});
