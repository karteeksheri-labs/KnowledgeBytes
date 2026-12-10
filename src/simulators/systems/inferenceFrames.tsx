import { Diagram, ink, Label, range, type FrameBuilder } from '../hpc/diagram';
import { idColor, Lanes, type Lane } from './visuals';

export const tokens: FrameBuilder = (s, passes) => {
  const prompt = [4, 8, 16][s];
  return {
    picture: <Lanes title="From prompt to generated tokens" rows={[
      { name: 'Prompt', cells: range(prompt).map((_, i) => ({ text: String(i + 1), color: ink.violet })) },
      { name: 'Output', cells: range(passes + 1).map((_, i) => ({ text: String(i + 1), color: i === 0 ? ink.amber : ink.teal })) },
    ]} footer="Violet = prompt   Amber = first output   Teal = decode" />,
    metrics: { 'Prompt tokens': String(prompt), 'Decode passes': String(passes), 'Emitted tokens': String(passes + 1), 'Cached positions': String(prompt + passes) },
    caption: 'Prefill computes the prompt’s keys and values and predicts the first output. Each decode pass consumes the previous output, appends its KV state, and predicts another token.'
  };
};

export const weights: FrameBuilder = (s, params) => {
  const bits = [16, 8, 4][s], gb = params * bits / 8;
  return {
    picture: <Diagram title={params + ' billion parameters occupy ' + gb + ' GB'} height={153}>
      <Label x={17} y={23} color={ink.white} size={11}>Raw model weights · 32 GB device</Label>
      {range(32).map(i => <g key={i}>
        <rect x={18 + (i % 16) * 23} y={42 + Math.floor(i / 16) * 30} width={20} height={22} rx={3} fill={ink.dim} />
        {gb > i && <rect x={18 + (i % 16) * 23} y={42 + Math.floor(i / 16) * 30} width={Math.min(1, gb - i) * 20} height={22} rx={3} fill={idColor(s)} />}
      </g>)}
      <Label x={18} y={123}>Each tile = 1 decimal GB</Label>
      <Label x={382} y={123} align="end" color={ink.teal}>{gb} GB occupied</Label>
    </Diagram>, metrics: { Precision: bits + ' bits', Parameters: params + ' B', Weights: gb + ' GB', 'Raw space left': (32 - gb) + ' GB' },
    caption: 'Weight-only accounting excludes quantization metadata, activations, KV cache, and runtime workspaces. Measure output quality and kernel performance separately.'
  };
};

const pool = [5, 1, 9, 3, 7, 11, 0, 6, 2, 10, 4, 8];
export const pages: FrameBuilder = (s, n) => {
  const size = 2 ** (s + 1), blocks = Math.ceil(n / size);
  return {
    picture: <Diagram title={blocks + ' logical KV blocks mapped into the physical pool'} height={194}>
      <Label x={16} y={21} size={11} color={ink.white}>Logical block table → physical pool</Label>
      <Label x={16} y={42} color={ink.cyan}>{pool.slice(0, blocks).map(p => 'P' + p).join('  ')}</Label>
      {range(12).map(p => {
        const b = pool.indexOf(p), used = Math.max(0, Math.min(size, n - b * size));
        const x = 18 + (p % 4) * 92, y = 56 + Math.floor(p / 4) * 38;
        return <g key={p}><rect x={x} y={y} width={84} height={31} rx={4} fill={ink.dim} stroke={used > 0 ? ink.cyan : ink.line} />
          <Label x={x + 5} y={y + 12} size={8}>P{p} {used > 0 ? '← L' + b : ''}</Label>
          {range(size).map(j => <rect key={j} x={x + 5 + j * (74 / size)} y={y + 18} width={74 / size - 1} height={7} fill={j < used ? ink.cyan : ink.line} />)}</g>;
      })}
      <Label x={18} y={181}>Lit slots hold cached token positions.</Label>
    </Diagram>, metrics: { 'Page size': size + ' tokens', 'Pages mapped': String(blocks), 'Slots held': String(blocks * size), 'Tail waste': String(blocks * size - n) },
    caption: 'Logical block order follows the sequence. Each table entry names an independently allocated physical page. Only the final page can be partially occupied in this model.'
  };
};

export const prefix: FrameBuilder = (s, common) => {
  const requests = s + 2, shared = Math.floor(common / 4), total = shared + requests * (4 - shared);
  return {
    picture: <Lanes title="KV references · four blocks per request" rows={range(requests).map(r => ({
      name: 'Request ' + (r + 1), cells: range(4).map(b => b < shared ? { text: 'S' + b, color: ink.teal } : { text: 'R' + (r + 1) + '·' + b, color: idColor(r) }),
    }))} footer="Identical S labels refer to one physical block." />,
    metrics: { Requests: String(requests), 'Shared blocks': String(shared), 'Physical blocks': String(total), 'Blocks saved': String(requests * 4 - total) },
    caption: `Each request has 16 tokens. ${common} initial tokens match. The allocator shares only completed four-token prefix blocks with equivalent model and positional state.`
  };
};

export const tensor: FrameBuilder = (s, value) => {
  const shards = 2 ** s, width = 4 / shards, x = [value, 2, 1, 3], weights = [1, 2, 3, 4];
  const partials = range(shards).map(r => x.slice(r * width, (r + 1) * width).reduce((sum, v, i) => sum + v * weights[r * width + i], 0));
  const sum = partials.reduce((a, b) => a + b, 0);
  return {
    picture: <Diagram title={'Sharded dot product gives ' + sum} height={177}>
      <Label x={17} y={22} size={11} color={ink.white}>Input features × weights</Label>
      {range(4).map(i => <g key={i}><rect x={17 + 92 * i} y={35} width={84} height={29} rx={4} fill={idColor(Math.floor(i / width))} />
        <Label x={59 + 92 * i} y={54} align="middle" color="#102232">{x[i]} × {weights[i]}</Label></g>)}
      {partials.map((p, r) => {
        const cx = 13 + (r + .5) * 368 / shards;
        return <g key={r}><path d={`M${cx} 66v14 M${cx} 111L200 138`} stroke={idColor(r)} />
          <Label x={cx} y={98} align="middle" color={ink.white}>GPU {r} · {p}</Label></g>;
      })}
      <rect x={131} y={132} width={138} height={28} rx={5} fill={ink.dim} stroke={ink.teal} />
      <Label x={200} y={150} align="middle" color={ink.teal}>SUM = {sum}</Label>
    </Diagram>, metrics: { Shards: String(shards), 'Weights / GPU': String(width), 'Partial sums': partials.join(' + '), Output: String(sum) },
    caption: 'Split the input-feature dimension across devices. Each device computes its own partial dot product. Summing the partial results restores the unsharded output.'
  };
};

export const pipeline: FrameBuilder = (s, batches) => {
  const stages = s + 2, ticks = batches + stages - 1, busy = batches * stages;
  const rows = range(stages).map(r => ({
    name: 'Stage ' + (r + 1), cells: range(ticks).map(t => {
      const b = t - r;
      return b >= 0 && b < batches ? { text: String(b + 1), color: idColor(b) } : { text: '·' };
    })
  }));
  return {
    picture: <Lanes title="Model stages × pipeline ticks" rows={rows} footer="Numbers identify microbatches. Empty slots are bubbles." />,
    metrics: { Stages: String(stages), 'Wall ticks': String(ticks), 'Idle slots': String(stages * ticks - busy), Utilization: Math.round(100 * batches / ticks) + '%' },
    caption: 'Every microbatch moves one balanced stage per tick. This forward-only model omits network transfer time. A single request still traverses all stages.'
  };
};

const lengths = [4, 1, 3, 2, 1, 2];
export function batchTrace(policy: number) {
  const slots = policy === 0 ? 1 : 2, lanes = Array<number>(slots).fill(-1), left = [...lengths];
  let next = 0;
  return range(lengths.reduce((total, tokens) => total + tokens, 0)).map(() => {
    if (policy !== 1 || lanes.every(j => j < 0 || left[j] === 0)) {
      for (let i = 0; i < slots; i++) {
        if ((lanes[i] < 0 || left[lanes[i]] === 0) && next < left.length) lanes[i] = next++;
      }
    }
    const active = lanes.map(j => j >= 0 && left[j] > 0 ? j : -1);
    active.forEach(j => { if (j >= 0) left[j]--; });
    return { active, finished: left.filter(n => n === 0).length };
  });
}
export const batch: FrameBuilder = (s, t) => {
  const trace = batchTrace(s), done = trace.slice(0, t), slots = s === 0 ? 1 : 2;
  const emitted = done.reduce((n, step) => n + step.active.filter(j => j >= 0).length, 0);
  const rows = range(slots).map(r => ({
    name: 'Slot ' + (r + 1), cells: trace.map(step => {
      const j = step.active[r]; return j < 0 ? { text: '·' } : { text: String.fromCharCode(65 + j), color: idColor(j) };
    })
  }));
  return {
    picture: <Lanes title="Who receives the next decode token?" rows={rows} cursor={t} footer="A–F need 4, 1, 3, 2, 1, 2 output tokens respectively." />,
    metrics: { 'Decode tick': String(t), 'Tokens emitted': String(emitted), 'Finished': (done.at(-1)?.finished ?? 0) + '/6', 'Slot use': t ? Math.round(100 * emitted / (slots * t)) + '%' : '—' },
    caption: 'All six requests are ready at time zero. Each occupied slot emits one token per tick. Static groups advance together. Continuous batching admits queued requests when a slot becomes free.'
  };
};

export const draft: FrameBuilder = (s, k) => {
  const accepted = Math.min(k, [k, 2, 0][s]), full = accepted === k;
  return {
    picture: <Lanes title="Greedy draft and target verification" rows={[
      { name: 'Draft', cells: range(k).map(i => ({ text: 'd' + (i + 1), color: i < accepted ? ink.teal : i === accepted ? ink.amber : undefined })) },
      { name: 'Committed', cells: [...range(accepted).map(i => ({ text: 'd' + (i + 1), color: ink.teal })), { text: full ? 'bonus' : 'fix', color: ink.violet }] },
    ]} footer="Teal = accepted prefix   Violet = target token" />,
    metrics: { Proposed: String(k), Accepted: String(accepted), Discarded: String(k - accepted), Committed: String(accepted + 1) },
    caption: full ? 'All proposed tokens match the target model’s greedy choices. The same verification pass also supplies the next target token.' : 'At the first mismatch the target commits its own next token. Later proposals depend on the rejected prefix and are discarded.'
  };
};

const centers = [[2, 2], [6, 2], [2, 6], [6, 6]];
const points = [[[1, 1], [2, 2], [3, 2]], [[4.1, 2], [6, 1], [7, 3]], [[1, 5], [2, 6], [3, 7]], [[5, 6], [6, 7], [7, 5]]];
const queries = [[2.2, 2], [3.9, 2], [7.3, 7.5]];
const distance = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export function probeIndex(s: number, probes: number) {
  const q = queries[s], lists = range(4).sort((a, b) => distance(centers[a], q) - distance(centers[b], q)).slice(0, probes);
  const nearest = (vectors: number[][]) => vectors.reduce((best, p) => distance(p, q) < distance(best, q) ? p : best);
  return { q, lists, found: nearest(lists.flatMap(i => points[i])), exact: nearest(points.flat()) };
}
export const index: FrameBuilder = (s, probes) => {
  const { q, lists, found, exact } = probeIndex(s, probes);
  const x = (n: number) => 32 + n * 24, y = (n: number) => 165 - n * 17;
  return {
    picture: <Diagram title={'Vector query probes ' + probes + ' inverted lists'} height={193}>
      <Label x={17} y={21} size={11} color={ink.white}>Nearest-neighbor retrieval · L2</Label>
      <path d="M32 29V165H224 M128 29V165 M32 97H224" stroke={ink.line} fill="none" />
      {points.flatMap((group, l) => group.map(([a, b], i) => <circle key={l + '-' + i} cx={x(a)} cy={y(b)} r={4} fill={lists.includes(l) ? idColor(l) : ink.line} />))}
      <path d={`M${x(q[0])} ${y(q[1])}L${x(found[0])} ${y(found[1])}`} stroke="white" />
      <circle cx={x(found[0])} cy={y(found[1])} r={7} stroke="white" fill="none" />
      <path d={`M${x(q[0])} ${y(q[1]) - 5}l5 5 -5 5 -5 -5Z`} fill={ink.amber} />
      <Label x={244} y={62} color={ink.amber}>◆ Query</Label>
      <Label x={244} y={84}>○ Returned neighbor</Label>
      <Label x={244} y={116} color={ink.teal}>Scanned lists</Label>
      <Label x={244} y={135}>{lists.map(i => 'L' + i).join('  ')}</Label>
      <Label x={18} y={183}>Lit points were scored against the query.</Label>
    </Diagram>, metrics: { 'Lists probed': probes + '/4', Candidates: String(probes * 3), 'L2 distance': distance(found, q).toFixed(2), 'Recall@1': found === exact ? '1' : '0' },
    caption: 'Rank the coarse centroids first, then score points in the selected lists. The white ring marks the returned point. Recall compares it with exhaustive search over all twelve vectors.'
  };
};

const arrivals = [0, 0, 1, 2, 3, 4], prefill = [4, 1, 1, 2, 1, 1], decode = [3, 1, 2, 1, 2, 1];
export function replicaSchedule(replicas: number) {
  const free = Array<number>(replicas).fill(0);
  return arrivals.map((arrival, i) => {
    const r = free.indexOf(Math.min(...free)), start = Math.max(arrival, free[r]), first = start + prefill[i], end = first + decode[i];
    free[r] = end;
    return { arrival, replica: r, start, first, end };
  });
}
export const serve: FrameBuilder = (s, t) => {
  const replicas = s + 1, jobs = replicaSchedule(replicas), seen = jobs.filter(j => j.first <= t), queued = jobs.filter(j => j.arrival <= t && j.start > t);
  const rows: Lane[] = range(replicas).map(r => ({
    name: 'Replica ' + (r + 1), cells: range(20).map(tick => {
      const i = jobs.findIndex(j => j.replica === r && j.start <= tick && tick < j.end);
      return i < 0 ? { text: '·' } : { text: String.fromCharCode(65 + i) + (tick < jobs[i].first ? 'P' : 'D'), color: idColor(i) };
    })
  }));
  return {
    picture: <Lanes title="Requests across inference replicas" rows={rows} cursor={t} footer="AP = request A in prefill   AD = request A decoding" />,
    metrics: { 'In queue': String(queued.length), 'Completed': jobs.filter(j => j.end <= t).length + '/6', 'Mean TTFT': seen.length ? (seen.reduce((sum, j) => sum + j.first - j.arrival, 0) / seen.length).toFixed(1) + ' ticks' : '—', 'Weight copies': String(replicas) },
    caption: 'Each replica runs one whole request at a time. The first token arrives at prefill completion. Mean time to first token includes only requests that have emitted a token by the cursor.'
  };
};

export const gradient: FrameBuilder = (s, a) => {
  const counts = s === 0 ? [4, 4] : [2, 6];
  const expected = (a * counts[0] + 2 * counts[1]) / 8;
  const reduced = s === 2 ? (a + 2) / 2 : expected;
  return {
    picture: <Lanes title="Eight examples across two workers" rows={counts.map((n, i) => ({
      name: 'Worker ' + (i ? 'B' : 'A'), cells: range(n).map(() => ({ text: String(i ? 2 : a), color: idColor(i) })),
    }))} footer="Each cell is one example’s scalar gradient contribution." />,
    metrics: { 'Local mean A': String(a), 'Local mean B': '2', 'Reduced value': String(reduced), 'Global reference': String(expected) },
    caption: s === 2 ? 'This deliberately incorrect reduction gives both worker means equal weight despite different local batch sizes. Compare the result with the global reference.' : 'Sum the per-example gradients from both workers, then divide by the eight examples in the global batch.'
  };
};
export const trainState: FrameBuilder = (s, workers) => {
  const parts = [2, 2, 8].map((size, i) => s === 2 || (s === 1 && i === 2) ? size / workers : size);
  const total = parts.reduce((a, b) => a + b, 0);
  return {
    picture: <Diagram title={'Persistent state on each of ' + workers + ' workers'} height={78 + workers * 17}>
      <Label x={16} y={21} size={11} color={ink.white}>Persistent state per worker · GB</Label>
      {range(workers).map(r => <g key={r}><Label x={16} y={46 + r * 17}>GPU {r}</Label>
        <rect x={66} y={35 + r * 17} width={312} height={13} rx={2} fill={ink.dim} />
        {parts.map((size, i) => <rect key={i} x={66 + 26 * parts.slice(0, i).reduce((a, b) => a + b, 0)} y={35 + r * 17} width={26 * size} height={13} fill={idColor(i)} />)}</g>)}
      <Label x={16} y={64 + workers * 17}>Cyan weights · Violet gradients · Amber moments</Label>
    </Diagram>, metrics: { Workers: String(workers), 'Weights / GPU': parts[0].toFixed(2) + ' GB', 'Moments / GPU': parts[2].toFixed(2) + ' GB', 'Total / GPU': total.toFixed(2) + ' GB' },
    caption: 'One billion parameters use 2 GB of weights, 2 GB of gradients and 8 GB of optimizer moments. The bars exclude activations, master weights and temporary communication buffers.'
  };
};
