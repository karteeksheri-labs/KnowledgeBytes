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
import { HardwareExplorer3DPage } from '@/pages/HardwareExplorer3DPage';

function renderAt(initialPath: string) {
  return render(
    <LearningProvider>
      <MemoryRouter initialEntries={[initialPath]}>
        <TopNav />
        <CommandPalette />
        <ShortcutsModal />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/courses/:trackSlug" element={<CoursePage />} />
          <Route path="/courses/:trackSlug/lessons/:slug" element={<LessonPage />} />
          <Route path="/courses/:trackSlug/graph" element={<KnowledgeGraphPage />} />
          <Route path="/courses/:trackSlug/review" element={<FlashcardReviewPage />} />
          <Route path="/courses/:trackSlug/explore-3d" element={<HardwareExplorer3DPage />} />
        </Routes>
      </MemoryRouter>
    </LearningProvider>
  );
}

describe('KnowledgeBytes Multi-Course App integration', () => {
  it('renders HomePage with both active courses and allows toggling theme', () => {
    renderAt('/');
    expect(screen.getByText(/Simulate & dissect the system/i)).toBeInTheDocument();
    expect(screen.getByText(/Computer Hardware: 3D Component Architecture/i)).toBeInTheDocument();

    const themeBtn = screen.getByLabelText(/Switch to/i);
    fireEvent.click(themeBtn);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('opens Courses dropdown switcher to list all tracks', () => {
    renderAt('/');
    const switcher = screen.getByRole('button', { name: /Switch course/i });
    fireEvent.click(switcher);
    expect(screen.getByText(/Active Interactive Courses \(2\)/i)).toBeInTheDocument();
  });

  it('renders System Design CoursePage with all 5 modules', () => {
    renderAt('/courses/system-design');
    expect(
      screen.getByRole('heading', { name: /Foundations & Scale Mindset/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /Real-World Architecture Case Studies/i })
    ).toBeInTheDocument();
  });

  it('renders Computer Hardware CoursePage and Full-PC 3D Teardown Explorer', async () => {
    renderAt('/courses/computer-hardware/explore-3d');
    expect(screen.getByText(/Inside a Computer: Interactive 3D Hardware Assembly/i)).toBeInTheDocument();
    expect(await screen.findByText(/Full Desktop Computer 3D Assembly/i)).toBeInTheDocument();
    expect(screen.getByText(/Common Failure Symptoms/i)).toBeInTheDocument();
  });

  it('renders Hardware CPU lesson with 3D anatomy sub-parts and functional pipeline simulator', async () => {
    renderAt('/courses/computer-hardware/lessons/cpu-central-processing-unit');
    expect(await screen.findByText(/3D CPU \(Central Processing Unit\) Inspector/i)).toBeInTheDocument();
    expect(await screen.findByText(/CPU 5-Stage Pipeline & Cache-Stall Simulator/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Where It Lives/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/Why It Matters/i).length).toBeGreaterThanOrEqual(1);
  });

  it('auto-verifies experiment and renders code blueprint & notes on Consistent Hashing lesson', async () => {
    renderAt('/courses/system-design/lessons/sharding-consistent-hashing');
    expect(
      await screen.findByText(/Interactive Consistent Hashing Ring/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/Consistent Hash Ring Lookup/i)).toBeInTheDocument();
    expect(screen.getByText(/Personal Engineering Notes/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Add Server/i }));
    expect(screen.getByText(/1\/3 completed/i)).toBeInTheDocument();
  });

  it('renders FlashcardReviewPage and flips card', () => {
    renderAt('/courses/computer-hardware/review');
    expect(screen.getByText(/Computer Hardware Flashcard Review/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Reveal Answer/i }));
    expect(screen.getByText(/ANSWER \/ MENTAL MODEL/i)).toBeInTheDocument();
  });

  it('opens keyboard shortcuts modal when ? is pressed', () => {
    renderAt('/');
    fireEvent.keyDown(window, { key: '?' });
    expect(screen.getByRole('dialog', { name: /Keyboard shortcuts/i })).toBeInTheDocument();
  });
});
