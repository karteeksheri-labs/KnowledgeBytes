import { ClusterMap, Diagram, ink, Label, range, type FrameBuilder } from './diagram';

export const cluster: FrameBuilder = (preset, cores) => {
  const nodes = 2 ** preset;
  return {
    picture: <ClusterMap nodes={nodes} cores={cores} />,
    metrics: { Nodes: String(nodes), 'Cores / node': String(cores), 'Total cores': String(nodes*cores), 'Memory spaces¹': String(nodes) },
    caption: `The switch links ${nodes} allocated ${nodes === 1 ? 'node' : 'nodes'}. Each lit rectangle is a core. ¹One shared-memory domain per node in this model.`,
  };
};

export const queue: FrameBuilder = (preset, minute) => {
  const nodes = 2 ** preset;
  const start = nodes === 4 ? 4 : 0;
  const phase = minute < start ? 'Pending' : minute < start+3 ? 'Running' : 'Complete';
  const x = (t: number) => 72 + t*38;
  return {
    picture: <Diagram title={`At minute ${minute}, the ${nodes}-node job is ${phase.toLowerCase()}`}>
      <Label x={19} y={22} color={ink.amber}>RESERVATIONS</Label>
      <Label x={378} y={22} align="end" color={ink.cyan}>YOUR JOB</Label>
      {range(4).map(i => <g key={i}>
        <Label x={18} y={55+28*i}>Node {i+1}</Label>
        <rect x={x(0)} y={41+28*i} width="304" height="19" fill={ink.dim} rx="3" />
        {i >= 2 && <rect x={x(0)} y={41+28*i} width="152" height="19" fill={ink.amber} rx="3" />}
        {i<nodes && <rect x={x(start)} y={41+28*i} width="114" height="19" fill={ink.cyan} rx="3" />}
      </g>)}
      <path d={`M${x(minute)} 34v112`} stroke="white" strokeWidth="2" />
      {range(9).map(t => <Label key={t} x={x(t)} y={162} align="middle">{t}</Label>)}
      <Label x={224} y={180} align="middle">elapsed minutes</Label>
    </Diagram>,
    metrics: { Request: nodes+' nodes', State: phase, 'Queue wait': start+' min', 'Finishes at': (start+3)+' min' },
    caption: `Amber blocks reserve nodes 3 and 4 until minute 4. Cyan marks your three-minute job. At the white cursor it is ${phase.toLowerCase()}.`,
  };
};

export const scaling: FrameBuilder = (preset, workers) => {
  const serial = [0,10,25][preset];
  const time = (p: number) => serial + (100-serial)/p;
  const x = (p: number) => 53+(p-1)*21;
  const y = (seconds: number) => 146-seconds*1.08;
  const elapsed = time(workers);
  return {
    picture: <Diagram title={`Fixed job takes ${elapsed.toFixed(2)} seconds on ${workers} workers`}>
      <Label x={17} y={20}>WALL TIME · seconds</Label>
      {[0,50,100].map(t => <g key={t}><line x1="53" x2="368" y1={y(t)} y2={y(t)} stroke={ink.line}/><Label x={44} y={y(t)+3} align="end">{t}</Label></g>)}
      <path d={`M53 ${y(serial)}H368`} stroke={ink.amber} strokeDasharray="4 3"/>
      <polyline points={range(16).map(i => x(i+1)+','+y(time(i+1))).join(' ')} fill="none" stroke={ink.cyan} strokeWidth="3"/>
      <circle cx={x(workers)} cy={y(elapsed)} r="5" fill={ink.cyan} stroke="#10212d" strokeWidth="2"/>
      {[1,4,8,12,16].map(n => <Label key={n} x={x(n)} y={162} align="middle">{n}</Label>)}
      <Label x={210} y={179} align="middle">workers</Label>
    </Diagram>,
    metrics: { 'Wall time': elapsed.toFixed(2)+' s', Speedup: (100/elapsed).toFixed(2)+'×', Efficiency: (10000/elapsed/workers).toFixed(0)+'%', 'Serial floor': serial+' s' },
    caption: `The ${serial} serial seconds stay fixed (dashed line). Sharing the remaining ${100-serial} worker-seconds across ${workers} workers takes ${((100-serial)/workers).toFixed(2)} seconds.`,
  };
};

export const locality: FrameBuilder = (preset, loads) => {
  const stride = [1,2,8][preset];
  const indices = range(loads).map(i => i*stride);
  const lines = new Set(indices.map(i => Math.floor(i/8)));
  return {
    picture: <Diagram title={`${loads} loads touch ${lines.size} cache lines`} height={216}>
      <Label x={17} y={20} color={ink.cyan}>8 DOUBLES / LINE</Label>
      <Label x={382} y={20} align="end">64 B / ROW</Label>
      {range(8).map(row => <g key={row}>
        <Label x={17} y={43+22*row}>Line {row}</Label>
        {range(8).map(col => {
          const i = row*8+col;
          const used = indices.includes(i);
          return <g key={i}><rect x={72+col*38} y={31+row*22} width="34" height="17" rx="2" fill={used ? ink.cyan : lines.has(row) ? '#315369' : ink.dim}/>
            <Label x={89+col*38} y={43+22*row} align="middle" color={used ? '#112431' : ink.muted}>{i}</Label></g>;
        })}
      </g>)}
    </Diagram>,
    metrics: { 'Lines fetched': String(lines.size), 'Bytes moved': lines.size*64+' B', 'Useful data': loads*8+' B', Utilization: (loads*8/(lines.size*64)*100).toFixed(1)+'%' },
    caption: `Cyan cells are requested values. Each highlighted row was fetched in full. The last load reads array index ${indices[loads-1]}.`,
  };
};

export const simd: FrameBuilder = (preset, count) => {
  const width = [1,4,8][preset];
  const groups = Math.ceil(count/width);
  const slots = groups*width;
  const groupWidth = width*13+9;
  const perRow = Math.floor(354/groupWidth);
  return {
    picture: <Diagram title={`${groups} instructions, ${slots-count} masked lanes`} height={155}>
      <Label x={18} y={21} color={ink.cyan}>LANES PER INSTRUCTION · {width}</Label>
      {range(groups).map(g => {
        const x = 18+(g%perRow)*groupWidth;
        const y = 41+Math.floor(g/perRow)*31;
        return <g key={g}><rect x={x} y={y} width={width*13+3} height="23" rx="3" fill="#1c3040" stroke={ink.line}/>
          {range(width).map(l => <rect key={l} x={x+3+13*l} y={y+5} width="10" height="13" rx="2" fill={g*width+l<count ? ink.cyan : ink.dim} stroke={g*width+l<count ? 'none' : ink.amber} />)}</g>;
      })}
      <Label x={18} y={140}>Each outlined group issues one add.</Label>
    </Diagram>,
    metrics: { Elements: String(count), Instructions: String(groups), 'Masked lanes': String(slots-count), 'Lane use': (100*count/slots).toFixed(1)+'%' },
    caption: `${groups} groups of ${width} cover ${count} elements. Filled lanes do useful arithmetic. Amber outlines mark unused tail slots.`,
  };
};

export const gpu: FrameBuilder = (preset, costA) => {
  const lanesA = [32,16,1][preset];
  const lanesB = 32-lanesA;
  const issued = costA+(lanesB ? 4 : 0);
  const active = (costA*lanesA + 4*lanesB)/(issued*32);
  return {
    picture: <Diagram title={`${lanesA} threads take A and ${lanesB} take B`} height={165}>
      {['A','B'].map((name, path) => <g key={name}>
        <Label x={18} y={24+66*path} color={path ? ink.amber : ink.cyan}>PATH {name} · {path ? lanesB : lanesA} active / 32</Label>
        {range(32).map(i => <rect key={i} x={18+i*11.4} y={36+66*path} width="9" height="25" rx="2" fill={(path ? i>=lanesA : i<lanesA) ? (path ? ink.amber : ink.cyan) : ink.dim} />)}
      </g>)}
      <Label x={18} y={150}>thread 0</Label><Label x={382} y={150} align="end">thread 31</Label>
    </Diagram>,
    metrics: { 'A threads': String(lanesA), 'B threads': String(lanesB), 'Warp instructions': String(issued), 'Lane use': (100*active).toFixed(1)+'%' },
    caption: `A issues ${costA} warp instructions. B issues ${lanesB ? 4 : 0}. Averaged over those instructions, ${(100*active).toFixed(1)}% of lanes participate.`,
  };
};
