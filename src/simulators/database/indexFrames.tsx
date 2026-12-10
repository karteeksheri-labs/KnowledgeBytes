import { Diagram, ink, Label } from '../hpc/diagram';
import type { FrameBuilder } from '../hpc/diagram';

const originalLeaves = [[10, 20, 30], [40, 50, 60]];
const leafCapacity = 3;
const pointKey = 50;
const rangeStart = 25;
const rangeEnd = 55;
const insertedKey = 35;

export function btreeTrace(scenario: number, step: number) {
  const lowerBound = [pointKey, rangeStart, insertedKey][scenario];
  const startPage = lowerBound >= originalLeaves[1][0] ? 1 : 0;
  const staged = [...originalLeaves[startPage], insertedKey].sort((a, b) => a - b);
  const split = scenario === 2 && step >= 4 && staged.length > leafCapacity;
  const splitPoint = Math.ceil(staged.length / 2);
  const leaves = split ? [staged.slice(0, splitPoint), staged.slice(splitPoint), originalLeaves[1]] : originalLeaves;
  const separators = leaves.slice(1).map(page => page[0]);
  const visited = step < 2 ? [] : [startPage];
  if (step === 4 && scenario !== 0) visited.push(1);
  const matches = step < 3 || scenario === 2 ? [] : originalLeaves
    .filter((_, i) => visited.includes(i))
    .flat()
    .filter(key => scenario === 0 ? key === pointKey : key >= rangeStart && key <= rangeEnd);
  return { leaves, separators, visited, matches, split, staged };
}

export const btree: FrameBuilder = (scenario, step) => {
  const { leaves, separators, visited, matches, split, staged } = btreeTrace(scenario, step);
  const operation = ['Lookup 50', 'Range 25–55', 'Insert 35'][scenario];
  const events = [
    ['Start at the root', '50 is at least 40 · go right', 'Open the right leaf', 'Find key 50 in the leaf', 'Return one matching row reference'],
    ['Start at the root', '25 is below 40 · go left', 'Find the first possible key', 'Emit 30 from the left leaf', 'Follow right link · emit 40 and 50'],
    ['Start at the root', '35 is below 40 · go left', 'The left leaf is full', 'Stage a sorted insertion', 'Split the leaf and install separator 30'],
  ];
  const centers = leaves.length === 2 ? [100, 300] : [72, 200, 328];
  const staging = scenario === 2 && step === 3;
  return {
    picture: <Diagram title={operation + ' · ' + events[scenario][step]} height={202}>
      <Label x={18} y={22} color={ink.white} size={11}>{operation} · {events[scenario][step]}</Label>
      {centers.map((x, i) => <path key={i} d={`M200 77 C200 96 ${x} 91 ${x} 111`} fill="none"
        stroke={visited.includes(i) ? ink.cyan : ink.line} strokeWidth={visited.includes(i) ? 2 : 1} />)}
      <rect x="132" y="48" width="136" height="29" rx="6" fill={ink.dim} stroke={step >= 1 ? ink.cyan : ink.line} />
      <Label x={200} y={66} align="middle" color={ink.white}>Root · {separators.join(' | ')}</Label>
      {leaves.map((page, i) => {
        const center = centers[i];
        return <g key={i}>
          <rect x={center-49} y="112" width="98" height="49" rx="5" fill={ink.dim} stroke={visited.includes(i) ? ink.cyan : ink.line} />
          <Label x={center} y={126} align="middle">Leaf {i+1}</Label>
          {page.map((key, slot) => {
            const x = center + (slot-(page.length-1)/2)*29;
            const active = matches.includes(key) || (split && key === insertedKey);
            return <g key={key}><rect x={x-11} y="133" width="22" height="19" rx="3" fill={active ? ink.teal : ink.line} />
              <Label x={x} y={146} align="middle" color={active ? '#102232' : ink.white}>{key}</Label></g>;
          })}
          {i + 1 < leaves.length && <path d={`M${center+52} 139 H${centers[i+1]-53} l-4 -3 m4 3 l-4 3`} fill="none"
            stroke={scenario === 1 && step === 4 ? ink.amber : ink.muted} />}
        </g>;
      })}
      <Label x={18} y={184} color={staging || split ? ink.amber : ink.muted}>
        {staging ? 'Overflow candidate · [' + staged.join(', ') + ']' : split ? '30 is copied to the root. It stays in Leaf 2.' : 'Horizontal arrows link leaves in key order.'}
      </Label>
    </Diagram>,
    metrics: { Operation: operation, 'Leaf pages': String(leaves.length), Matches: matches.join(', ') || '—', 'Root separators': separators.join(', ') },
    caption: scenario === 0 ? 'A separator is the lower bound of its right child. The lookup compares 50 with 40, then finds the entry in the right leaf.' :
      scenario === 1 ? 'Descend once to find the lower bound, then follow the right sibling link. The scan stops before 60 because it exceeds 55.' :
      'The lab holds at most three keys per leaf. Inserting 35 overflows the first leaf. Its upper half moves to a new leaf, and 30 becomes the separator for that leaf.',
  };
};
