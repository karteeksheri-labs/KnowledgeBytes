import { Diagram, ink, Label, range, type FrameBuilder } from '../hpc/diagram';
import { idColor, Lanes, Steps, type Cell } from './visuals';

export const syscall: FrameBuilder = (s, step) => {
  const op = ['read', 'write', 'read'][s];
  const labels = ['Call', 'Trap', 'Validate', s === 2 ? 'Reject' : 'Copy', 'Return'];
  const bytes = s === 2 || step < 3 ? 0 : 4;
  const mode = step === 0 || step === 4 ? 'User' : 'Kernel';
  const result = step < 4 ? 'Pending' : s === 2 ? 'EBADF' : '4 bytes';
  const events = [
    'The application passes a file descriptor, a buffer, and a four-byte count.',
    'The processor enters a designated kernel entry point and preserves the user return state.',
    s === 2 ? 'Descriptor 9 has no entry in this process. The kernel detects the error.' : 'Descriptor 3 names an open file with the requested access mode.',
    s === 2 ? 'The kernel prepares the error result before touching the buffer.' : s === 0 ? 'Four bytes of cached file data move into the caller’s buffer.' : 'Four user bytes move into the kernel file cache. Durable storage can follow later.',
    s === 2 ? 'The C library reports −1 and sets errno to EBADF.' : 'The process resumes in user mode with a byte count of four.',
  ];
  return {
    picture: <Steps title={op + '() across the privilege boundary'} labels={labels} step={step} detail={mode + ' mode · ' + labels[step]} />,
    metrics: { Mode: mode, Descriptor: String(s === 2 ? 9 : 3), 'Bytes copied': String(bytes), Result: result }, caption: events[step]
  };
};

export const process: FrameBuilder = (s, step) => {
  const paths = [
    ['New', 'Ready', 'Running', 'Blocked', 'Ready', 'Running'],
    ['New', 'Ready', 'Running', 'Ready', 'Running', 'Exited'],
    ['New', 'Ready', 'Running', 'Exited', 'Zombie', 'Reaped'],
  ];
  const events = [
    ['Create', 'Admit', 'Dispatch', 'Read blocks', 'I/O done', 'Dispatch'],
    ['Create', 'Admit', 'Dispatch', 'Timer fires', 'Dispatch', 'Exit'],
    ['Create', 'Admit', 'Dispatch', 'Exit begins', 'Save status', 'Parent waits'],
  ];
  const state = paths[s][step];
  return {
    picture: <Steps title="Process lifecycle" labels={paths[s]} step={step} detail={events[s][step]} />,
    metrics: { PID: '42', State: state, 'On CPU': state === 'Running' ? 'Yes' : 'No', Event: events[s][step] },
    caption: `Event ${step} · ${events[s][step]}. ${state === 'Ready' ? 'The process can run as soon as the scheduler grants it the CPU.' : state === 'Blocked' ? 'The process is waiting for the device and cannot use a CPU slice yet.' : state === 'Zombie' ? 'The kernel retains the exit status for the parent. The child runs no instructions.' : state === 'Reaped' ? 'The parent has collected the exit status and the kernel releases the process record.' : 'Follow the next event to see who controls the transition.'}`
  };
};

const bursts = [6, 2, 2];
export const schedule: FrameBuilder = (s, tick) => {
  const order = s === 1 ? [1, 2, 0] : [0, 1, 2];
  const remaining = [...bursts];
  const timeline: number[] = [];
  while (order.length) {
    const job = order.shift()!;
    const slice = s === 2 ? Math.min(2, remaining[job]) : remaining[job];
    timeline.push(...Array<number>(slice).fill(job));
    remaining[job] -= slice;
    if (remaining[job]) order.push(job);
  }
  const used = timeline.slice(0, tick);
  const names = ['A', 'B', 'C'];
  const counts = names.map((_, i) => used.filter(j => j === i).length);
  return {
    picture: <Lanes title="Three jobs · one CPU" rows={names.map((name, i) => ({ name: 'Process ' + name, cells: timeline.map(j => j === i ? { text: name, color: idColor(i) } : { text: '·' }) }))}
      cursor={tick} footer="Each column is one tick. All jobs arrive at time zero." />,
    metrics: { Elapsed: tick + ' ticks', Completed: String(counts.filter((n, i) => n === bursts[i]).length) + '/3', 'CPU next': names[timeline[tick]] ?? 'Idle', 'A remaining': (6 - counts[0]) + ' ticks' },
    caption: 'A needs six ticks, B and C need two each. The cursor separates executed slices from the projected schedule. Ties use arrival order A, B, C.'
  };
};

export const lock: FrameBuilder = (s, step) => {
  const order = s === 0 ? [0, 1, 0, 1, 0, 1] : [0, 0, 0, 1, 1, 1];
  const pc = [0, 0], registers = [0, 0];
  let counter = 0;
  const rows: Cell[][] = [[], []];
  for (let i = 0; i < 6; i++) {
    const actor = order[i], op = pc[actor]++;
    rows[actor].push({ text: ['LD', '+1', 'ST'][op], color: idColor(actor) });
    rows[1 - actor].push({ text: s === 2 && actor === 0 ? 'wait' : '·' });
    if (i >= step) continue;
    if (op === 0) registers[actor] = counter;
    else if (op === 1) registers[actor]++;
    else counter = registers[actor];
  }
  return {
    picture: <Lanes title="Two threads increment one counter" rows={rows.map((cells, i) => ({ name: 'Thread ' + (i ? 'B' : 'A'), cells }))} cursor={step} footer="LD loads the counter. ST stores a private register." />,
    metrics: { Counter: String(counter), 'A register': String(registers[0]), 'B register': String(registers[1]), 'Executed': step + '/6' },
    caption: s === 0 ? 'Both loads happen before either store. Step forward and compare each register with the shared counter.' : s === 1 ? 'This unprotected execution happens to run A first. Another legal interleaving could still lose an update.' : 'One mutex protects the entire read–modify–write region. B must wait until A releases ownership.'
  };
};

export const translate: FrameBuilder = (s, address) => {
  const pages = [[2, 3, 0, 1], [3, 0, 1, 2], [2, 3, -1, 1]][s];
  const page = Math.floor(address / 8), offset = address % 8, frame = pages[page];
  return {
    picture: <Diagram title={'Virtual address ' + address + ' page-table walk'} height={186}>
      <Label x={18} y={22} color={ink.white} size={11}>Page table · 8 bytes per page</Label>
      {pages.map((f, i) => <g key={i}>
        <rect x={20} y={37 + i * 30} width={90} height={22} rx={4} fill={i === page ? ink.cyan : ink.dim} />
        <Label x={65} y={52 + i * 30} align="middle" color={i === page ? '#102232' : ink.muted}>VPN {i}</Label>
        <path d={`M110 ${48 + i * 30} C165 ${48 + i * 30} 205 ${48 + Math.max(0, f) * 30} 247 ${48 + Math.max(0, f) * 30}`} stroke={i === page ? ink.amber : ink.line} fill="none" visibility={f < 0 ? 'hidden' : 'visible'} />
        <rect x={250} y={37 + i * 30} width={131} height={22} rx={4} fill={frame === i ? ink.teal : ink.dim} />
        <Label x={315} y={52 + i * 30} align="middle" color={frame === i ? '#102232' : ink.muted}>Frame {i} · {i * 8}–{i * 8 + 7}</Label>
      </g>)}
      <Label x={20} y={172} color={ink.amber}>{frame < 0 ? 'No present mapping' : 'Offset ' + offset + ' travels unchanged'}</Label>
    </Diagram>, metrics: { 'Virtual page': String(page), Offset: String(offset), Frame: frame < 0 ? 'Absent' : String(frame), 'Physical byte': frame < 0 ? 'Fault' : String(frame * 8 + offset) },
    caption: frame < 0 ? 'This address has no valid mapping. Hardware raises a fault and the OS decides whether the access is legal.' : `Split byte ${address} into page ${page} and offset ${offset}. The translated byte address is ${frame} × 8 + ${offset}.`
  };
};

const references = [1, 2, 3, 1, 4, 2, 5, 1, 2, 3];
export function replacementTrace(policy: number) {
  const frames: number[] = [], arrival: number[] = [], recent: number[] = [];
  return references.map((page, i) => {
    let slot = frames.indexOf(page);
    const hit = slot >= 0;
    if (!hit) {
      slot = frames.length;
      if (slot === 3) {
        const scores = frames.map((p, j) => {
          if (policy === 0) return arrival[j];
          if (policy === 1) return recent[j];
          const next = references.indexOf(p, i + 1);
          return next < 0 ? -Infinity : -next;
        });
        slot = scores.indexOf(Math.min(...scores));
      }
      frames[slot] = page;
      arrival[slot] = i;
    }
    recent[slot] = i;
    return { frames: [...frames], hit };
  });
}
export const replace: FrameBuilder = (s, n) => {
  const trace = replacementTrace(s);
  const hits = trace.slice(0, n).filter(r => r.hit).length;
  return {
    picture: <Lanes title="Resident pages after each access" rows={[
      { name: 'Reference', cells: references.map(p => ({ text: String(p), color: idColor(p) })) },
      ...range(3).map(i => ({ name: 'Frame ' + i, cells: trace.map(r => ({ text: String(r.frames[i] ?? '·'), color: r.frames[i] === undefined ? undefined : idColor(r.frames[i]) })) })),
      { name: 'Result', cells: trace.map(r => ({ text: r.hit ? 'H' : 'F', color: r.hit ? ink.teal : ink.amber })) },
    ]} cursor={n} footer="H = resident hit    F = fault and page-in" />,
    metrics: { Accesses: String(n), Hits: String(hits), Faults: String(n - hits), 'Last page': String(references[n - 1]) }, caption: 'Three frames start empty. On a miss, fill a free frame or choose a victim. The columns show the frame contents after each reference.'
  };
};

export const file: FrameBuilder = (s, block) => {
  const map = [[4, 5, 6, 7, 8, 9, 10, 11], [4, 11, 2, 9, 14, 6, 1, 12], [4, 11, -1, -1, -1, 6, 1, 12]][s];
  const p = map[block];
  return {
    picture: <Diagram title={'Logical block ' + block + (p < 0 ? ' is a hole' : ' maps to disk block ' + p)} height={175}>
      <Label x={18} y={22} color={ink.white} size={11}>File offsets → physical blocks</Label>
      {map.map((v, i) => <g key={i}><rect x={18 + i * 46} y={39} width={39} height={23} rx={3} fill={i === block ? ink.cyan : ink.dim} /><Label x={37 + i * 46} y={54} align="middle" color={i === block ? '#102232' : ink.muted}>L{i}</Label>
        {i === block && v >= 0 && <path d={`M${37 + i * 46} 62L${29 + v * 23} 108`} stroke={ink.amber} strokeWidth={2} />}</g>)}
      {range(16).map(i => <g key={i}><rect x={18 + i * 23} y={109} width={21} height={25} rx={2} fill={i === p ? ink.teal : ink.dim} /><Label x={29 + i * 23} y={126} align="middle" color={i === p ? '#102232' : ink.muted}>{i}</Label></g>)}
      <Label x={18} y={155}>Disk blocks · 4 KiB each</Label>
    </Diagram>, metrics: { 'File size': '32 KiB', 'Data blocks': String(map.filter(x => x >= 0).length), 'Logical block': String(block), 'Disk block': p < 0 ? 'Hole' : String(p) },
    caption: p < 0 ? 'A hole occupies logical file space. Reading it returns zeros without a data-block read.' : `File bytes ${block * 4096} through ${(block + 1) * 4096 - 1} occupy disk block ${p}. The mapping describes this file’s layout.`
  };
};

export const journal: FrameBuilder = (s, phase) => {
  const deleting = s === 2, logging = s !== 1;
  const labels = logging ? ['Start', 'Log data', 'Commit', 'Install', 'Clean'] : ['Start', 'Inode', 'Directory', 'Flush', 'Done'];
  const committed = phase >= 2;
  const orphan = !logging && phase === 1;
  const visible = deleting ? !committed : committed;
  return {
    picture: <Steps title="Power loss and reboot" labels={labels} step={phase} detail={orphan ? 'Allocated inode has no directory entry' : visible ? 'Recovered directory contains report' : 'Recovered directory has no report'} />,
    metrics: { 'Durable phase': String(phase), Replay: logging && phase >= 2 && phase < 4 ? 'Yes' : 'No', 'Name after boot': visible ? 'Present' : 'Absent', 'Orphan inode': orphan ? 'Yes' : 'No' },
    caption: logging ? 'Assume atomic block writes, ordered durability, and a metadata redo journal. Recovery replays a committed log even when the home update had already landed.' : 'Here the inode allocation reaches disk before its directory entry. A crash in between requires reconciliation.'
  };
};

export const pipe: FrameBuilder = (s, ticks) => {
  let stored = 0, sent = 0, received = 0, wait = 0;
  const history: number[] = [];
  for (let t = 1; t <= ticks; t++) {
    if (s !== 1 || t % 3 === 1) { if (stored < 3) { stored++; sent++; } else wait++; }
    if ((s !== 0 || t % 3 === 0) && stored > 0) { stored--; received++; }
    history.push(stored);
  }
  return {
    picture: <Lanes title="Three-byte pipe · occupancy by tick" rows={range(3).reverse().map(i => ({ name: 'Slot ' + (i + 1), cells: range(12).map(t => ({ text: t < ticks && history[t] > i ? '●' : '·', color: history[t] > i ? ink.teal : undefined })) }))} cursor={ticks} footer="Writer attempts first. Reader consumes at most one byte." />,
    metrics: { Buffered: stored + '/3', Written: String(sent), Read: String(received), 'Writer waits': String(wait) },
    caption: 'Each column shows occupancy after both endpoints act. A full buffer delays writes. An empty buffer delays reads while a writer remains open.'
  };
};

export function workloadTrace(s: number) {
  let compute = s === 1 ? 0 : 8, reader = s === 0 ? 0 : 4, deviceLeft = 0;
  const trace: { cpu: string; device: boolean; compute: number; reader: number }[] = [];
  for (let t = 0; t < 14; t++) {
    const device = deviceLeft > 0;
    let cpu = 'Idle';
    if (reader > 0 && !device) { cpu = 'R'; reader--; if (reader === 2) deviceLeft = 4; }
    else if (compute > 0) { cpu = 'C'; compute--; }
    if (device) deviceLeft--;
    trace.push({ cpu, device, compute, reader });
  }
  return trace;
}
export const workload: FrameBuilder = (s, t) => {
  const trace = workloadTrace(s);
  const done = trace.slice(0, t);
  return {
    picture: <Lanes title="CPU and I/O overlap" rows={[
      { name: 'CPU', cells: trace.map(e => ({ text: e.cpu === 'Idle' ? '·' : e.cpu, color: e.cpu === 'R' ? ink.cyan : e.cpu === 'C' ? ink.violet : undefined })) },
      { name: 'Device', cells: trace.map(e => ({ text: e.device ? 'IO' : '·', color: e.device ? ink.amber : undefined })) },
    ]} cursor={t} footer="R = reader   C = compute job   IO = device busy" />,
    metrics: { Elapsed: t + ' ticks', 'CPU busy': done.filter(e => e.cpu !== 'Idle').length + ' ticks', 'Device busy': done.filter(e => e.device).length + ' ticks', 'Overlap': done.filter(e => e.device && e.cpu !== 'Idle').length + ' ticks' },
    caption: 'The reader has two CPU bursts of two ticks separated by four ticks of device service. It takes priority whenever ready. The compute job needs eight CPU ticks.'
  };
};

export const deadlock: FrameBuilder = (s, t) => {
  type Thread = 'A' | 'B';
  type Lock = 'L' | 'R';
  type Action = [Thread, 'take' | 'release', Lock[]];
  const sequences: Action[][] = [
    [['A', 'take', ['L']], ['B', 'take', ['R']], ['A', 'take', ['R']], ['B', 'take', ['L']]],
    [['A', 'take', ['L']], ['B', 'take', ['L']], ['A', 'take', ['R']], ['A', 'release', ['L', 'R']]],
    [['A', 'take', ['L']], ['A', 'take', ['R']], ['A', 'release', ['R']], ['A', 'release', ['L']]],
  ];
  const owners: Record<Lock, Thread | null> = { L: null, R: null };
  const waiting: Record<Thread, Lock | null> = { A: null, B: null };
  let event = s === 2 ? 'A ready' : 'Both ready';
  for (const [thread, action, locks] of sequences[s].slice(0, t)) {
    if (action === 'release') {
      for (const lock of locks) {
        owners[lock] = null;
        for (const waiter of ['A', 'B'] as const) {
          if (waiting[waiter] === lock) waiting[waiter] = null;
        }
      }
      event = thread + ' releases ' + locks.join(' and ');
    } else {
      const lock = locks[0];
      if (owners[lock]) {
        waiting[thread] = lock;
        event = thread + ' waits for ' + lock;
      } else {
        owners[lock] = thread;
        event = thread + ' takes ' + lock;
      }
    }
  }
  const cycle = waiting.A === 'R' && waiting.B === 'L' && owners.L === 'A' && owners.R === 'B';
  return {
    picture: <Diagram title={'Lock ownership · ' + event} height={169}>
      <Label x={17} y={21} color={ink.white} size={11}>{event}</Label>
      {['A', 'B'].map((name, i) => {
        const y = 54 + i * 60;
        return <g key={name}><rect x={20} y={y - 13} width={76} height={26} rx={4} fill={idColor(i)} />
          <Label x={58} y={y + 4} color="#102232" align="middle">Thread {name}</Label>
          <rect x={300} y={y - 13} width={80} height={26} rx={4} fill={ink.dim} stroke={ink.line} />
          <Label x={340} y={y + 4} align="middle">Lock {i ? 'R' : 'L'}</Label></g>;
      })}
      {[owners.L, owners.R].map((owner, i) => owner && <path key={'held' + i} d={`M96 ${owner === 'A' ? 54 : 114}L300 ${54 + i * 60}`} stroke={ink.teal} strokeWidth={2} />)}
      {[waiting.A, waiting.B].map((lock, i) => lock && <path key={'wait' + i} d={`M96 ${60 + i * 60}L300 ${lock === 'L' ? 60 : 120}`} stroke={ink.amber} strokeWidth={2} strokeDasharray="4 3" />)}
      <Label x={19} y={154}>Solid = held     Dashed = waiting</Label>
    </Diagram>, metrics: { 'Owner of L': owners.L ?? 'Free', 'Owner of R': owners.R ?? 'Free', 'Blocked threads': String(Object.values(waiting).filter(Boolean).length), 'Wait cycle': cycle ? 'Yes' : 'No' },
    caption: cycle ? 'A cannot release L while waiting for R. B cannot release R while waiting for L. Neither can advance in this blocking trace.' : 'Follow the solid ownership lines and the dashed requests. Waiting can resolve if the current owner remains able to release its lock.'
  };
};
export const cow: FrameBuilder = (s, n) => {
  const rows = ['Parent', 'Child'].map((name, i) => ({
    name, cells: range(4).map(p => {
      const copied = p < n && ((s === 1 && i === 1) || (s === 2 && i === 0));
      return { text: 'F' + (copied ? p + 4 : p), color: copied ? ink.amber : idColor(p) };
    })
  }));
  const copies = s === 0 ? 0 : n;
  return {
    picture: <Lanes title="Two address spaces after fork" rows={rows} footer="Matching frame IDs reference the same physical bytes." />,
    metrics: { Mappings: '8', 'Physical frames': String(4 + copies), 'Still shared': String(4 - copies), 'Pages copied': String(copies) },
    caption: 'Both processes initially reference four shared frames. Each first write to a shared page creates a private frame for the writer. This trace touches distinct pages from left to right.'
  };
};
