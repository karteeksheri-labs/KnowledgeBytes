import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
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
import { AiExplorer3DPage } from '@/pages/AiExplorer3DPage';
import { useParams } from 'react-router-dom';

const TestExplorer3DRouter = () => {
  const { trackSlug } = useParams<{ trackSlug?: string }>();
  return trackSlug === 'artificial-intelligence' ? <AiExplorer3DPage /> : <HardwareExplorer3DPage />;
};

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
          <Route path="/courses/:trackSlug/explore-3d" element={<TestExplorer3DRouter />} />
          <Route path="/review" element={<FlashcardReviewPage />} />
        </Routes>
      </MemoryRouter>
    </LearningProvider>
  );
}

describe('KnowledgeBytes Multi-Course App integration', () => {
  it('renders HomePage with 8 courses, interactive hero tabs, and theme toggle', () => {
    renderAt('/');
    expect(screen.getByText(/Artificial Intelligence: Zero to Frontier/i)).toBeInTheDocument();
    expect(screen.getByText(/Data Structures & Algorithms: Visual Mastery/i)).toBeInTheDocument();
    expect(screen.getByText(/Computer Hardware: 3D Component Architecture/i)).toBeInTheDocument();

    // Test interactive hero tabs (DSA -> CAP -> CPU)
    fireEvent.click(screen.getByRole('button', { name: /CAP Lab/i }));
    expect(screen.getByText(/CAP PARTITION SIMULATOR/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'HPC Cluster' }));
    fireEvent.click(screen.getByRole('button', { name: '4 nodes' }));
    expect(screen.getByText('16 allocated cores')).toBeInTheDocument();

    const themeBtn = screen.getByLabelText(/Switch to/i);
    fireEvent.click(themeBtn);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('opens Courses dropdown switcher to list all 8 tracks', () => {
    renderAt('/');
    const switcher = screen.getByRole('button', { name: /Switch course/i });
    fireEvent.click(switcher);
    expect(screen.getByText(/Active Interactive Courses \(8\)/i)).toBeInTheDocument();
  });

  it('renders Flagship AI Course in Everyone Mode by default, filters 180+ AI Terminology Encyclopedia, and toggles Go Deeper inside a lab', async () => {
    renderAt('/courses/artificial-intelligence');
    expect(
      screen.getByRole('heading', { name: /Artificial Intelligence: Zero to Frontier/i })
    ).toBeInTheDocument();

    // Everyone mode active by default on this track
    const everyoneBtn = screen.getByRole('button', { name: /Everyone \(Intuition First\)/i });
    expect(everyoneBtn.className).toContain('bg-violet-600');

    // Search 180+ AI Terminology Encyclopedia and jump into a live lab
    const searchInput = screen.getByRole('searchbox', {
      name: /Search AI terminology encyclopedia/i,
    });
    fireEvent.change(searchInput, { target: { value: 'Model Context Protocol' } });
    const encyclopedia = screen.getByRole('region', { name: /AI Terminology Encyclopedia/i });
    fireEvent.click(within(encyclopedia).getByRole('link', { name: /Open Lab/i }));

    const lab = await screen.findByRole('region', {
      name: /Interactive Lab: ReAct Agent & MCP Tool-Execution Loop Tracer/i,
    });
    // Deep sections are hidden in Everyone Mode until toggled
    expect(screen.queryByRole('heading', { name: /Engineering Trade-Offs/i })).not.toBeInTheDocument();

    // Toggle Go Deeper
    fireEvent.click(screen.getByRole('button', { name: /^Go Deeper$/i }));
    expect(await screen.findByRole('heading', { name: /Engineering Trade-Offs/i })).toBeInTheDocument();

    // Auto-verify guided experiment in the AI lab
    fireEvent.click(within(lab).getByRole('button', { name: /Allow Tools \/ MCP: ON/i }));
    expect(within(lab).getByText(/1\/3 completed/i)).toBeInTheDocument();
  });

  it('renders 3D AI Latent & Neural Space Explorer and switches between 3D worlds', () => {
    renderAt('/courses/artificial-intelligence/explore-3d');
    expect(
      screen.getByRole('heading', { name: /Inside Artificial Intelligence: Interactive 3D Worlds/i })
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /2\. 3D Loss Landscape/i }));
    expect(screen.getAllByText(/Adam Optimizer \(Cyan Sphere\)/i).length).toBeGreaterThanOrEqual(1);
    fireEvent.click(screen.getByRole('button', { name: /3\. 3D Transformer Stack/i }));
    expect(screen.getAllByText(/2\. Multi-Head Self-Attention/i).length).toBeGreaterThanOrEqual(1);
  });

  it.each([
    ['database-internals', 'Database Internals', 'Databases', 'Group commit', 'Write-ahead logging & durable commit', 'WAL durability and crash points'],
    ['operating-systems', 'Operating Systems', 'OS', 'Copy-on-write', 'Fork & copy-on-write', 'Fork and copy-on-write'],
    ['distributed-ai-infra', 'Distributed AI & Inference Systems', 'Distributed AI', 'Speculative decoding', 'Speculative decoding & verification', 'Speculative token verifier'],
  ])('opens a glossary-linked lab in %s', async (slug, title, shortTitle, term, lesson, lab) => {
    renderAt('/courses/' + slug);
    expect(screen.getByRole('heading', { name: title })).toBeInTheDocument();
    fireEvent.click(screen.getByText(shortTitle + ' terminology'));
    const input = screen.getByRole('searchbox', { name: 'Search ' + shortTitle + ' terminology' });
    fireEvent.change(input, { target: { value: term } });
    fireEvent.click(within(input.closest('details')!).getByRole('link', { name: lesson + ' →' }));
    expect(await screen.findByRole('region', { name: 'Interactive Lab: ' + lab })).toBeInTheDocument();
  });

  it('opens an HPC lab from a glossary search and verifies a guided experiment', async () => {
    renderAt('/courses/high-performance-computing');
    expect(screen.getByRole('heading', { name: 'High Performance Computing' })).toBeInTheDocument();
    fireEvent.click(screen.getByText('HPC terminology'));
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search HPC terminology' }), { target: { value: 'Allreduce' } });
    const glossary = screen.getByRole('searchbox').closest('details')!;
    fireEvent.click(within(glossary).getByRole('link', { name: /MPI ranks/ }));
    const lab = await screen.findByRole('region', { name: /Interactive Lab: MPI collective trace/ });
    fireEvent.click(within(lab).getByRole('button', { name: 'Allreduce' }));
    fireEvent.change(within(lab).getByRole('slider'), { target: { value: '6' } });
    expect(within(lab).getByRole('img')).toHaveAccessibleName(/36, 36, 36, 36, 36, 36, 36, 36/);
    expect(within(lab).getByText(/1\/3 completed/)).toBeInTheDocument();
    fireEvent.click(within(lab).getByRole('button', { name: /Reset/ }));
    expect(within(lab).getByRole('slider')).toHaveValue('1');
  });

  it('renders HPC Module 5 performance optimization lesson with Visual Technique Atlas and auto-verifying lab', async () => {
    renderAt('/courses/high-performance-computing/lessons/hpc-opt-gpu-mem');
    expect(screen.getByText(/32 Tollbooths vs\. Single-Lane Funnel/i)).toBeInTheDocument();
    expect(screen.getByText(/Visual Optimization Technique Atlas \(4 Industry Patterns\)/i)).toBeInTheDocument();
    const lab = await screen.findByRole('region', { name: /Interactive Lab: GPU 32-bank shared SRAM & fusion inspector/i });
    fireEvent.click(within(lab).getByRole('button', { name: 'Padded [32][33]' }));
    fireEvent.change(within(lab).getByRole('slider'), { target: { value: '32' } });
    expect(within(lab).getByText(/1\/3 completed/i)).toBeInTheDocument();
  });

  it('renders DSA CoursePage with all 8 modules and ZPD recommendation', () => {
    renderAt('/courses/dsa');
    expect(
      screen.getByRole('heading', { name: /Algorithmic Thinking & Math Foundations/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /Dynamic Programming Mastery/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/Recommended Next \(ZPD\)/i)).toBeInTheDocument();
  });

  it('renders DSA Binary Search lesson with analogy, predict-first challenge, complexity card, and interactive lab', async () => {
    renderAt('/courses/dsa/lessons/binary-search-divide-conquer');
    expect(screen.getByText(/Concrete → Abstract/i)).toBeInTheDocument();
    expect(screen.getByText(/Predict Before You Run/i)).toBeInTheDocument();
    expect(screen.getByText(/Speed & Memory Cheat Sheet/i)).toBeInTheDocument();
    expect(
      await screen.findByText(/Binary Search Halving vs\. Linear Scan Visualizer/i)
    ).toBeInTheDocument();

    // Predict-first click reveals explanation
    fireEvent.click(screen.getByRole('button', { name: /30 comparisons/i }));
    expect(screen.getByText(/Great intuition!/i)).toBeInTheDocument();
  });

  it('renders System Design CoursePage with all 8 modules, interactive preview, and terminology glossary', async () => {
    renderAt('/courses/system-design');
    expect(
      screen.getByRole('heading', { name: /Foundations & Scale Mindset/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /Staff\+ FinTech, Geo, Concurrency & AI Systems/i })
    ).toBeInTheDocument();
    expect(await screen.findByText(/From 1 server to global cells/i)).toBeInTheDocument();
    expect(screen.getByText(/System Design terminology/i)).toBeInTheDocument();
  });

  it('renders Staff+ Payments Ledger case study with analogy, predict-first, scale profile, interview playbook, and auto-verified lab', async () => {
    renderAt('/courses/system-design/lessons/design-payments-ledger');
    expect(screen.getByText(/Concrete → Abstract/i)).toBeInTheDocument();
    expect(screen.getByText(/Predict Before You Run/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Scale & Latency Profile/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Staff System Design Interview Playbook/i)).toBeInTheDocument();
    expect(
      await screen.findByText(/Stripe-Style Payments & Double-Entry Ledger Lab/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^POST \/v1\/charges \(\$50\.00\)$/i }));
    expect(screen.getByText(/1\/3 completed/i)).toBeInTheDocument();
  });

  it('renders Computer Hardware CoursePage and Full-PC 3D Teardown Explorer', async () => {
    renderAt('/courses/computer-hardware/explore-3d');
    expect(screen.getByText(/Inside a Computer: Interactive 3D Hardware Assembly/i)).toBeInTheDocument();
    expect(
      await screen.findByText(/Full Desktop Computer 3D Assembly/i, {}, { timeout: 4000 })
    ).toBeInTheDocument();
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

  it('renders Global Interleaved SM-2 FlashcardReviewPage and rates cards', () => {
    renderAt('/review');
    expect(screen.getByText(/Interleaved SM-2 Flashcard Review/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Reveal Answer/i }));
    expect(screen.getByText(/ANSWER \/ MENTAL MODEL/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /\[3\].*Good/i }));
    expect(screen.getByText(/Reviewed:/i)).toBeInTheDocument();
  });

  it('renders 8-module DSA KnowledgeGraphPage with clean column headers without trailing commas', () => {
    renderAt('/courses/dsa/graph');
    expect(screen.getByText(/How DSA Mastery Concepts Connect/i)).toBeInTheDocument();
    expect(screen.getByText('3. HASHING')).toBeInTheDocument();
    expect(screen.queryByText('3. HASHING,')).not.toBeInTheDocument();
  });

  it('opens keyboard shortcuts modal when ? is pressed', () => {
    renderAt('/');
    fireEvent.keyDown(window, { key: '?' });
    expect(screen.getByRole('dialog', { name: /Keyboard shortcuts/i })).toBeInTheDocument();
  });
});
