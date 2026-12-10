import { Diagram, ink, Label } from '../hpc/diagram';
import type { FrameBuilder } from '../hpc/diagram';
import { Lanes, Steps } from '../systems/visuals';

export const mvcc: FrameBuilder = (scenario, step) => {
  const committed = scenario !== 2 && step >= 4;
  const pending = step >= 2 && step < 4;
  const visible = committed && scenario === 0 ? 120 : 100;
  return {
    picture: <Lanes title="One row · two transaction timelines" cursor={step+1} rows={[
      { name: 'Reader', cells: ['Idle','Snap','100','100',String(visible),String(visible)].map(text => ({ text, color: ink.cyan })) },
      { name: 'Writer', cells: ['Idle','Begin','120','Wait',scenario===2?'Abort':'Commit','Done'].map(text => ({ text, color: ink.violet })) },
    ]} footer="The cursor shows completed events. Values are row balances." />,
    metrics: { 'Reader sees': String(visible), 'Old version': '100', 'New version': step>=2 ? '120' : '—', 'New status': committed ? 'Committed' : pending ? 'Pending' : step>=4 ? 'Aborted' : '—' },
    caption: !committed ? 'The writer’s pending or aborted update is invisible to this reader.' :
      scenario === 0 ? 'The reader starts a fresh statement after commit and sees the committed value.' :
      'The reader uses its original snapshot, which predates the writer’s commit.',
  };
};

export const vacuum: FrameBuilder = (scenario, updates) => {
  const pinned = scenario === 1;
  const versions = Array.from({length: updates+1}, (_,version) => ({
    text: 'V'+version,
    color: version === updates ? ink.teal : pinned ? ink.amber : undefined,
  }));
  return {
    picture: <Lanes title="Version chain after committed updates" rows={[{name:'Versions',cells:versions}]} footer="Teal = current   Amber = retained   Dark = reclaimable" />,
    metrics: { 'Versions made': String(updates+1), 'Reader sees': pinned ? 'V0' : '—', 'Reclaimable': String(pinned?0:updates), 'Live version': 'V'+updates },
    caption: pinned ? 'This simplified engine holds its cleanup horizon at the oldest snapshot. It keeps every version in the chain.' :
      'No open snapshot needs superseded versions in this trace. Vacuum can reclaim their slots without changing the current row.',
  };
};

export const locks: FrameBuilder = (scenario, step) => {
  const shared = scenario === 0;
  const a = step >= 1 && step < 4;
  const b = step >= (shared ? 2 : 4) && step < 5;
  const waiting = !shared && step >= 2 && step < 4;
  return {
    picture: <Lanes title="Lock ownership on row R" cursor={step+1} rows={[
      {name:'Tx A',cells:['Idle',shared?'Share':'Update','Hold','Hold','Commit','Done'].map(text=>({text,color:ink.teal}))},
      {name:'Tx B',cells:['Idle','Idle',shared?'Grant':'Wait',shared?'Hold':'Wait','Hold','Commit'].map(text=>({text,color:text==='Wait'?ink.amber:ink.violet}))},
    ]} footer="The lock manager grants requests when current modes allow it."/>,
    metrics: { 'A holds': a ? shared ? 'SHARE' : 'UPDATE' : '—', 'B holds': b ? scenario===2?'UPDATE':'SHARE' : '—', 'B waiting': waiting?'Yes':'No', 'Holder count': String(Number(a)+Number(b)) },
    caption: waiting ? 'B queues because its request conflicts with A’s update lock on this row.' :
      b && a ? 'Two shared locks can coexist on the same row.' : 'Follow the schedule to see when a pending request can acquire the row lock.',
  };
};

export const deadlock: FrameBuilder = (scenario, step) => {
  const common = scenario === 1;
  const victim = scenario === 2 && step === 5;
  const aWaits = !common && step >= 3 && !victim;
  const bWaits = (common ? step >= 2 && step < 5 : step >= 4) && !victim;
  const cycle = aWaits && bWaits;
  const rowX = common && step === 5 ? 'B' : step >= 1 ? 'A' : '—';
  const rowY = victim || (common && step >= 3 && step < 5) ? 'A' : !common && step >= 2 ? 'B' : '—';
  return {
    picture: <Diagram title={cycle?'Wait-for graph contains a cycle':'Transaction wait-for graph'} height={160}>
      <Label x={18} y={23} color={ink.white} size={11}>Row X owner · {rowX}     Row Y owner · {rowY}</Label>
      <rect x="24" y="63" width="78" height="35" rx="6" fill={ink.teal}/>
      <rect x="298" y="63" width="78" height="35" rx="6" fill={victim?ink.dim:ink.violet}/>
      <Label x={63} y={84} align="middle" color="#102232">TX A</Label>
      <Label x={337} y={84} align="middle" color={victim?ink.white:'#102232'}>{victim?'ABORTED':'TX B'}</Label>
      {aWaits && <><path d="M105 73H290l-7-4m7 4-7 4" stroke={ink.amber} fill="none"/><Label x={197} y={62} align="middle">A waits for Y</Label></>}
      {bWaits && <><path d="M295 89H108l7-4m-7 4 7 4" stroke={ink.amber} fill="none"/><Label x={197} y={107} align="middle">B waits for X</Label></>}
      <Label x={20} y={140} color={cycle?ink.amber:ink.muted}>{cycle?'A → B → A':victim?'B rolled back. A continues.':'No circular wait'}</Label>
    </Diagram>,
    metrics: { 'Row X': rowX, 'Row Y': rowY, 'Wait edges': String(Number(aWaits)+Number(bWaits)), Cycle: cycle?'Yes':'No' },
    caption: cycle ? (scenario===2?'Both transactions are waiting. Advance one step to abort B.':'Both transactions are waiting. This scenario ends before victim selection.') :
      'Each arrow points from a blocked transaction to the transaction holding its requested lock.',
  };
};

function Costs({ title, costs }: {title: string; costs: [string, number][]}) {
  const minimum = Math.min(...costs.map(([,cost])=>cost));
  const maximum = Math.max(...costs.map(([,cost])=>cost));
  return <Diagram title={title+' · '+costs.map(([name,cost])=>name+' '+cost).join(', ')} height={80+30*costs.length}>
    <Label x={18} y={24} size={11} color={ink.white}>{title}</Label>
    {costs.map(([name,cost],i)=><g key={name}>
      <Label x={18} y={53+i*30}>{name}</Label>
      <rect x={114} y={40+i*30} width={218*cost/maximum} height="18" rx="3" fill={cost===minimum?ink.teal:ink.violet}/>
      <Label x={380} y={53+i*30} align="end" color={ink.white}>{cost}</Label>
    </g>)}
    <Label x={18} y={61+30*costs.length}>Modeled cost units · shorter is cheaper</Label>
  </Diagram>;
}

export const scans: FrameBuilder = (scenario, percent) => {
  const seq = 120;
  const index = 8 + percent*(scenario===2?1:3);
  return {
    picture: <Costs title="Access path decision" costs={[['Sequential',seq],['Index',index]]}/>,
    metrics: { 'Table rows': '10,000', 'Est. matches': (100*percent).toLocaleString('en-US'), 'Index cost': String(index), Choice: index<seq?'Index':'Sequential' },
    caption: 'The table contains 100 heap pages. The toy model assigns the sequential scan 120 units and adds a per-percent heap fetch cost to the index descent. Clustering lowers that fetch cost.',
  };
};

export const joins: FrameBuilder = (scenario, rows) => {
  const nested = rows*(scenario===1?6:2);
  const hash = 100+rows;
  const merge = (scenario===2?40:180)+rows;
  const costs: [string,number][] = [['Nested loop',nested],['Hash join',hash],['Merge join',merge]];
  const best = costs.reduce((a,b)=>a[1]<=b[1]?a:b);
  return {
    picture: <Costs title="Join strategies for the same equality query" costs={costs}/>,
    metrics: { 'Outer rows': String(rows), 'Nested cost': String(nested), 'Hash cost': String(hash), Choice: best[0] },
    caption: 'Nested loops pay per indexed probe. Hash join pays to build a table. Merge walks ordered inputs and pays extra when it has to sort. These are illustrative estimates.',
  };
};

export const wal: FrameBuilder = (scenario, step) => {
  const durable = step>=4;
  const persisted = scenario===2 && step>=5;
  const recovered = durable ? 120 : 100;
  const update = step>=1;
  return {
    picture: <Steps title="Update, acknowledge, and crash" labels={['Start','Update','Log write','Commit','Log sync','Page step']} step={step}
      detail={persisted?'Page already contains 120':durable?'Durable WAL contains the commit':'Commit has not reached stable storage'}/>,
    metrics: { 'Buffer value': update?'120':'100', 'Disk page': persisted?'120':'100', 'Stable commit': durable?'Yes':'No', 'After restart': String(recovered) },
    caption: scenario===1 && step===3 ? 'This asynchronous path already acknowledged commit, but only volatile state contains it. A crash here can lose the transaction.' :
      durable && !persisted ? 'The WAL contains the durable change and commit, so recovery can redo the change even though the page still contains 100.' :
      persisted ? 'The page LSN already includes this update. Recovery can skip applying it again.' :
      'A synchronous commit acknowledges success only once the log is durable. This model flushes neither WAL record before step four.',
  };
};

export function recover(scenario: number, count: number) {
  const records = [
    { text:'A @11', page:'A', lsn:11, value:120, committed:true },
    { text:'C A', page:null, lsn:12, value:0, committed:true },
    { text:'B @13', page:'B', lsn:13, value:180, committed:scenario!==2 },
    { text:scenario===2?'Abort B':'C B', page:null, lsn:14, value:0, committed:scenario!==2 },
    { text:'End', page:null, lsn:15, value:0, committed:true },
  ] as const;
  const pages = { A: { value:scenario===1?120:100, lsn:scenario===1?11:10 }, B:{value:200, lsn:10} };
  let applied=0, skipped=0;
  for (const record of records.slice(0,count)) {
    if (!record.page) continue;
    const current = pages[record.page];
    if (!record.committed || record.lsn <= current.lsn) {
      skipped++;
      continue;
    }
    pages[record.page] = { value:record.value, lsn:record.lsn };
    applied++;
  }
  return {records,pages,applied,skipped};
}

export const recovery: FrameBuilder = (scenario, count) => {
  const {records,pages,applied,skipped} = recover(scenario,count);
  return {
    picture: <Lanes title="Durable log after checkpoint LSN 10" cursor={count} rows={[
      {name:'WAL',cells:records.map(r=>({text:r.text,color:r.committed?ink.cyan:ink.amber}))},
    ]} footer="C marks commit. Recovery knows commit status before redo."/>,
    metrics: { 'Page A': pages.A.value+' @ '+pages.A.lsn, 'Page B': pages.B.value+' @ '+pages.B.lsn, 'Redone': String(applied), 'Skipped updates': String(skipped) },
    caption: 'This simplified redo-only engine first determines committed transactions from durable records. The slider steps through redo. A committed record applies only when its LSN is newer than the page LSN.',
  };
};
