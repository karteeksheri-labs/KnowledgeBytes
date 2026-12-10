import { Diagram, ink, Label, range, type FrameBuilder } from './diagram';
import { collectiveRound, scheduleIterations } from './models';

export const threads: FrameBuilder = (preset, cost) => {
  const { threads: lanes, totals } = scheduleIterations(preset, cost);
  const finish = Math.max(...totals);
  const work = totals.reduce((sum, t) => sum+t, 0);
  const scale = 290/finish;
  return {
    picture: <Diagram title={`Four threads run ${work} worker-ticks. The barrier releases at tick ${finish}.`}>
      <Label x={18} y={21} color={ink.violet}>ITERATION ASSIGNMENT</Label>
      <Label x={378} y={21} align="end" color={ink.amber}>BARRIER ↓</Label>
      {lanes.map((tasks,t) => <g key={t}>
        <Label x={18} y={53+t*30}>Thread {t}</Label>
        <rect x="83" y={38+t*30} width="290" height="22" rx="3" fill={ink.dim} />
        {tasks.map(task => <g key={task.iteration}>
          <rect x={83+task.start*scale} y={38+t*30} width={task.cost*scale-1} height="22" rx="2" fill={task.iteration<4 ? ink.violet : ink.cyan}/>
          <Label x={83+(task.start+task.cost/2)*scale} y={52+t*30} color="#102031" align="middle" size={8}>{task.iteration}</Label>
        </g>)}
      </g>)}
      <path d="M374 29V158" stroke={ink.amber} strokeDasharray="3 2"/>
      <Label x={83} y={174}>0 ticks</Label><Label x={374} y={174} align="end">{finish} ticks</Label>
    </Diagram>,
    metrics: { 'Wall time': finish+' ticks', 'Useful work': work+' ticks', 'Idle capacity': (finish*4-work)+' ticks', 'Worker use': (100*work/(finish*4)).toFixed(1)+'%' },
    caption: 'Numbers identify iterations. The first four (violet) cost '+cost+' ticks each. Dark space after a thread’s last task is time spent waiting at the barrier.',
  };
};

export const mpi: FrameBuilder = (preset, round) => {
  const { values, transfers } = collectiveRound(preset, round);
  const holders = values.filter(v => v !== null).length;
  const reducing = preset !== 0 && round <= 3;
  const color = reducing ? ink.violet : ink.cyan;
  const x = (r: number) => 29+49*r;
  return {
    picture: <Diagram title={`Round ${round}. Rank values: ${values.map(v=>v??'inactive').join(', ')}`} height={180}>
      <Label x={18} y={22} color={color}>{round === 0 ? 'INPUT BUFFERS' : reducing ? 'COMBINE PARTIAL SUMS' : 'DISTRIBUTE ROOT VALUE'}</Label>
      {transfers.map(([a,b], i) => {
        const top = 43+i*8;
        return <g key={a}><path d={`M${x(a)} 104 V${top+7} Q${x(a)} ${top} ${x(a)+(b>a?7:-7)} ${top} H${x(b)+(b>a?-7:7)} Q${x(b)} ${top} ${x(b)} ${top+7} V98`} stroke={color} strokeWidth="1.5" fill="none"/>
          <path d={`M${x(b)-3} 96l3 6 3 -6`} fill={color}/></g>;
      })}
      {values.map((v,r) => <g key={r}>
        <rect x={x(r)-18} y="105" width="36" height="32" rx="6" stroke={v===null?ink.line:color} fill={v===null?ink.dim:'#293e52'}/>
        <Label x={x(r)} y={126} size={13} align="middle" color={ink.white}>{v??'–'}</Label>
        <Label x={x(r)} y={153} align="middle">R{r}</Label>
      </g>)}
    </Diagram>,
    metrics: { Round: String(round), 'Messages this round': String(transfers.length), 'Live values': String(holders), 'Root value': String(values[0]) },
    caption: round === 0 ? 'Start with the input buffers. Move one round forward to see the sending and receiving ranks.' :
      (reducing ? 'Arrows carry partial sums into receivers. A dash marks a retired partial sum. ' : 'Arrows copy the root value to new receivers. ') +
      transfers.map(([a,b]) => 'R'+a+' → R'+b).join(' · '),
  };
};

export const halo: FrameBuilder = (preset, n) => {
  const k = 2 ** preset;
  const edge = 136/k;
  const faces = 2*k*(k-1);
  const cells = (k*n)**2;
  const traffic = 2*faces*n;
  return {
    picture: <Diagram title={`${k*k} ranks share ${faces} internal faces and exchange ${traffic} values`}>
      {range(k*k).map(i => {
        const x = 28 + i%k*edge, y = 25+Math.floor(i/k)*edge;
        return <g key={i}><rect x={x+1} y={y+1} width={edge-2} height={edge-2} rx="2" fill={i%2 ? '#24405b' : '#1e4a53'} />
          {range(n-1).map(j => <path key={j} d={`M${x+(j+1)*edge/n} ${y}v${edge} M${x} ${y+(j+1)*edge/n}h${edge}`} stroke={ink.line} strokeWidth=".55"/>)}
          <Label x={x+edge/2} y={y+edge/2+3} color={ink.white} align="middle">R{i}</Label></g>;
      })}
      {range(k-1).map(i => <path key={i} d={`M${28+(i+1)*edge} 25v136 M28 ${25+(i+1)*edge}h136`} stroke={ink.amber} strokeWidth="2.3"/>)}
      <Label x={193} y={48} color={ink.cyan}>OWNED TILE</Label>
      <Label x={193} y={69} color={ink.white} size={16}>{n} × {n} cells</Label>
      <Label x={193} y={103} color={ink.amber}>INTERNAL FACES</Label>
      <Label x={193} y={125} color={ink.white} size={16}>{faces} interfaces</Label>
      <Label x={193} y={149}>two directions / face</Label>
      <Label x={28} y={179}>Global mesh · {k*n} × {k*n}</Label>
    </Diagram>,
    metrics: { Ranks: String(k*k), 'Owned cells': String(cells), 'Values sent': String(traffic), 'Sent / cell': (traffic/cells).toFixed(2) },
    caption: `Amber lines separate rank owners. Each internal face sends ${n} values in both directions. Exterior walls use fixed boundary conditions.`,
  };
};
