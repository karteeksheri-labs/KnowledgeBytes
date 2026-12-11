import type { ConceptLesson } from '@/types/course';

export const dsaModule4Lessons: ConceptLesson[] = [
  {
    id: 'dsa-13',
    slug: 'binary-trees-traversals',
    moduleId: 'dsa-trees-strings',
    order: 13,
    title: 'Binary Trees & Traversals (DFS vs. BFS)',
    subtitle: 'Understand hierarchical data—and master Preorder, Inorder, Postorder, and Level-Order visits.',
    difficulty: 'Foundational',
    estimatedMinutes: 11,
    simulatorId: 'dsa-binary-tree',
    tags: ['Binary Tree', 'DFS', 'BFS', 'Preorder', 'Inorder', 'Postorder'],
    beginnerSummary:
      'A tree is like a company org chart turned upside down: one CEO root at the top, branching to at most two direct reports below each manager.',
    mentalModel:
      'The ONLY difference between Preorder, Inorder, and Postorder DFS is whether you process the node BEFORE, BETWEEN, or AFTER visiting its children.',
    everydayAnalogy: {
      title: 'Exploring a Family Tree: Depth-First vs. Generation-by-Generation',
      story:
        'DFS walks all the way down one branch to the youngest grandchild before coming back up. BFS visits all grandparents, then all parents, then all grandchildren—one floor at a time!',
      mapping: [
        { realWorld: 'Root → Left → Right (top-down copy)', concept: 'Preorder DFS' },
        { realWorld: 'Left → Root → Right (sorted BST output)', concept: 'Inorder DFS' },
        { realWorld: 'Left → Right → Root (delete children before parent)', concept: 'Postorder DFS' },
        { realWorld: 'Floor-by-floor using a Queue', concept: 'Level-Order BFS' },
      ],
    },
    predictPrompt: {
      question:
        'Which traversal visits nodes of a Binary Search Tree in exact sorted ascending order: 10, 20, 30, 40, 50, 60, 70?',
      options: ['Preorder', 'Inorder (Left → Root → Right)', 'Level-Order BFS'],
      correctIndex: 1,
      reveal: 'Because left children are smaller and right children are larger, Left → Root → Right naturally prints sorted order!',
    },
    complexity: {
      timeBest: 'O(n)',
      timeAvg: 'O(n)',
      timeWorst: 'O(n)',
      space: 'O(H) DFS stack / O(W) BFS queue',
      scaleExample: 'Balanced tree of 1,000,000 nodes has height H ≈ 20!',
    },
    feynmanPrompt:
      'Give one real use case each for Preorder, Inorder, Postorder, and Level-Order traversal.',
    glossary: {
      'Preorder DFS': 'Visits Root → Left → Right; ideal for serializing or cloning tree structure top-down.',
      'Inorder DFS': 'Visits Left → Root → Right; extracts sorted ascending keys from any Binary Search Tree.',
      'Postorder DFS': 'Visits Left → Right → Root; computes subtree heights/sizes bottom-up or frees child nodes safely.',
      'Level-Order BFS': 'Explores tree depth-by-depth using a FIFO queue, finding minimum leaf depth immediately.',
    },
    keyTakeaways: [
      'Preorder: clone/serialize a tree. Inorder: extract sorted keys from a BST. Postorder: compute subtree sizes/heights bottom-up.',
      'Level-Order BFS uses a FIFO queue; DFS uses the call stack (or an explicit stack).',
      'Balanced tree height H = O(log n); skewed tree height H = O(n).',
    ],
    experiments: [
      {
        id: 'exp-bt-1',
        title: 'Observe Sorted Output in Inorder',
        instruction: 'Step through INORDER mode on the tree.',
        observation: 'Output comes out 10 → 20 → 30 → 40 → 50 → 60 → 70!',
      },
      {
        id: 'exp-bt-2',
        title: 'Compare Floor-by-Floor BFS',
        instruction: 'Switch to Level-Order (BFS) and watch the FIFO queue.',
        observation: 'BFS visits 40, then 20 & 60, then the bottom row.',
      },
      {
        id: 'exp-bt-3',
        title: 'Trace Bottom-Up Postorder',
        instruction: 'Switch to POSTORDER and watch when root 40 is finally visited.',
        observation: 'Root 40 is visited LAST—after every single descendant finishes.',
      },
    ],
    sections: [
      {
        id: 'recursion-trust',
        title: 'How to Write Any Recursive Tree Function Effortlessly',
        paragraphs: [
          '1) Base case: if (!node) return default (0 for height, true for valid). 2) Trust the recursion to solve `left` and `right` subtrees. 3) Combine `left`, `right`, and `node.val`.',
        ],
        callout: {
          kind: 'insight',
          title: 'Two Numbers Uniquely Reconstruct a Binary Tree',
          body: 'An Inorder traversal + either Preorder or Postorder uniquely rebuilds any binary tree with distinct node values: Preorder’s first element (or Postorder’s last) identifies the Root, and Inorder splits left vs. right subtrees!',
        },
      },
      {
        id: 'morris-and-diameter',
        title: 'Tree Diameter & O(1)-Space Iterative DFS',
        paragraphs: [
          'Computing **Tree Diameter** (longest path between any two nodes) uses Postorder: at every node, candidate path is `leftHeight + rightHeight`, while returning `1 + max(leftHeight, rightHeight)` up to the parent—running in single-pass `O(n)` instead of naive `O(n²)`!',
          'When recursion depth on a skewed 100,000-node tree risks stack overflow, simulate Preorder/Inorder using an explicit heap stack (`O(H)`) or **Morris Traversal** (`O(1)` extra space via temporary right-leaf threads).',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'DFS Inorder & BFS Level Order',
        language: 'Pseudocode',
        caption: '3 lines for recursive DFS; a Queue loop for BFS.',
        code: `function inorder(node):\n  if node == null: return\n  inorder(node.left)\n  visit(node.val)\n  inorder(node.right)`,
      },
      {
        title: 'DFS Inorder & BFS Level Order',
        language: 'Python',
        caption: 'Includes BFS using collections.deque.',
        code: `from collections import deque\n\ndef level_order(root):\n    if not root: return []\n    q, res = deque([root]), []\n    while q:\n        node = q.popleft()\n        res.append(node.val)\n        if node.left: q.append(node.left)\n        if node.right: q.append(node.right)\n    return res`,
      },
      {
        title: 'DFS Inorder & BFS Level Order',
        language: 'TypeScript',
        caption: 'Recursive height helper in 3 lines.',
        code: `export function maxDepth(root: TreeNode | null): number {\n  if (!root) return 0;\n  return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));\n}`,
      },
    ],
    tradeOffs: [
      {
        approach: 'DFS (Recursive Stack)',
        pros: 'Tiny O(log n) space on balanced trees; super clean code.',
        cons: 'Can stack-overflow on a 100,000-node skewed chain.',
        bestFor: 'Path sums, subtree heights, BST validation.',
      },
      {
        approach: 'BFS (Iterative Queue)',
        pros: 'Finds shallowest node / min depth first; no stack overflow.',
        cons: 'Last level of a full tree holds N/2 nodes (O(n) queue space).',
        bestFor: 'Shortest depth, level-by-level UI trees.',
      },
    ],
    productionCases: [
      {
        company: 'Web Browsers',
        system: 'DOM & React Fiber Tree',
        detail: 'Traverses component/DOM trees with DFS work loops to diff and paint UI updates.',
      },
      {
        company: 'Compilers',
        system: 'Abstract Syntax Trees (AST)',
        detail: 'Evaluates math expressions and optimizes code via Postorder AST traversals.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'When deleting/freeing a tree from memory, which traversal order must you use?',
        options: ['Preorder', 'Inorder', 'Postorder', 'Random'],
        correctIndex: 2,
        explanation: 'Postorder frees left and right children BEFORE freeing the parent node holding their pointers.',
      },
      {
        id: 'q2',
        prompt: 'In a complete binary tree of 1,023 nodes, how many levels deep is the tree (node-height, where root = level 1)?',
        options: ['512', '10', '100', '32'],
        correctIndex: 1,
        explanation: '2¹⁰ - 1 = 1,023 nodes across 10 levels (equivalent to edge-height 9 from root to leaf).',
      },
      {
        id: 'q3',
        prompt: 'Which data structure does Level-Order traversal rely on?',
        options: ['Stack', 'Queue', 'Hash Table', 'Trie'],
        correctIndex: 1,
        explanation: 'A FIFO queue ensures all nodes at depth d finish before depth d + 1 begins.',
      },
    ],
  },
  {
    id: 'dsa-14',
    slug: 'binary-search-trees-avl',
    moduleId: 'dsa-trees-strings',
    order: 14,
    title: 'Binary Search Trees & Self-Balancing (AVL / Red-Black)',
    subtitle: 'Maintain sorted dynamic collections in O(log n)—and prevent degenerate linked-list skew with rotations.',
    difficulty: 'Intermediate',
    estimatedMinutes: 12,
    simulatorId: 'dsa-bst-avl',
    tags: ['BST', 'AVL Tree', 'Rotations', 'O(log n)'],
    beginnerSummary:
      'A Binary Search Tree keeps smaller keys on the left and larger keys on the right. If you insert already-sorted numbers, it tilts into a straight line—so AVL trees rotate nodes to stay balanced!',
    mentalModel:
      'Every BST node enforces left < root < right; AVL rotations restructure local pointers in O(1) to keep height strictly ≤ 1.44 log₂(n).',
    everydayAnalogy: {
      title: 'A Hanging Mobile That Re-Centers Its Weights',
      story:
        'Imagine hanging weights on a mobile: if you keep hanging heavier weights only on the right side, the mobile tips sideways! Shifting the middle hook one notch right (a Tree Rotation) keeps the mobile wide and balanced while keeping left-to-right order identical.',
      mapping: [
        { realWorld: 'Lighter weights left, heavier right', concept: 'BST Invariant (L < Root < R)' },
        { realWorld: 'Tipping into a vertical line', concept: 'Skewed BST O(n) Worst Case' },
        { realWorld: 'Re-centering the pivot hook', concept: 'AVL Left / Right Rotation' },
      ],
    },
    predictPrompt: {
      question:
        'What happens to search speed if you insert [10, 20, 30, 40, 50, 60] in order into a regular (unbalanced) BST?',
      options: [
        'It stays O(log n) fast',
        'Every node hangs to the right, turning it into an O(n) linked list',
        'It refuses sorted inputs',
      ],
      correctIndex: 1,
      reveal: 'Every new key is larger than the last, creating a single right-leaning chain of height N!',
    },
    complexity: {
      timeBest: 'O(1)',
      timeAvg: 'O(log n)',
      timeWorst: 'O(n) BST · O(log n) AVL/RB',
      space: 'O(n)',
      scaleExample: 'AVL height for 1,000,000 keys is guaranteed < 29 hops',
    },
    feynmanPrompt:
      'Why does an AVL rotation fix tree height without breaking the sorted BST order?',
    glossary: {
      'BST Invariant': 'Property guaranteeing all keys in left subtree `< node.val <` all keys in right subtree.',
      'Balance Factor (BF)': '`height(left) - height(right)`; AVL trees enforce `BF ∈ {-1, 0, +1}` on every node.',
      'Tree Rotation': 'O(1) local pointer rearrangement (`LL`, `RR`, `LR`, `RL`) reducing subtree height while keeping Inorder sorted order identical.',
      'Red-Black Tree': 'Color-balanced BST bounding longest path ≤ 2× shortest path with at most 2 rotations per insert.',
    },
    keyTakeaways: [
      'Balance Factor = height(left) - height(right). AVL requires BF ∈ {-1, 0, +1} at every node.',
      '4 rotation cases: LL (Right rotate), RR (Left rotate), LR (Left then Right), RL (Right then Left).',
      'Red-Black trees relax balance slightly for fewer rotations on heavy writes (used in C++ std::map / Java TreeMap).',
    ],
    experiments: [
      {
        id: 'exp-avl-1',
        title: 'Break an Unbalanced BST',
        instruction: 'With AVL OFF, click "Insert Sorted [10..60]".',
        observation: 'Tree height shoots up to 6 levels in a straight right-leaning chain.',
      },
      {
        id: 'exp-avl-2',
        title: 'Restore Balance with AVL Rotations',
        instruction: 'Click "Enable AVL Self-Balancing".',
        observation: 'Height immediately snaps down to 3 levels while preserving sorted order!',
      },
      {
        id: 'exp-avl-3',
        title: 'Insert Custom Key',
        instruction: 'Insert any new number (e.g. 55) and watch AVL stay balanced.',
        observation: 'Rotations trigger automatically whenever |BF| > 1.',
      },
    ],
    sections: [
      {
        id: 'bst-validation-pitfall',
        title: 'Classic Bug: Validating a BST Locally vs. Globally',
        paragraphs: [
          'Checking only `node.left.val < node.val < node.right.val` is WRONG! A node deep inside the left subtree could still exceed the root. Always pass `(minBound, maxBound)` ranges down the recursion.',
        ],
        callout: {
          kind: 'warning',
          title: 'Two-Node BST Deletion Rule',
          body: 'To delete a BST node with TWO children, replace its value with its **Inorder Successor** (leftmost leaf in its right subtree), then recursively delete that successor node (which has at most 1 child!).',
        },
      },
      {
        id: 'avl-height-guarantee',
        title: 'How Rotations Guarantee O(log n) Height',
        paragraphs: [
          'Because every AVL subtree obeys `|height(left) - height(right)| ≤ 1`, the minimum number of nodes in an AVL tree of height `h` follows Fibonacci numbers—proving `h ≤ 1.44 log₂(n + 2)`.',
          'For **LR** or **RL** zig-zag imbalances, one single rotation swaps the middle grandchild incorrectly, so double-rotations first straighten the inner bend before rotating the top parent.',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'BST Search & Range Validation',
        language: 'Pseudocode',
        caption: 'Pass min/max bounds down to validate global BST invariant.',
        code: `function isValidBST(node, low, high):\n  if node == null: return true\n  if node.val <= low or node.val >= high: return false\n  return isValidBST(node.left, low, node.val) and isValidBST(node.right, node.val, high)`,
      },
      {
        title: 'BST Search & Range Validation',
        language: 'Python',
        caption: 'O(n) validation, O(H) space.',
        code: `def is_valid_bst(node, low=float('-inf'), high=float('inf')) -> bool:\n    if not node: return True\n    if not (low < node.val < high): return False\n    return is_valid_bst(node.left, low, node.val) and is_valid_bst(node.right, node.val, high)`,
      },
      {
        title: 'BST Search & Range Validation',
        language: 'TypeScript',
        caption: 'Iterative BST lookup runs in O(1) space.',
        code: `export function searchBst(root: BstNode | null, target: number): BstNode | null {\n  let cur = root;\n  while (cur && cur.val !== target) {\n    cur = target < cur.val ? cur.left : cur.right;\n  }\n  return cur;\n}`,
      },
    ],
    tradeOffs: [
      {
        approach: 'AVL Tree',
        pros: 'Strictly balanced (faster reads/lookups).',
        cons: 'May perform more rotations during inserts/deletes.',
        bestFor: 'Read-heavy sorted indexes.',
      },
      {
        approach: 'Red-Black Tree',
        pros: 'At most 2 rotations per insert; faster mutations.',
        cons: 'Slightly taller worst-case height (≤ 2 log₂ n).',
        bestFor: 'Standard libraries (C++ map, Java TreeMap, Linux CFS scheduler).',
      },
    ],
    productionCases: [
      {
        company: 'Linux Kernel',
        system: 'CFS Process Scheduler & Virtual Memory',
        detail: 'Uses Red-Black Trees to always pick the process with the lowest virtual runtime in O(log n).',
      },
      {
        company: 'Java / C++ STL',
        system: 'TreeMap / std::map',
        detail: 'Backed by Red-Black Trees to guarantee O(log n) ordered range scans.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'What is the maximum allowed Balance Factor difference in an AVL tree?',
        options: ['0', '1', '2', 'log n'],
        correctIndex: 1,
        explanation: 'At every node, |height(left) - height(right)| ≤ 1.',
      },
      {
        id: 'q2',
        prompt: 'Does a Tree Rotation change the Inorder traversal sequence of keys?',
        options: ['Yes, it reverses them', 'No—Inorder sequence remains 100% identical', 'Only for odd nodes', 'Yes, it deletes duplicates'],
        correctIndex: 1,
        explanation: 'Rotations preserve the exact left < root < right BST property.',
      },
      {
        id: 'q3',
        prompt: 'When should you pick a Balanced BST over a Hash Table?',
        options: [
          'When you need O(1) unsorted lookup',
          'When you need sorted order, floor/ceiling, or range queries [L..R]',
          'When keys are strings',
          'Never',
        ],
        correctIndex: 1,
        explanation: 'Balanced BSTs support predecessor/successor and range queries in O(log n).',
      },
    ],
  },
  {
    id: 'dsa-15',
    slug: 'heaps-priority-queues',
    moduleId: 'dsa-trees-strings',
    order: 15,
    title: 'Binary Heaps & Priority Queues',
    subtitle: 'Always grab the highest-priority item in O(1) and update priorities in O(log n) using a flat array.',
    difficulty: 'Intermediate',
    estimatedMinutes: 11,
    simulatorId: 'dsa-heap-pq',
    tags: ['Heap', 'Priority Queue', 'Top-K', 'Median Stream'],
    beginnerSummary:
      'A Priority Queue is an ER waiting room: critical patients jump ahead of minor scrapes, and the sickest patient is ALWAYS ready at index 0.',
    mentalModel:
      'A Binary Heap packs a complete tree into a flat array (`parent=(i-1)/2`, `children=2i+1, 2i+2`), keeping min/max at index 0 in O(log n) per push/pop.',
    everydayAnalogy: {
      title: 'Hospital Emergency Room Triage',
      story:
        'In a normal coffee-shop queue, a patient with a broken fingernail who arrived first goes before someone having a heart attack. A Min-Heap gives severity scores (1 = critical, 30 = mild) and always puts the lowest number right at the front!',
      mapping: [
        { realWorld: 'Most critical patient at front door', concept: 'Root heap[0] = O(1) Peek' },
        { realWorld: 'Critical new arrival rushing forward', concept: 'Bubble Up (Sift Up)' },
        { realWorld: 'Next patient promoted when front treated', concept: 'Extract Min + Sift Down' },
      ],
    },
    predictPrompt: {
      question:
        'You want to find the Top 10 largest numbers out of 1,000,000 streaming numbers using minimal RAM. Which heap works best?',
      options: [
        'A Max-Heap of size 1,000,000',
        'A Min-Heap of size 10 (evicting the smallest of the top 10 whenever a bigger number arrives)',
        'Sort all 1,000,000 numbers',
      ],
      correctIndex: 1,
      reveal: 'A Min-Heap of size K=10 acts as a bouncer: the weakest VIP sits at root [0]. Any newcomer stronger than root kicks root out! Only O(K) RAM and O(n log K) time!',
    },
    complexity: {
      timeBest: 'O(1) Peek Min/Max',
      timeAvg: 'O(log n) Push / Pop · O(n) Heapify',
      timeWorst: 'O(log n) Push / Pop',
      space: 'O(n) array (zero node pointers)',
      scaleExample: 'Heapify builds a 1,000,000-item heap in O(n), faster than O(n log n)!',
    },
    feynmanPrompt:
      'Why does a Binary Heap NOT need Node objects with `left` and `right` pointers?',
    glossary: {
      'Binary Heap': 'Complete binary tree packed densely in a flat array keeping min (or max) at index 0.',
      'Sift Up / Sift Down': 'O(log n) swap loops restoring heap order along one root-to-leaf path after insert or extract.',
      'Floyd’s Heapify': 'Bottom-up `O(n)` algorithm turning any unordered array into a valid heap by sifting down from `n/2 - 1` to `0`.',
      'K-Way Merge': 'Merging K sorted lists/SSTables in `O(N log K)` using a Min-Heap holding one head element per list.',
    },
    keyTakeaways: [
      'Array index math: `left = 2i + 1`, `right = 2i + 2`, `parent = Math.floor((i - 1) / 2)`.',
      'Top-K largest uses a Min-Heap of size K; Top-K smallest uses a Max-Heap of size K.',
      'Two Heaps (Max-Heap for lower half + Min-Heap for upper half) tracks Streaming Median in O(log n)!',
    ],
    experiments: [
      {
        id: 'exp-hp-1',
        title: 'Watch Bubble-Up Promotion',
        instruction: 'Step through "Trace Insert (3)" and watch 3 swap upward to root [0].',
        observation: 'Only elements along the single root-to-leaf path are touched (O(log n)).',
      },
      {
        id: 'exp-hp-2',
        title: 'Trace Extract-Min Sift-Down',
        instruction: 'Switch to "Trace Extract Min" and step through.',
        observation: 'Last element moves to [0] and sifts down via the smaller child.',
      },
      {
        id: 'exp-hp-3',
        title: 'Load ER Triage Queue',
        instruction: 'Click "Load Triage Queue" and test extract/insert.',
        observation: 'The heap does NOT sort the entire array—only guarantees parent ≤ children.',
      },
    ],
    sections: [
      {
        id: 'heapify-linear',
        title: 'Surprise Fact: Building a Heap Is O(n), Not O(n log n)',
        paragraphs: [
          'Running bottom-up `siftDown` from index `n/2 - 1` down to `0` builds a heap in linear O(n) time because half the nodes are leaves (0 swaps) and only 1 node is the root!',
        ],
        callout: {
          kind: 'formula',
          title: 'Flat 0-Indexed Heap Arithmetic & Heapify Series',
          body: 'left = 2i + 1  ·  right = 2i + 2  ·  parent = ⌊(i − 1)/2⌋   |   Σ (nodes at height h × h) ≤ 2N → O(n) Heapify',
        },
      },
      {
        id: 'lazy-deletion-and-indexed-heaps',
        title: 'Lazy Deletion & Task Scheduler Cooldowns',
        paragraphs: [
          'Standard heaps lack O(log n) arbitrary-element removal unless you track node positions in a secondary HashMap (`Indexed Priority Queue`). In practice, push updated entries and **skip stale popped entries** using a lookup map/visited set (`Dijkstra` style) or maintain an explicit `invalidCount`!',
          'Heaps also excel at **Task Scheduling with Cooldowns** and **K-Way Sorted Merge** (external merge sort of multi-GB log files).',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'Top-K Largest with a Min-Heap',
        language: 'Pseudocode',
        caption: 'Maintains only K elements in RAM.',
        code: `minHeap = []\nfor x in stream:\n  minHeap.push(x)\n  if minHeap.size() > K: minHeap.popMin()\nreturn minHeap`,
      },
      {
        title: 'Top-K Largest with a Min-Heap',
        language: 'Python',
        caption: 'Python `heapq` is a built-in Min-Heap.',
        code: `import heapq\n\ndef top_k_largest(nums: list[int], k: int) -> list[int]:\n    heap = []\n    for x in nums:\n        heapq.heappush(heap, x)\n        if len(heap) > k:\n            heapq.heappop(heap)\n    return heap`,
      },
      {
        title: 'Top-K Largest with a Min-Heap',
        language: 'TypeScript',
        caption: 'Index-based sift-up helper.',
        code: `export function heapPush(heap: number[], val: number): void {\n  heap.push(val);\n  let i = heap.length - 1;\n  while (i > 0) {\n    const p = (i - 1) >> 1;\n    if (heap[i] >= heap[p]) break;\n    [heap[i], heap[p]] = [heap[p], heap[i]];\n    i = p;\n  }\n}`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Binary Heap',
        pros: 'O(1) min/max peek, compact array, zero pointer overhead.',
        cons: 'Searching for an arbitrary element takes O(n).',
        bestFor: 'Dijkstra, A*, task schedulers, Top-K, Huffman coding.',
      },
      {
        approach: 'Balanced BST',
        pros: 'O(log n) arbitrary search, delete, and sorted iteration.',
        cons: 'Higher memory overhead (left/right/parent pointers).',
        bestFor: 'Full ordered dictionaries.',
      },
    ],
    productionCases: [
      {
        company: 'Operating Systems',
        system: 'Timer Wheels & CPU Priority Queues',
        detail: 'Schedules millions of sleep timers so the soonest-expiring timer is always at heap[0].',
      },
      {
        company: 'Google Maps / Uber',
        system: 'A* & Dijkstra Frontier',
        detail: 'Uses priority queues to always expand the road intersection with lowest cost next.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'In a 0-indexed Binary Heap array, what are the children indices of node i?',
        options: ['i+1 and i+2', '2i and 2i+1', '2i+1 and 2i+2', 'i/2 and i/2+1'],
        correctIndex: 2,
        explanation: 'Root at 0 has children 1 and 2; node 1 has children 3 and 4 (2*1+1, 2*1+2).',
      },
      {
        id: 'q2',
        prompt: 'Is a Binary Heap array completely sorted?',
        options: [
          'Yes, always ascending',
          'No—only parent ≤ child is guaranteed; siblings can be in any order',
          'Yes, except the last item',
          'Only if N is a power of 2',
        ],
        correctIndex: 1,
        explanation: 'Heaps are partially ordered: heap[0] is guaranteed min, not the whole array.',
      },
      {
        id: 'q3',
        prompt: 'How do you track a Streaming Median in O(log n) per incoming number?',
        options: [
          'Re-sort every time',
          'Use a Max-Heap for the smaller half and a Min-Heap for the larger half',
          'Use a single Min-Heap',
          'Use a Stack',
        ],
        correctIndex: 1,
        explanation: 'Keeping the two heaps balanced within 1 element lets you read the median from their tops in O(1).',
      },
    ],
  },
  {
    id: 'dsa-16',
    slug: 'tries-prefix-trees',
    moduleId: 'dsa-trees-strings',
    order: 16,
    title: 'Tries (Prefix Trees) & Autocomplete',
    subtitle: 'Power instant search-box autocomplete and IP routing in O(word length) regardless of dictionary size.',
    difficulty: 'Intermediate',
    estimatedMinutes: 10,
    simulatorId: 'dsa-trie',
    tags: ['Trie', 'Prefix Tree', 'Autocomplete', 'Strings'],
    beginnerSummary:
      'A Trie is a dictionary where words that start with the same letters share the same hallway—walk `a → p → p` once and you immediately see `apple`, `apply`, and `app`!',
    mentalModel:
      'A Trie indexes words character-by-character so prefix lookup time O(L) depends ONLY on the query length, never on how many million words exist.',
    everydayAnalogy: {
      title: 'Airport Gate Signs Narrowing Down Your Terminal',
      story:
        'Instead of listing every gate on one huge sign, airport signs branch step by step: Terminal A → Concourse B → Gate 4. A Trie follows one letter sign per step until you hit your word or see all completions ahead.',
      mapping: [
        { realWorld: 'Shared hallway for "ap..." words', concept: 'Shared Prefix Nodes' },
        { realWorld: 'Doorway flag marking a finished word', concept: 'isEndOfWord Boolean' },
        { realWorld: 'Walking 3 signs for a 3-letter prefix', concept: 'O(L) Lookup Time' },
      ],
    },
    predictPrompt: {
      question:
        'A dictionary grows from 1,000 words to 10,000,000 words. How much slower does checking if a 5-letter prefix exists in a Trie become?',
      options: ['10,000× slower', 'Logarithmically slower', '0× slower—still just 5 steps!'],
      correctIndex: 2,
      reveal: 'Trie prefix lookup walks 1 edge per character of your query (5 steps), completely independent of total dictionary size!',
    },
    complexity: {
      timeBest: 'O(L) word length',
      timeAvg: 'O(L)',
      timeWorst: 'O(L)',
      space: 'O(total characters across unique prefixes)',
      scaleExample: 'Checking prefix "app" takes 3 steps whether dictionary has 100 or 10M words',
    },
    feynmanPrompt:
      'When does a Trie beat a Hash Table for string lookups?',
    glossary: {
      'Trie (Prefix Tree)': 'Tree indexing strings one character/edge per level so all strings sharing a prefix share ancestor nodes.',
      'End-of-Word Flag': 'Boolean marker distinguishing a complete inserted word (`"app"`) from a pure intermediate prefix (`"ap"`).',
      'Radix Tree (Patricia Trie)': 'Space-compressed Trie collapsing single-child edge chains into substring edges.',
      'Bitwise XOR Trie': 'Binary 32-bit Trie finding maximum `a ^ b` pair across an integer array in O(32 · N) time.',
    },
    keyTakeaways: [
      'Insert, exact search, and startsWith(prefix) all run in O(L) where L is word length.',
      'Hash Tables cannot answer `startsWith("ap")` without scanning all keys; Tries do it natively.',
      'Radix Trees (Compressed Tries) merge single-child chains (`t → r → e → e` into `"tree"`) to slash memory use.',
    ],
    experiments: [
      {
        id: 'exp-trie-1',
        title: 'Trace Live Prefix Paths',
        instruction: 'Type "ap", "ba", and "z" into the Search Prefix box.',
        observation: 'Watch the highlighted root-to-node path and autocomplete list update instantly.',
      },
      {
        id: 'exp-trie-2',
        title: 'Insert a Custom Word',
        instruction: 'Type a new word like "apricot" and click Add Word.',
        observation: 'It reuses the existing "ap" prefix nodes and branches off at "r".',
      },
      {
        id: 'exp-trie-3',
        title: 'Click an Autocomplete Candidate',
        instruction: 'Click one of the suggested completion chips.',
        observation: 'Walking down to the leaf confirms the exact `isEnd` word node.',
      },
    ],
    sections: [
      {
        id: 'trie-memory-tips',
        title: 'Optimizing Trie Memory in Production',
        paragraphs: [
          'Allocating a 26-slot array at every node wastes memory on sparse trees. Production tries use hash maps for children or Compress chains into Radix/Patricia Tries (used in Go/Express URL routers and IP longest-prefix matching).',
        ],
        callout: {
          kind: 'insight',
          title: 'Hidden Superpower: Maximum XOR Pair With a Binary Trie',
          body: 'Insert integers bit-by-bit (MSB bit 30 down to 0) into a 2-child Binary Trie: to maximize `x ^ y`, greedily walk the OPPOSITE bit (`1 - bit`) whenever available in strict O(32) steps!',
        },
      },
      {
        id: 'wildcard-and-word-search-ii',
        title: 'Wildcard `.` DFS & Word Search II Pruning',
        paragraphs: [
          'Tries shine on regex-lite wildcards (`search("b.d")`: recurse across all children on `.`), and on 2D **Word Search II** grids—pruning dead grid DFS branches the moment `prefix` vanishes from the Trie and trimming matched leaf words to keep runtime linear in valid answers!',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'Trie Insert & StartsWith',
        language: 'Pseudocode',
        caption: 'One loop over characters of the word.',
        code: `insert(word):\n  cur = root\n  for ch in word:\n    if ch not in cur.children: cur.children[ch] = TrieNode()\n    cur = cur.children[ch]\n  cur.isEnd = true`,
      },
      {
        title: 'Trie Insert & StartsWith',
        language: 'Python',
        caption: 'Dictionary-backed children handle any Unicode alphabet.',
        code: `class Trie:\n    def __init__(self):\n        self.root = {}\n    def insert(self, word: str) -> None:\n        cur = self.root\n        for ch in word:\n            cur = cur.setdefault(ch, {})\n        cur['#'] = True\n    def starts_with(self, prefix: str) -> bool:\n        cur = self.root\n        for ch in prefix:\n            if ch not in cur: return False\n            cur = cur[ch]\n        return True`,
      },
      {
        title: 'Trie Insert & StartsWith',
        language: 'TypeScript',
        caption: 'Clean Map-based Trie.',
        code: `class TrieNode { children = new Map<string, TrieNode>(); isEnd = false; }\nexport class Trie {\n  root = new TrieNode();\n  insert(word: string) {\n    let cur = this.root;\n    for (const ch of word) {\n      if (!cur.children.has(ch)) cur.children.set(ch, new TrieNode());\n      cur = cur.children.get(ch)!;\n    }\n    cur.isEnd = true;\n  }\n}`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Trie / Radix Tree',
        pros: 'O(L) prefix autocomplete, ordered traversal, zero hash collisions.',
        cons: 'Higher RAM per node and pointer-chasing compared to compact HashMaps.',
        bestFor: 'Autocomplete, spellcheckers, IP routing tables, URL routers.',
      },
      {
        approach: 'HashSet',
        pros: 'Lower memory for exact full-word lookup.',
        cons: 'Cannot find all words starting with a prefix efficiently.',
        bestFor: 'Exact membership checks.',
      },
    ],
    productionCases: [
      {
        company: 'Internet Core Routers',
        system: 'Longest Prefix Match (IP Routing)',
        detail: 'Matches destination IP bit-prefixes at line rate using compressed Radix Tries.',
      },
      {
        company: 'Lucene / Elasticsearch',
        system: 'Finite State Transducers (FST)',
        detail: 'Compresses both shared prefixes AND shared suffixes across billions of indexed search terms.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'What does `isEnd = true` on a Trie node tell us?',
        options: [
          'The node has no children',
          'A complete valid word ends at this node (even if longer words continue below)',
          'The Trie is full',
          'Delete this node',
        ],
        correctIndex: 1,
        explanation: 'For example, "app" has `isEnd = true` at the second `p` even though "apple" continues down.',
      },
      {
        id: 'q2',
        prompt: 'What is the time complexity to check if `prefix` of length L exists in a Trie of N words?',
        options: ['O(N)', 'O(N log L)', 'O(L)', 'O(1)'],
        correctIndex: 2,
        explanation: 'You walk at most L character edges from the root.',
      },
      {
        id: 'q3',
        prompt: 'How does a Radix Tree (Compressed Trie) save memory?',
        options: [
          'By deleting vowels',
          'By merging chains of single-child nodes into one edge labeled with a substring',
          'By using Bloom filters',
          'By limiting words to 5 letters',
        ],
        correctIndex: 1,
        explanation: 'Single-branch paths like r-o-u-t-e collapse into a single edge.',
      },
    ],
  },
  {
    id: 'dsa-17',
    slug: 'string-matching-kmp-rabin-karp',
    moduleId: 'dsa-trees-strings',
    order: 17,
    title: 'String Matching: KMP & Rabin-Karp',
    subtitle: 'Find exact substrings in O(n + m) linear time without ever sliding backward after a mismatch.',
    difficulty: 'Advanced',
    estimatedMinutes: 12,
    simulatorId: 'dsa-string-matching',
    tags: ['KMP', 'LPS Table', 'Rabin-Karp', 'Rolling Hash'],
    beginnerSummary:
      'Naive search rewinds all the way back after every mismatch (O(n·m)). KMP remembers the pattern prefix you ALREADY matched so the text pointer only moves forward!',
    mentalModel:
      'KMP’s LPS array records the longest proper prefix that is also a suffix—so on mismatch, pattern pointer j jumps straight to the next valid overlap.',
    everydayAnalogy: {
      title: 'Reading a Repeating Music Chorus Without Rewinding the Tape',
      story:
        'Suppose you are listening for "ABABC" and just heard "ABAB" followed by "A" instead of "C". You already heard "AB" at the end—so instead of rewinding the tape to search from scratch, you keep listening from "AB"!',
      mapping: [
        { realWorld: 'Already-heard overlap at the end', concept: 'Longest Prefix Suffix (LPS)' },
        { realWorld: 'Never rewinding the audio tape', concept: 'Text Pointer i Never Decrements' },
        { realWorld: 'Comparing fingerprints of 5-letter chunks', concept: 'Rabin-Karp Rolling Hash' },
      ],
    },
    predictPrompt: {
      question:
        'Searching text "AAAA...AAAB" (10,000 As) for pattern "AAAAB" (1,000 As): how many comparisons does Naive vs. KMP take?',
      options: [
        'Both take ~10,000',
        'Naive takes ~10,000,000 (O(n·m)) while KMP takes ~11,000 (O(n+m))',
        'KMP is slower because of LPS',
      ],
      correctIndex: 1,
      reveal: 'Naive keeps matching 999 As and failing on B, rewinding every time! KMP’s LPS keeps j at 999 and finishes in O(n + m).',
    },
    complexity: {
      timeBest: 'O(n + m)',
      timeAvg: 'O(n + m)',
      timeWorst: 'O(n + m) KMP · O(nm) Rabin-Karp rare collision',
      space: 'O(m) LPS table',
      scaleExample: 'Avoids catastrophic O(n·m) worst-case spikes on repetitive DNA/log strings',
    },
    feynmanPrompt:
      'What number does `lps[k]` store, and why does it prevent `i` from moving backward in KMP?',
    glossary: {
      'LPS Table (Failure Function)': 'Array storing longest proper prefix of `pat[0..k]` that is also a suffix of `pat[0..k]`.',
      'KMP (Knuth-Morris-Pratt)': 'Exact substring matcher guaranteeing O(n + m) worst-case time because text pointer `i` never decrements.',
      'Rolling Hash': 'Polynomial modular hash updated in O(1) per character window slide (`(h - old * B^(m-1)) * B + new`).',
      'Las Vegas Verification': 'Confirming exact character-by-character match whenever Rabin-Karp rolling hashes agree to avoid hash collision errors.',
    },
    keyTakeaways: [
      'LPS[k] = length of longest proper prefix of `pattern[0..k]` that equals a suffix of `pattern[0..k]`.',
      'KMP guarantees O(n + m) worst-case time—vital against adversarial inputs.',
      'Rabin-Karp uses a sliding Rolling Hash (O(1) hash update per slide) and shines when searching for MANY patterns at once.',
    ],
    experiments: [
      {
        id: 'exp-kmp-1',
        title: 'Observe an LPS Failure Jump',
        instruction: 'Step through the default string until text[i] mismatches and j jumps via LPS.',
        observation: 'Notice text pointer i stays put while j snaps back only to the matching prefix!',
      },
      {
        id: 'exp-kmp-2',
        title: 'Find the Exact Match',
        instruction: 'Continue stepping until a full match highlights in emerald.',
        observation: 'After matching, KMP still uses LPS so overlapping matches are never missed.',
      },
      {
        id: 'exp-kmp-3',
        title: 'Test Repetitive Overlapping Text',
        instruction: 'Click "Test Overlapping AAAA" and step through.',
        observation: 'Matches at adjacent indices are detected cleanly without rewinding i.',
      },
    ],
    sections: [
      {
        id: 'rolling-hash-rabin-karp',
        title: 'Rabin-Karp Rolling Hash in 10 Seconds',
        paragraphs: [
          'Treat a 3-letter window `"235"` as `2×10² + 3×10 + 5`. To slide right by 1 character to `"357"`, subtract `2×10²`, multiply by 10, and add `7`. That updates the hash in O(1)! Only verify characters when hashes match.',
        ],
        callout: {
          kind: 'formula',
          title: 'Rolling Hash & KMP String Periodicity Trick',
          body: 'Rabin-Karp Slide = ((h − c_out · B^(m−1)) · B + c_in) mod P   |   Repeating pattern check: m % (m − lps[m − 1]) === 0!',
        },
      },
      {
        id: 'aho-corasick-multi-pattern',
        title: 'From One Pattern (KMP) to 10,000 Patterns (Aho–Corasick)',
        paragraphs: [
          'KMP builds failure links along one pattern string. **Aho–Corasick** marries a **Trie** of thousands of banned words/virus signatures with KMP failure links across nodes—scanning an entire gigabyte document in ONE O(n + totalMatches) linear pass!',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'KMP LPS Construction & Search',
        language: 'Pseudocode',
        caption: 'Both buildLPS and kmpSearch run in O(n + m) without ever decrementing i.',
        code: `lps = buildLPS(pat)\ni = 0, j = 0\nwhile i < len(text):\n  if text[i] == pat[j]:\n    i++, j++\n    if j == len(pat):\n      found(i - j)\n      j = lps[j - 1]\n  else if j > 0:\n    j = lps[j - 1]\n  else:\n    i++`,
      },
      {
        title: 'KMP LPS Construction & Search',
        language: 'Python',
        caption: 'Linear O(n + m) worst-case substring search returning all match indices.',
        code: `def build_lps(pat: str) -> list[int]:\n    lps, length, i = [0] * len(pat), 0, 1\n    while i < len(pat):\n        if pat[i] == pat[length]:\n            length += 1; lps[i] = length; i += 1\n        elif length != 0:\n            length = lps[length - 1]\n        else:\n            i += 1\n    return lps\n\ndef kmp_search(text: str, pat: str) -> list[int]:\n    if not pat: return []\n    lps, matches, i, j = build_lps(pat), [], 0, 0\n    while i < len(text):\n        if text[i] == pat[j]:\n            i += 1; j += 1\n            if j == len(pat):\n                matches.append(i - j)\n                j = lps[j - 1]\n        elif j > 0:\n            j = lps[j - 1]\n        else:\n            i += 1\n    return matches`,
      },
      {
        title: 'KMP LPS Construction & Search',
        language: 'TypeScript',
        caption: 'Complete O(n + m) KMP search returning all start positions.',
        code: `export function buildLps(pat: string): number[] {\n  const lps = new Array<number>(pat.length).fill(0);\n  for (let i = 1, len = 0; i < pat.length; ) {\n    if (pat[i] === pat[len]) lps[i++] = ++len;\n    else if (len > 0) len = lps[len - 1];\n    else i++;\n  }\n  return lps;\n}\n\nexport function kmpSearch(text: string, pat: string): number[] {\n  if (pat.length === 0) return [];\n  const lps = buildLps(pat), matches: number[] = [];\n  for (let i = 0, j = 0; i < text.length; ) {\n    if (text[i] === pat[j]) {\n      i++; j++;\n      if (j === pat.length) { matches.push(i - j); j = lps[j - 1]; }\n    } else if (j > 0) j = lps[j - 1];\n    else i++;\n  }\n  return matches;\n}`,
      },
    ],
    tradeOffs: [
      {
        approach: 'KMP',
        pros: 'Strict O(n + m) worst-case guarantee; zero hash collisions.',
        cons: 'Searches one pattern at a time.',
        bestFor: 'Single-pattern guaranteed linear matching.',
      },
      {
        approach: 'Rabin-Karp (Rolling Hash)',
        pros: 'Simultaneously searches 1,000+ patterns using a hash set.',
        cons: 'Theoretical O(n·m) worst case if hashes collide repeatedly.',
        bestFor: 'Plagiarism detection, 2D pattern matching, rsync.',
      },
    ],
    productionCases: [
      {
        company: 'rsync / Dropbox',
        system: 'Rolling Checksum Delta Sync',
        detail: 'Uses a Rabin-Karp-style rolling hash to detect unchanged file chunks even after bytes are inserted at the start.',
      },
      {
        company: 'Bioinformatics (BLAST / DNA)',
        system: 'Repetitive Sequence Scanners',
        detail: 'KMP/Aho-Corasick scans multi-gigabyte repetitive nucleotide strings without quadratic blowup.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'What is the LPS array for the pattern `"ABABAC"`?',
        options: ['[0,0,1,2,3,0]', '[0,1,2,3,4,5]', '[0,0,0,0,0,0]', '[1,2,3,4,5,6]'],
        correctIndex: 0,
        explanation: 'At index 4 ("ABABA"), the longest prefix=suffix is "ABA" (length 3); at C, it drops to 0.',
      },
      {
        id: 'q2',
        prompt: 'Why is Rabin-Karp great for plagiarism detectors checking 5,000 essays?',
        options: [
          'It sorts strings first',
          'Rolling hash computes window hashes in O(1) and looks them all up in one HashSet',
          'It uses 0 bytes of RAM',
          'It skips vowels',
        ],
        correctIndex: 1,
        explanation: 'You hash all target snippets into a Set and slide across the document once.',
      },
      {
        id: 'q3',
        prompt: 'What does KMP guarantee about text pointer `i`?',
        options: ['It jumps randomly', 'It NEVER decrements', 'It resets on mismatch', 'It moves 2 steps at a time'],
        correctIndex: 1,
        explanation: 'Only pattern pointer `j` falls back via `lps[j - 1]`; `i` only advances.',
      },
    ],
  },
];
