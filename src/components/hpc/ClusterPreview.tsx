import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { ClusterMap } from '@/simulators/hpc/diagram';

export function ClusterPreview() {
  const [nodes, setNodes] = useState(2);
  return <div className="space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className="text-xs font-bold">Allocate compute nodes</span>
      <div role="group" aria-label="Allocated node count" className="flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5">
        {[1,2,4].map(n => <button type="button" key={n} aria-pressed={n===nodes} onClick={()=>setNodes(n)}
          className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-bold cursor-pointer ${n===nodes ? 'bg-cyan-700 text-white' : 'text-[var(--text-secondary)]'}`}>{n} {n===1 ? 'node' : 'nodes'}</button>)}
      </div>
    </div>
    <ClusterMap nodes={nodes} cores={4}/>
    <div className="flex flex-wrap justify-between gap-2 text-xs">
      <span className="text-[var(--text-secondary)]">{nodes} × 4 cores = <strong>{nodes*4} allocated cores</strong></span>
      <Link className="inline-flex items-center gap-1 font-bold text-cyan-700 dark:text-cyan-300" to="/courses/high-performance-computing/lessons/hpc-cluster">Explore the cluster <ArrowRight size={13}/></Link>
    </div>
  </div>;
}
