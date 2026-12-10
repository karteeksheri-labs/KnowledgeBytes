import { Diagram, ink, Label, range, type FrameBuilder } from './diagram';
import { plateWidth, plateHeight, solvePlate } from './models';

export const roofline: FrameBuilder = (preset, intensity) => {
  const bandwidth = preset === 1 ? 200 : 100;
  const peak = preset === 2 ? 800 : 400;
  const ridge = peak/bandwidth;
  const bound = Math.min(peak, bandwidth*intensity);
  const x = (i: number) => 53+20*i;
  const y = (p: number) => 151-0.14*p;
  return {
    picture: <Diagram title={`At ${intensity} FLOP per byte the roof is ${bound} GFLOP/s`} height={200}>
      <Label x={17} y={20}>GFLOP/s</Label>
      {[0,200,400,600,800].map(p => <g key={p}><path d={`M53 ${y(p)}h320`} stroke={ink.line}/><Label x={44} y={y(p)+3} align="end">{p}</Label></g>)}
      <path d={`M53 151L${x(ridge)} ${y(peak)}`} fill="none" stroke={ink.cyan} strokeWidth="3"/>
      <path d={`M${x(ridge)} ${y(peak)}H373`} stroke={ink.amber} strokeWidth="3"/>
      <path d={`M${x(intensity)} 151V${y(bound)}`} stroke={ink.white} strokeDasharray="3 3"/>
      <circle cx={x(intensity)} cy={y(bound)} r="5" fill={ink.white} stroke="#142434" strokeWidth="2"/>
      {[0,4,8,12,16].map(i => <Label key={i} x={x(i)} y={166} align="middle">{i}</Label>)}
      <Label x={210} y={187} align="middle">arithmetic intensity · FLOP/byte</Label>
    </Diagram>,
    metrics: { 'Compute ceiling': peak+' GFLOP/s', Bandwidth: bandwidth+' GB/s', 'Ridge point': ridge+' FLOP/B', 'Kernel bound': bound+' GFLOP/s' },
    caption: intensity === ridge ? 'The marker sits at the ridge. Both ceilings give the same bound here.' :
      intensity < ridge ? 'The marker sits on the sloping memory ceiling. Reusing a loaded byte for more operations would raise the bound.' : 'The marker sits on the flat compute ceiling. More memory bandwidth alone leaves the bound at the same height.',
  };
};

export const checkpoint: FrameBuilder = (preset, step) => {
  const interval = 2 ** (preset+1);
  const writes = Math.floor(step/interval);
  const saved = writes*interval;
  return {
    picture: <Diagram title={`Failure after step ${step}. Restart from step ${saved} and replay ${step-saved} steps.`} height={169}>
      <Label x={17} y={21}>COMPUTE STEPS</Label>
      {range(16).map(i => {
        const n = i+1;
        const x = 18+i*23;
        return <g key={n}>
          <rect x={x} y="49" width="20" height="31" rx="3" fill={n>step ? ink.dim : n<=saved ? ink.teal : ink.amber}/>
          <Label x={x+10} y={69} align="middle" color={n>step ? ink.muted : '#12202c'}>{n}</Label>
          {n%interval===0 && <path d={`M${x+10} 85l5 5-5 5-5-5Z`} fill={n<=saved ? ink.teal : ink.line}/>}
          {n===step && <path d={`M${x+10} 46l-4-8h8Z`} fill={ink.white}/>}
        </g>;
      })}
      <Label x={18} y={122} color={ink.teal}>◆ checkpoint</Label>
      <Label x={176} y={122} color={ink.amber}>■ replay on restart</Label>
      <Label x={18} y={148}>Failure after step {step} · recover step {saved}</Label>
    </Diagram>,
    metrics: { 'Completed writes': String(writes), 'Bytes written': 2*writes+' GiB', 'Restore step': String(saved), 'Replay steps': String(step-saved) },
    caption: `Each diamond schedules a 2 GiB save. By step ${step}, ${writes} saves have completed. Restart uses ${saved===0 ? 'the initial state' : 'the snapshot from step '+saved}.`,
  };
};

function thermalColor(t: number) {
  const stops = [[24,52,85],[29,129,146],[123,206,163],[254,208,102],[249,120,70]];
  const pos = Math.min(3.999,Math.max(0,t/100*4));
  const index = Math.floor(pos);
  return 'rgb('+stops[index].map((v,c)=>Math.round(v+(pos-index)*(stops[index+1][c]-v))).join(',')+')';
}

export const heat: FrameBuilder = (preset, step) => {
  const ranks = 2 ** preset;
  const field = solvePlate(ranks,step);
  const traffic = (ranks-1)*plateHeight*2;
  const probe = field[5][3];
  return {
    picture: <Diagram title={`Temperature field at step ${step}. Probe temperature ${probe.toFixed(3)} °C.`} height={205}>
      <Label x={19} y={20} color={ink.amber}>HOT WALL · 100 °C</Label>
      <rect x="20" y="31" width="4" height="144" rx="2" fill="#f97846"/>
      {field.flatMap((row,y) => row.map((v,x) => <rect key={y*plateWidth+x} x={26+14*x} y={31+12*y} width="13.5" height="11.5" fill={thermalColor(v)}/>))}
      {range(ranks-1).map(i => <path key={i} d={`M${26+224*(i+1)/ranks} 29v148`} stroke="white" strokeWidth="1.5" strokeDasharray="3 2"/>)}
      <rect x={26+3*14} y={31+5*12} width="13" height="11" stroke="white" strokeWidth="1.4" fill="none"/>
      <Label x={270} y={49} color={ink.cyan}>PROBE (3, 5)</Label>
      <Label x={270} y={71} size={15} color={ink.white}>{probe.toFixed(2)} °C</Label>
      <Label x={270} y={112}>Temperature</Label>
      {range(20).map(i => <rect key={i} x={270+i*5} y="121" width="5.2" height="10" fill={thermalColor(i*100/19)}/>)}
      <Label x={270} y={147}>0°</Label><Label x={370} y={147} align="end">100°</Label>
      <Label x={26} y={193}>16 × 12 interior cells</Label>
    </Diagram>,
    metrics: { 'Time step': String(step), Strips: String(ranks), 'Probe (3, 5)': probe.toFixed(3)+' °C', 'Halo values sent': String(traffic*step) },
    caption: `The outlined cell samples the same physical location for every layout. ${ranks-1} internal interfaces carry ${traffic} values per time step. The other three walls stay at 0 °C.`,
  };
};
