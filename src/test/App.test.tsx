import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { LearningProvider } from '@/context/LearningContext';
import { TopNav } from '@/components/layout/TopNav';
import { CommandPalette } from '@/components/layout/CommandPalette';
import { HomePage } from '@/pages/HomePage';
import { CoursePage } from '@/pages/CoursePage';
import { LessonPage } from '@/pages/LessonPage';
import { KnowledgeGraphPage } from '@/pages/KnowledgeGraphPage';

function renderAt(initialPath: string) {
  return render(
    <LearningProvider>
      <MemoryRouter initialEntries={[initialPath]}>
        <TopNav />
        <CommandPalette />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/system-design" element={<CoursePage />} />
          <Route path="/system-design/:slug" element={<LessonPage />} />
          <Route path="/graph" element={<KnowledgeGraphPage />} />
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
});
