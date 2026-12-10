import type { DsaTraceStep } from '@/components/dsa/DsaStepPlayer';

export interface ArrayShiftStep extends DsaTraceStep {
  arr: number[];
  highlightIdx: number | null;
  shiftedIdx: number | null;
  insertedIdx: number | null;
}

export function generateArrayShiftSteps(
  initial: number[],
  insertIdx: number,
  newValue: number
): ArrayShiftStep[] {
  const arr = [...initial];
  const idx = Math.max(0, Math.min(arr.length, insertIdx));
  const padded = [...arr, 0];

  const steps: ArrayShiftStep[] = [
    {
      arr: [...padded],
      highlightIdx: idx,
      shiftedIdx: null,
      insertedIdx: null,
      activeLine: 0,
      badge: 'ALLOCATE',
      variables: { insertIdx: idx, val: newValue, shifts: 0 },
      narration: `To insert ${newValue} at index ${idx} without overwriting data, every element from index ${idx} rightward must shift 1 slot right.`,
    },
  ];

  let shifts = 0;
  for (let i = arr.length - 1; i >= idx; i--) {
    padded[i + 1] = padded[i];
    shifts += 1;
    steps.push({
      arr: [...padded],
      highlightIdx: i,
      shiftedIdx: i + 1,
      insertedIdx: null,
      activeLine: 2,
      badge: `SHIFT [${i}]→[${i + 1}]`,
      variables: { moving: padded[i], from: i, to: i + 1, shifts },
      narration: `Shift value ${padded[i]} from slot [${i}] to [${i + 1}] so we keep memory contiguous.`,
    });
  }

  padded[idx] = newValue;
  steps.push({
    arr: [...padded],
    highlightIdx: null,
    shiftedIdx: null,
    insertedIdx: idx,
    activeLine: 4,
    badge: `INSERTED @ [${idx}]`,
    variables: { insertIdx: idx, val: newValue, totalShifts: shifts },
    narration: `Slot [${idx}] is now free! Write ${newValue} into [${idx}]. Total elements shifted: ${shifts} (O(n) worst case).`,
  });

  return steps;
}

export interface TwoPointersStep extends DsaTraceStep {
  arr: number[];
  left: number;
  right: number;
  target: number;
  sum: number;
  found: boolean;
}

export function generateTwoPointersPairSteps(
  sortedArr: number[],
  target: number
): TwoPointersStep[] {
  let left = 0;
  let right = sortedArr.length - 1;
  const steps: TwoPointersStep[] = [
    {
      arr: sortedArr,
      left,
      right,
      target,
      sum: sortedArr[left] + sortedArr[right],
      found: false,
      activeLine: 0,
      badge: 'INIT L & R',
      variables: { left, right, target },
      narration: `Place Left pointer at index 0 (${sortedArr[left]}) and Right pointer at index ${right} (${sortedArr[right]}). Looking for sum = ${target}.`,
    },
  ];

  while (left < right) {
    const sum = sortedArr[left] + sortedArr[right];
    if (sum === target) {
      steps.push({
        arr: sortedArr,
        left,
        right,
        target,
        sum,
        found: true,
        activeLine: 3,
        badge: `FOUND (${sortedArr[left]}+${sortedArr[right]})`,
        variables: { left, right, sum, target },
        narration: `Match! ${sortedArr[left]} + ${sortedArr[right]} = ${sum} === ${target}. Found in O(n) with O(1) extra space!`,
      });
      return steps;
    } else if (sum < target) {
      steps.push({
        arr: sortedArr,
        left,
        right,
        target,
        sum,
        found: false,
        activeLine: 5,
        badge: `${sum} < ${target} → L++`,
        variables: { left, right, sum, target },
        narration: `Sum ${sortedArr[left]} + ${sortedArr[right]} = ${sum} is too small (< ${target}). Move Left inward to increase the sum.`,
      });
      left += 1;
    } else {
      steps.push({
        arr: sortedArr,
        left,
        right,
        target,
        sum,
        found: false,
        activeLine: 7,
        badge: `${sum} > ${target} → R--`,
        variables: { left, right, sum, target },
        narration: `Sum ${sortedArr[left]} + ${sortedArr[right]} = ${sum} is too big (> ${target}). Move Right inward to decrease the sum.`,
      });
      right -= 1;
    }
  }

  steps.push({
    arr: sortedArr,
    left,
    right,
    target,
    sum: 0,
    found: false,
    activeLine: 8,
    badge: 'NO PAIR FOUND',
    variables: { left, right, target },
    narration: `Pointers met at index ${left} without finding a pair summing to ${target}.`,
  });
  return steps;
}

export interface SlidingWindowStep extends DsaTraceStep {
  chars: string[];
  left: number;
  right: number;
  bestStart: number;
  bestLen: number;
  windowSet: string[];
  duplicateChar: string | null;
}

export function generateSlidingWindowUniqueSteps(input: string): SlidingWindowStep[] {
  const chars = input.split('');
  const lastSeen = new Map<string, number>();
  let left = 0;
  let bestStart = 0;
  let bestLen = 0;
  const steps: SlidingWindowStep[] = [
    {
      chars,
      left: 0,
      right: -1,
      bestStart: 0,
      bestLen: 0,
      windowSet: [],
      duplicateChar: null,
      activeLine: 0,
      badge: 'EMPTY WINDOW',
      variables: { left: 0, right: -1, bestLen: 0 },
      narration: `Goal: find the longest substring without repeating characters in "${input}". Expand Right, and shrink Left whenever a duplicate appears.`,
    },
  ];

  for (let right = 0; right < chars.length; right++) {
    const ch = chars[right];
    const seenAt = lastSeen.get(ch);
    if (seenAt !== undefined && seenAt >= left) {
      const oldLeft = left;
      left = seenAt + 1;
      steps.push({
        chars,
        left,
        right,
        bestStart,
        bestLen,
        windowSet: chars.slice(left, right + 1),
        duplicateChar: ch,
        activeLine: 3,
        badge: `SHRINK L→${left}`,
        variables: { ch, oldLeft, newLeft: left, right, bestLen },
        narration: `Saw duplicate '${ch}' (previously at index ${seenAt}). Jump Left from ${oldLeft} to ${left} to restore uniqueness.`,
      });
    }

    lastSeen.set(ch, right);
    const curLen = right - left + 1;
    if (curLen > bestLen) {
      bestLen = curLen;
      bestStart = left;
    }

    steps.push({
      chars,
      left,
      right,
      bestStart,
      bestLen,
      windowSet: chars.slice(left, right + 1),
      duplicateChar: null,
      activeLine: 5,
      badge: `WINDOW "${chars.slice(left, right + 1).join('')}"`,
      variables: { left, right, curLen, bestLen },
      narration: `Include '${ch}' at index ${right}. Valid unique window "${chars
        .slice(left, right + 1)
        .join('')}" (len ${curLen}, best ${bestLen}).`,
    });
  }

  return steps;
}

export interface LinkedListReverseStep extends DsaTraceStep {
  values: number[];
  prevIdx: number | null;
  currIdx: number | null;
  nextIdx: number | null;
  reversedLinks: number[]; // indices whose next pointer already points backward
}

export function generateLinkedListReverseSteps(values: number[]): LinkedListReverseStep[] {
  const reversed: number[] = [];
  const steps: LinkedListReverseStep[] = [
    {
      values,
      prevIdx: null,
      currIdx: 0,
      nextIdx: values.length > 1 ? 1 : null,
      reversedLinks: [],
      activeLine: 0,
      badge: 'INIT POINTERS',
      variables: { prev: 'null', curr: values[0] ?? 'null' },
      narration: `Start with prev = null and curr = head (${values[0]}). We rewire one pointer at a time without creating any new nodes!`,
    },
  ];

  for (let i = 0; i < values.length; i++) {
    const nextIdx = i + 1 < values.length ? i + 1 : null;
    reversed.push(i);
    steps.push({
      values,
      prevIdx: i === 0 ? null : i - 1,
      currIdx: i,
      nextIdx,
      reversedLinks: [...reversed],
      activeLine: 3,
      badge: `REWIRE ${values[i]}`,
      variables: {
        prev: i === 0 ? 'null' : values[i - 1],
        curr: values[i],
        next: nextIdx !== null ? values[nextIdx] : 'null',
      },
      narration: `Save next (${nextIdx !== null ? values[nextIdx] : 'null'}), point ${values[i]}.next → ${
        i === 0 ? 'null' : values[i - 1]
      }, then advance prev & curr.`,
    });
  }

  steps.push({
    values,
    prevIdx: values.length - 1,
    currIdx: null,
    nextIdx: null,
    reversedLinks: [...reversed],
    activeLine: 5,
    badge: `NEW HEAD = ${values[values.length - 1]}`,
    variables: { newHead: values[values.length - 1] ?? 'null' },
    narration: `curr reached null! Reversal complete in O(n) time and O(1) space. New head is ${
      values[values.length - 1]
    }.`,
  });

  return steps;
}

export interface BracketStackStep extends DsaTraceStep {
  expr: string;
  index: number;
  stack: string[];
  validSoFar: boolean;
}

export function generateBalancedBracketsSteps(expr: string): BracketStackStep[] {
  const pairs: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
  const stack: string[] = [];
  const steps: BracketStackStep[] = [
    {
      expr,
      index: -1,
      stack: [],
      validSoFar: true,
      activeLine: 0,
      badge: 'EMPTY STACK',
      variables: { expr },
      narration: `Scan "${expr}" left to right. Push opening brackets onto the LIFO stack; pop & match on closing brackets.`,
    },
  ];

  for (let i = 0; i < expr.length; i++) {
    const ch = expr[i];
    if (ch === '(' || ch === '[' || ch === '{') {
      stack.push(ch);
      steps.push({
        expr,
        index: i,
        stack: [...stack],
        validSoFar: true,
        activeLine: 2,
        badge: `PUSH '${ch}'`,
        variables: { i, ch, stackTop: ch },
        narration: `Saw opening '${ch}' → push onto top of stack.`,
      });
    } else if (ch in pairs) {
      const top = stack[stack.length - 1];
      if (top !== pairs[ch]) {
        steps.push({
          expr,
          index: i,
          stack: [...stack],
          validSoFar: false,
          activeLine: 4,
          badge: `MISMATCH '${ch}'`,
          variables: { i, ch, expected: top ? `matching ${top}` : 'empty stack' },
          narration: `Mismatch at index ${i}! Saw '${ch}', but stack top is ${
            top ? `'${top}'` : 'empty'
          }. Invalid expression!`,
        });
        return steps;
      }
      stack.pop();
      steps.push({
        expr,
        index: i,
        stack: [...stack],
        validSoFar: true,
        activeLine: 5,
        badge: `POP '${top}'`,
        variables: { i, ch, popped: top },
        narration: `Closing '${ch}' matches top '${top}' → pop '${top}' from stack.`,
      });
    }
  }

  const ok = stack.length === 0;
  steps.push({
    expr,
    index: expr.length,
    stack: [...stack],
    validSoFar: ok,
    activeLine: 6,
    badge: ok ? 'BALANCED ✓' : 'UNCLOSED ✗',
    variables: { remainingOnStack: stack.length },
    narration: ok
      ? 'End of string and stack is empty → Valid balanced expression!'
      : `End of string, but ${stack.length} unclosed bracket(s) remain on stack → Invalid!`,
  });
  return steps;
}
