import { ink } from '../hpc/diagram';
import type { FrameBuilder } from '../hpc/diagram';
import { Lanes } from '../systems/visuals';

const reuseTrace = ['A', 'B', 'C', 'A', 'D', 'A'] as const;
const writeTrace = ['A', 'B', 'C', 'D', 'SYNC', 'D'] as const;
type BufferPage = { id: string; loaded: number; used: number; dirty: boolean };

export function bufferTrace(scenario: number, step: number) {
  const requests = scenario === 2 ? writeTrace : reuseTrace;
  const frames: BufferPage[] = [];
  const history: { frames: BufferPage[]; event: string }[] = [];
  let hits = 0;
  let loads = 0;
  let writes = 0;
  let walStable = false;
  let detail = 'The buffer pool starts empty.';
  requests.slice(0, step).forEach((id, tick) => {
    let event: string;
    const resident = frames.find(page => page.id === id);
    if (id === 'SYNC') {
      walStable = true;
      event = 'Sync';
      detail = 'The WAL flush makes the record for dirty page A durable.';
    } else if (resident) {
      hits++;
      resident.used = tick;
      event = 'Hit';
      detail = `Page ${id} was already resident. The lookup needs no page fetch into this buffer pool.`;
    } else {
      const order = scenario === 1 ? 'loaded' : 'used';
      const victim = frames.length === 3 ? frames.reduce((oldest, page) => page[order] < oldest[order] ? page : oldest) : undefined;
      if (victim?.dirty && !walStable) {
        event = 'Wait';
        detail = 'Page A is dirty and the chosen victim. The toy engine waits until its WAL record is durable before writing it back.';
      } else {
        const dirty = scenario === 2 && tick === 0;
        const page = { id, loaded: tick, used: tick, dirty };
        loads++;
        event = 'Miss';
        if (victim) {
          frames[frames.indexOf(victim)] = page;
          writes += Number(victim.dirty);
          detail = victim.dirty ? `Write dirty page ${victim.id} back, then load ${id} into its frame.` : `Evict clean page ${victim.id} and load ${id} into its frame.`;
        } else {
          frames.push(page);
          detail = dirty ? 'Load A into a free frame and modify it. A is now dirty.' : `Load ${id} into a free frame.`;
        }
      }
    }
    history.push({ frames: frames.map(page => ({ ...page })), event });
  });
  return { requests, history, hits, loads, writes, detail };
}

export const buffer: FrameBuilder = (scenario, step) => {
  const { requests, history, hits, loads, writes, detail } = bufferTrace(scenario, step);
  const colors: Record<string, string> = { A: ink.cyan, B: ink.violet, C: ink.teal, D: '#f9a8d4' };
  return {
    picture: <Lanes title="Three frames · one page request per step" cursor={step} rows={[
      { name: 'Request', cells: requests.map(id => ({ text: id, color: colors[id] })) },
      ...[0, 1, 2].map(slot => ({
        name: 'Frame ' + (slot+1), cells: requests.map((_, i) => {
          const page = history[i]?.frames[slot];
          return { text: page ? page.id + (page.dirty ? '*' : '') : '·', color: page?.dirty ? ink.amber : page && colors[page.id] };
        }),
      })),
      { name: 'Outcome', cells: requests.map((_, i) => {
        const event = history[i]?.event;
        return { text: event ?? '·', color: event === 'Wait' ? ink.amber : event === 'Hit' ? ink.teal : undefined };
      }) },
    ]} footer="* dirty page   SYNC flushes WAL   Wait defers the fetch" />,
    metrics: { Hits: String(hits), 'Page loads': String(loads), Writebacks: String(writes), 'Last action': history.at(-1)?.event ?? '—' },
    caption: detail,
  };
};
