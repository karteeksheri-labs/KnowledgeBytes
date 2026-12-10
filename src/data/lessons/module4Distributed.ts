import type { ConceptLesson } from '@/types/course';

export const module4Lessons: ConceptLesson[] = [
  {
    id: 'sd-24',
    slug: 'logical-clocks-snowflake-distributed-locks',
    moduleId: 'distributed',
    order: 17,
    title: 'Logical Clocks, Snowflake IDs & Distributed Locks',
    subtitle: 'Ordering events without synchronized wall clocks, minting 64-bit unique IDs, and preventing GC-pause zombie writes.',
    difficulty: 'Intermediate',
    estimatedMinutes: 12,
    simulatorId: 'clocks-locks',
    tags: ['Snowflake ID', 'Lamport Clock', 'Vector Clock', 'Fencing Token', 'Distributed Lock'],
    beginnerSummary:
      'Computer clocks drift out of sync across servers, so distributed systems rely on time-sortable 64-bit Snowflake IDs, causal counters, and monotonic fencing tokens instead of trusting wall time.',
    mentalModel:
      'Never trust wall-clock timestamps for ordering or lock safety across servers; use causal Vector Clocks, Snowflake 64-bit IDs, and monotonically increasing Fencing Tokens checked by storage.',
    everydayAnalogy: {
      title: 'Hotel Room Keycard Re-Keying vs. Wristwatch',
      story:
        'Suppose Guest A checks out late (freezes in a GC pause) while Guest B checks into the same room. If the door lock only checks whether Guest A’s old keycard looks valid, Guest A walks back in and steals Guest B’s luggage! A Fencing Token is like the front desk bumping the room lock to version #34 so old keycard #33 physically stops turning the lock.',
      mapping: [
        { realWorld: 'Guest A taking a long nap past checkout', concept: 'JVM Stop-The-World GC Pause' },
        { realWorld: 'Front desk incrementing door code #33 → #34', concept: 'Monotonic Fencing Token' },
        { realWorld: 'Door lock rejecting any key < #34', concept: 'Storage-Side Token Validation' },
        { realWorld: 'Stamped ticket [Date | Booth | Counter]', concept: '64-Bit Snowflake ID' },
      ],
    },
    predictPrompt: {
      question:
        'Client A acquires a 10-second Redis distributed lock, freezes for 15 seconds in a Garbage Collection pause, then wakes up thinking it still holds the lock and writes to S3/DB. How do you stop Client A from corrupting Client B’s newer write?',
      options: [
        'Use a faster NTP clock sync',
        'Attach a monotonically increasing Fencing Token to every lock acquisition and make the storage layer reject tokens older than maxSeen',
        'Increase the Redis TTL to 11 seconds',
      ],
      correctIndex: 1,
      reveal: 'Only the storage engine checking a monotonic fencing token stops a woken-up zombie client after its lease expired!',
    },
    architectureProfile: {
      readLatency: '0.01 µs (local Snowflake mint)',
      writeLatency: '1–5 ms (ZooKeeper/etcd fenced lock)',
      throughputCeiling: '4,096 IDs/ms per worker (4M/sec)',
      stateFootprint: '64-bit integer IDs (B-Tree friendly)',
      blastRadius: 'Unlocked or unfenced zombie writes cause silent data corruption; NTP clock backwards jumps stall naive IDs.',
      scaleBenchmark: '64-bit Snowflake: 69 yrs × 1,024 nodes × 4K/ms',
    },
    glossary: {
      'Snowflake ID': '64-bit K-ordered ID packing 41b timestamp + 10b worker ID + 12b per-ms sequence.',
      'NTP Clock Skew': 'Physical quartz clock drift between machines; NTP leaps backward can invert timestamps.',
      'Vector Clock': 'Array of per-node logical counters that distinguishes causal ancestry (`A → B`) from concurrent conflicts (`A || B`).',
      'Fencing Token': 'Monotonic integer issued by a lock service and validated by storage to reject stale zombie writes.',
    },
    feynmanPrompt:
      'Explain why a Redis TTL lock alone cannot guarantee mutual exclusion during process pauses, and how Fencing Tokens fix it.',
    keyTakeaways: [
      'UUIDv4 is 128-bit and random (fragmenting B-Tree index pages); Snowflake IDs are 64-bit and roughly time-sorted.',
      'Physical clocks drift (NTP skew); Lamport and Vector Clocks track causal happens-before relationships instead.',
      'Distributed locks require monotonic Fencing Tokens enforced by the destination storage engine—not just client-side TTLs.',
    ],
    experiments: [
      {
        id: 'exp-clock-1',
        title: 'Inspect 64-Bit Snowflake Bit Packing',
        instruction: 'Click "Mint Next ID (Seq +1)" to increment the 12-bit per-millisecond sequence.',
        observation: 'All 3 fields (timestamp | worker | sequence) pack into a sortable 64-bit integer without any central DB coordination.',
      },
      {
        id: 'exp-clock-2',
        title: 'Trigger a GC-Pause Split-Brain Write',
        instruction: 'Keep "Naive Lease Lock (Unsafe)" selected and click "Wake Zombie Client A & Write (#33)".',
        observation: 'Storage accepts Client A’s stale write after Client B already committed—causing silent data corruption!',
      },
      {
        id: 'exp-clock-3',
        title: 'Block the Zombie With Fencing Tokens',
        instruction: 'Switch preset to "Monotonic Fencing Tokens" and click "Wake Zombie Client A & Write (#33)".',
        observation: 'Storage checks 33 < maxSeen(34) and safely rejects the zombie write!',
      },
    ],
    sections: [
      {
        id: 'snowflake-and-clocks',
        title: 'Snowflake IDs & Why Wall Clocks Lie',
        paragraphs: [
          'Random UUIDv4 (128-bit) destroys B-Tree cache locality because new inserts jump randomly across disk pages. Twitter Snowflake packs 1 sign bit + 41 timestamp bits (~69 years) + 10 worker ID bits (1,024 nodes) + 12 sequence bits (4,096 IDs/ms/node) into a compact 64-bit integer.',
          'For event ordering across nodes, NTP clock skew makes "last-write-wins by timestamp" dangerous—two servers can disagree by tens of milliseconds. Vector Clocks track `[nodeA: count, nodeB: count]` to detect true concurrent edits.',
        ],
      },
      {
        id: 'fencing-tokens',
        title: 'Distributed Locks & Fencing Tokens (Martin Kleppmann’s Rule)',
        paragraphs: [
          'Even if a client holds a Redis Redlock or etcd lease with a 10s TTL, a 15-second JVM Stop-The-World GC pause or kernel stall can freeze the client right after checking `lock_valid()`, expire its lease, let Client B acquire the lock, and then let Client A resume and overwrite Client B’s file.',
          'To make locks safe for correctness (not just efficiency), the lock service (ZooKeeper/etcd) issues a monotonically increasing Fencing Token (`33`, `34`, `35`), and the storage layer rejects any write whose token is lower than the highest token already applied.',
        ],
        callout: {
          kind: 'warning',
          title: 'Efficiency Locks vs. Correctness Locks',
          body: 'Use simple Redis SET NX PX leases when avoiding duplicate work (e.g., cron jobs). Require Fencing Tokens + consensus (etcd/ZooKeeper) whenever safety/correctness is on the line.',
        },
      },
    ],
    codeBlueprints: [
      {
        title: '64-Bit Snowflake ID Generator',
        language: 'TypeScript',
        caption: 'Generates 4,096 unique K-ordered IDs per millisecond per worker with zero DB coordination.',
        code: `export class SnowflakeGenerator {
  private lastMs = 0n;
  private seq = 0n;
  constructor(private readonly workerId: bigint) {}

  nextId(nowMs = BigInt(Date.now())): bigint {
    if (nowMs === this.lastMs) {
      this.seq = (this.seq + 1n) & 0xfffn;
      if (this.seq === 0n) {
        while (nowMs <= this.lastMs) nowMs = BigInt(Date.now());
      }
    } else {
      this.seq = 0n;
    }
    this.lastMs = nowMs;
    return ((nowMs - 1700000000000n) << 22n) | ((this.workerId & 0x3ffn) << 12n) | this.seq;
  }
}`,
      },
      {
        title: 'Storage-Side Fencing Token Guard (SQL)',
        language: 'sql',
        caption: 'Storage rejects any zombie write carrying an older fencing token.',
        code: `UPDATE documents
SET payload = :new_payload, last_token = :fencing_token
WHERE doc_id = :id
  AND last_token < :fencing_token; -- 0 rows affected if zombie client wakes up late!`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Snowflake 64-bit IDs',
        pros: 'Time-sortable (great for B-Tree indexes), decentralized 4M IDs/sec/node, compact 8 bytes.',
        cons: 'Must guard against NTP clock backward jumps; leaks rough creation time.',
        bestFor: 'Messages, tweets, orders, distributed primary keys.',
      },
      {
        approach: 'UUIDv7 (Time-Ordered 128-bit)',
        pros: 'Standardized RFC 9562, zero worker-ID registry needed, sequential B-Tree inserts.',
        cons: '16 bytes (2× wider than 64-bit Snowflake in secondary indexes).',
        bestFor: 'Modern Postgres/microservice apps avoiding worker ID setup.',
      },
    ],
    productionCases: [
      {
        company: 'Discord / X',
        system: 'Snowflake IDs',
        detail: 'Uses 64-bit Snowflake IDs for every message and tweet so timelines paginate cleanly by ID without relying on cross-node clocks.',
      },
      {
        company: 'Google Chubby / etcd',
        system: 'Sequencer / Revision Fencing',
        detail: 'Attaches monotonic revision/sequencer tokens to distributed locks so downstream storage rejects stale lease holders.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'Why is UUIDv4 often harmful to write throughput on large PostgreSQL B-Tree indexes?',
        options: [
          'UUIDv4 strings cannot be hashed',
          'Random bits scatter new inserts across random B-Tree pages, causing constant cache misses and page splits',
          'Postgres rejects 128-bit values',
          'UUIDv4 only works in Redis',
        ],
        correctIndex: 1,
        explanation: 'Time-ordered IDs (Snowflake or UUIDv7) append cleanly to the rightmost hot B-Tree leaf pages.',
      },
      {
        id: 'q2',
        prompt: 'How can a client with a valid distributed lock still corrupt shared data?',
        options: [
          'A long GC pause or network stall delays its write until after its lock lease expired and another client acquired the lock',
          'By using HTTP/2',
          'By setting TTL too short on DNS',
          'Because JSON is single-threaded',
        ],
        correctIndex: 0,
        explanation: 'Process pauses break client-side TTL assumptions unless storage enforces monotonic fencing tokens.',
      },
      {
        id: 'q3',
        prompt: 'How many unique IDs per millisecond can a single worker generate in standard 12-bit-sequence Snowflake?',
        options: ['1,024', '4,096', '65,536', '100'],
        correctIndex: 1,
        explanation: '2^12 = 4,096 sequence numbers per millisecond per worker.',
      },
    ],
  },
  {
    id: 'sd-12',
    slug: 'cap-theorem-pacelc',
    moduleId: 'distributed',
    order: 18,
    title: 'CAP Theorem & PACELC Trade-offs',
    subtitle: 'What distributed databases actually surrender when network links snap—and when networks are healthy.',
    difficulty: 'Intermediate',
    estimatedMinutes: 10,
    simulatorId: 'cap-pacelc',
    tags: ['CAP Theorem', 'PACELC', 'Partition Tolerance', 'Consistency', 'Availability'],
    beginnerSummary:
      'Because network cables eventually break, distributed databases choose during an outage between saying "error" to stay accurate (CP) or staying online with slightly stale data (AP)—and when healthy, trade speed for sync.',
    mentalModel:
      'Network partitions (P) are a physical fact, not a checkbox you turn off. CAP asks what happens during a split (CP vs. AP); PACELC asks what you trade when healthy (Latency vs. Consistency).',
    everydayAnalogy: {
      title: 'Two Bank Branches When Phone Lines Snap',
      story:
        'Suppose your checking account has $100 across NYC and London branches when an undersea phone cable snaps. A CP bank freezes withdrawals in London until the line heals so you cannot spend the same $100 twice. An AP coffee shop lets both cities accept your loyalty card and reconciles your points later.',
      mapping: [
        { realWorld: 'Cut undersea phone cable', concept: 'Network Partition (P)' },
        { realWorld: 'Refusing withdrawal until line heals', concept: 'CP (Consistency over Availability)' },
        { realWorld: 'Allowing both branches to stay open', concept: 'AP (Availability over Consistency)' },
        { realWorld: 'Calling NYC on every normal swipe', concept: 'PACELC Else: Latency vs Consistency' },
      ],
    },
    predictPrompt: {
      question:
        'When there is NO network partition (99.99% of the year), why do systems like Google Spanner still run slower writes than single-region DynamoDB?',
      options: [
        'Spanner runs on slower CPUs',
        'PACELC’s "Else" branch: synchronous multi-zone consensus trades higher write Latency (EC) for strict Consistency',
        'DynamoDB skips writing to disk',
      ],
      correctIndex: 1,
      reveal: 'Even when networks are healthy, coordinating consensus across datacenters pays speed-of-light RTT (EC vs. EL)!',
    },
    architectureProfile: {
      readLatency: '1 ms (PA/EL) · 5–40 ms (PC/EC)',
      writeLatency: '1 ms (local) · 10–80 ms (WAN Paxos)',
      throughputCeiling: 'Higher on PA/EL (no global lock)',
      stateFootprint: 'Multi-region replicated state',
      blastRadius: 'CP halts minority region writes on WAN cut; AP risks split-brain conflicts requiring merge.',
      scaleBenchmark: 'Spanner TrueTime bound: <7 ms uncertainty',
    },
    glossary: {
      'Linearizability': 'Strong consistency guarantee where every read returns the most recent completed write globally.',
      'Network Partition': 'Packet loss or link cut splitting a cluster into isolated subsets that cannot reach each other.',
      'PACELC': 'If Partition → Availability vs Consistency; Else → Latency vs Consistency.',
      'CRDT': 'Conflict-free Replicated Data Type that merges concurrent AP updates deterministically without coordination.',
    },
    feynmanPrompt:
      'Why is "CA" impossible in a distributed database, and what does the "ELC" half of PACELC explain?',
    keyTakeaways: [
      'A single-node DB is CA, not distributed; any multi-node system over a network MUST handle P (partitions).',
      'During a Partition: CP systems reject writes/reads on the isolated side to preserve linearizability; AP systems stay online but risk stale or divergent writes.',
      'PACELC extends CAP: Else (when network is healthy), trade Latency (EL) vs. Consistency (EC).',
    ],
    experiments: [
      {
        id: 'exp-cap-1',
        title: 'Observe Normal Healthy Sync (PACELC Else-Branch)',
        instruction: 'Keep the DC-A ↔ DC-B network link CONNECTED and toggle between Sync (EC) and Async (EL) modes.',
        observation: 'Even with zero failures, Strong Consistency (EC) pays cross-region RTT latency on every write.',
      },
      {
        id: 'exp-cap-2',
        title: 'Cut the Network Link in CP Mode',
        instruction: 'Switch to CP mode, click "Cut Network Link", then write to DC-A and read from DC-B.',
        observation: 'DC-B refuses requests with 503 Unavailable rather than serving stale or split-brain data.',
      },
      {
        id: 'exp-cap-3',
        title: 'Cut the Network Link in AP Mode',
        instruction: 'Switch to AP mode while partitioned, write different values to DC-A and DC-B, then heal the link.',
        observation: 'Both datacenters stay 100% available, creating divergent state that must be reconciled on heal.',
      },
    ],
    sections: [
      {
        id: 'cap-misconception',
        title: 'The Classic "Pick 2 of 3" CAP Myth',
        paragraphs: [
          'Eric Brewer’s CAP Theorem is often misquoted as "pick any two of Consistency, Availability, Partition Tolerance." In reality, packets get dropped, switches reboot, and fibers get cut by backhoes. You cannot opt out of Partition Tolerance (P).',
          'So the real design choice only activates when a network partition occurs: either stay Consistent by refusing requests on the partitioned minority (CP: ZooKeeper, etcd, HBase, Spanner) or stay Available by serving potentially stale/divergent data (AP: DynamoDB default, Cassandra AP, DNS).',
        ],
      },
      {
        id: 'pacelc-extension',
        title: 'Why PACELC Completes the Picture',
        paragraphs: [
          'Network partitions are rare, yet your system makes trade-offs 99.99% of the time when the network is healthy! Daniel Abadi’s PACELC states: if there is a Partition (P), trade Availability (A) vs. Consistency (C); Else (E), trade Latency (L) vs. Consistency (C).',
          'For example, DynamoDB/Cassandra are PA/EL (fast local writes, eventual consistency), whereas Spanner/CockroachDB are PC/EC (always pay synchronous consensus latency for strict serializability).',
        ],
        callout: {
          kind: 'insight',
          title: 'Use Business Impact, Not Dogma',
          body: 'Bank ledgers & seat bookings demand CP/PC (refuse rather than double-spend); social likes & shopping carts thrive as AP/EL.',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'AP Conflict Resolution With G-Counter CRDT',
        language: 'TypeScript',
        caption: 'Merges divergent AP partition increments deterministically on link heal using per-region max.',
        code: `export type GCounter = Record<string, number>;

export function mergeGCounters(a: GCounter, b: GCounter): GCounter {
  const merged: GCounter = { ...a };
  for (const [node, count] of Object.entries(b)) {
    merged[node] = Math.max(merged[node] ?? 0, count);
  }
  return merged;
}
export const totalCount = (c: GCounter) => Object.values(c).reduce((s, n) => s + n, 0);`,
      },
      {
        title: 'Tunable Consistency Read (CP vs AP)',
        language: 'sql',
        caption: 'CockroachDB follower reads trade freshness for low latency (EL) on non-critical queries.',
        code: `-- Default PC/EC: strict serializable read
SELECT balance FROM accounts WHERE id = 42;

-- Tunable EL: fast local follower read bounded to <= 5s staleness
SELECT balance FROM accounts AS OF SYSTEM TIME follower_read_timestamp() WHERE id = 42;`,
      },
    ],
    tradeOffs: [
      {
        approach: 'CP / PC-EC (Spanner, etcd, Raft KV)',
        pros: 'Linearizable reads/writes, zero split-brain conflicts.',
        cons: 'Minority partition goes read/write offline; healthy writes pay consensus RTT.',
        bestFor: 'Financial balances, distributed locks, service discovery.',
      },
      {
        approach: 'AP / PA-EL (Cassandra, Dynamo)',
        pros: 'Always writable/readable even across broken WAN links; sub-ms local writes.',
        cons: 'Stale reads and write conflicts requiring CRDTs or Last-Write-Wins.',
        bestFor: 'User activity feeds, IoT telemetry, DNS, carts.',
      },
    ],
    productionCases: [
      {
        company: 'Google Cloud Spanner',
        system: 'TrueTime + Paxos (PC/EC)',
        detail: 'Uses GPS + atomic clocks to bound clock uncertainty to <7ms, delivering external consistency globally at the cost of Paxos commit latency.',
      },
      {
        company: 'Amazon Shopping Cart',
        system: 'Dynamo (PA/EL)',
        detail: 'Never rejects "Add to Cart" during partial outages; merges divergent carts on heal so customers can always check out.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'Why can’t a multi-datacenter database practically choose "CA" under CAP?',
        options: [
          'Because CA requires UDP',
          'Because physical networks inevitably partition; when a link breaks you must choose C or A',
          'Because JSON does not support CA',
          'Because Availability prohibits caching',
        ],
        correctIndex: 1,
        explanation: 'Partitions cannot be prevented over real networks, so every distributed system must behave as either CP or AP when links break.',
      },
      {
        id: 'q2',
        prompt: 'What does the "ELC" in PACELC describe?',
        options: [
          'Encryption, Logging, Compression',
          'Else (when no partition exists), the trade-off between Latency and Consistency',
          'Eventual Load Balancing Control',
          'Elastic Leader Consensus',
        ],
        correctIndex: 1,
        explanation: 'PACELC captures the everyday healthy-network cost: replicating synchronously for consistency adds latency.',
      },
      {
        id: 'q3',
        prompt: 'Which system behavior matches a CP datastore during a datacenter link cut?',
        options: [
          'Both sides accept conflicting writes and merge later',
          'The minority side stops accepting writes/reads so state never diverges',
          'DNS deletes all records',
          'The database drops all indexes',
        ],
        correctIndex: 1,
        explanation: 'CP preserves consistency by sacrificing availability on the minority side of the partition.',
      },
    ],
  },
  {
    id: 'sd-13',
    slug: 'raft-consensus-leader-election',
    moduleId: 'distributed',
    order: 19,
    title: 'Consensus & Leader Election (Raft)',
    subtitle: 'How a cluster of unreliable machines agrees on a single source of truth without split-brain.',
    difficulty: 'Advanced',
    estimatedMinutes: 13,
    simulatorId: 'raft-consensus',
    tags: ['Raft', 'Consensus', 'Leader Election', 'Quorum', 'Split Brain', 'Terms'],
    beginnerSummary:
      'Raft elects one Leader per Term using majority votes (e.g., 3 out of 5 servers) so only one side of a network split can ever commit writes.',
    mentalModel:
      'Raft breaks consensus into Terms and Majority Quorums: only one Leader can hold a majority of votes per Term, and writes only commit once a majority appends them.',
    everydayAnalogy: {
      title: 'Five-Person Board Meeting With Staggered Alarm Clocks',
      story:
        'Five board members need a chairperson, and at least 3 votes are required to pass any rule. If two members get locked in a side hallway, they only have 2 votes and cannot elect a fake chair or pass rules—while the 3 members in the main hall safely elect a new chair and keep working.',
      mapping: [
        { realWorld: '3 out of 5 votes needed to pass rules', concept: 'Majority Quorum (⌊N/2⌋ + 1)' },
        { realWorld: 'Staggered alarm clocks avoiding ties', concept: 'Randomized Election Timeout' },
        { realWorld: 'Meeting session #7, #8, #9', concept: 'Monotonic Raft Terms' },
        { realWorld: '2 locked-out members unable to vote', concept: 'Minority Partition Safety' },
      ],
    },
    predictPrompt: {
      question:
        'Does a 4-node Raft cluster tolerate MORE simultaneous node failures than a 3-node Raft cluster?',
      options: [
        'Yes, 4 nodes survive 2 failures',
        'No! Both 3-node and 4-node clusters survive at most 1 failure (4 nodes need quorum 3, leaving only 1 failure margin!)',
        'Yes, 4 nodes survive 3 failures',
      ],
      correctIndex: 1,
      reveal: 'Quorum for 4 is ⌊4/2⌋ + 1 = 3, so 4 nodes only tolerate 1 crash—costing 33% more hardware for zero extra fault tolerance!',
    },
    architectureProfile: {
      readLatency: '0.5 ms (Leader lease) · 2 ms (ReadIndex)',
      writeLatency: '1–5 ms (1 majority AppendEntries RTT)',
      throughputCeiling: '10K–50K writes/sec/group (Multi-Raft scales)',
      stateFootprint: 'Replicated WAL + Periodic Snapshots',
      blastRadius: 'Odd cluster of 2F+1 survives F crashes; losing F+1 nodes halts all writes safely (CP).',
      scaleBenchmark: '5-node etcd tolerates 2 AZ/node failures',
    },
    glossary: {
      'Term': 'Monotonically increasing logical election epoch in Raft; prevents stale old leaders from committing.',
      'Majority Quorum': '⌊N/2⌋ + 1 nodes; guarantees any two majorities share at least one overlapping node.',
      'Split Vote': 'Tie when two Candidates wake up simultaneously and split votes; broken by randomized timeouts.',
      'Multi-Raft': 'Running thousands of independent Raft consensus groups per table range for horizontal write scaling.',
    },
    feynmanPrompt:
      'Explain how Raft Terms, Majority Quorums, and Log Freshness checks work together to prevent split-brain.',
    keyTakeaways: [
      'A 5-node Raft cluster tolerates up to 2 node failures (needs majority quorum ⌊N/2⌋ + 1 = 3).',
      'Randomized election timeouts (e.g., 150–300ms) prevent infinite split-vote ties.',
      'Even if a network splits 2 vs. 3, the minority side cannot reach 3 votes or commit entries—preventing split-brain.',
    ],
    experiments: [
      {
        id: 'exp-raft-1',
        title: 'Kill the Leader & Watch Re-Election',
        instruction: 'Click "Kill Leader" on the active leader node, then click "Run Election".',
        observation: 'A healthy follower increments the Term, gathers 3+ majority votes, and becomes the new Leader.',
      },
      {
        id: 'exp-raft-2',
        title: 'Test Minority Partition Safety',
        instruction: 'Click "Partition (2 vs 3)" to isolate 2 nodes in Group B, then try running an election or write from Group B.',
        observation: 'Group B only has 2/5 nodes (< quorum 3), so election & commits are safely blocked—zero split-brain!',
      },
      {
        id: 'exp-raft-3',
        title: 'Commit Entries on the Majority Side',
        instruction: 'While partitioned, elect a Leader in Group A (3 nodes) and click "Append Log Entry".',
        observation: 'Group A (3/5 >= quorum) commits new log indices cleanly; healing the partition syncs Group B.',
      },
    ],
    sections: [
      {
        id: 'terms-and-elections',
        title: 'Terms, Heartbeats & Randomized Timeouts',
        paragraphs: [
          'Every Raft node is in one of three states: Leader, Follower, or Candidate. Time is divided into monotonically increasing logical integers called Terms. The Leader sends periodic heartbeats (`AppendEntries`) to keep Followers from starting elections.',
          'If a Follower hears nothing before its randomized election timeout expires, it increments the Term, votes for itself, becomes a Candidate, and sends `RequestVote` RPCs. Randomization ensures one candidate almost always wakes up slightly earlier and wins cleanly.',
        ],
      },
      {
        id: 'log-replication-safety',
        title: 'Log Replication & Quorum Intersection',
        paragraphs: [
          'Clients send writes to the Leader. The Leader appends the command to its local log, broadcasts `AppendEntries`, and marks the entry Committed only after a majority (`⌊N/2⌋ + 1`) confirm persistence.',
          'Because any two majorities of N nodes overlap by at least 1 node, a future Candidate can only win election if its log is at least as up-to-date as that overlapping node—guaranteeing committed entries are never lost.',
        ],
        callout: {
          kind: 'formula',
          title: 'Cluster Fault Tolerance Formula',
          body: 'To survive F failures, you need N = 2F + 1 nodes. (3 nodes → survive 1; 5 nodes → survive 2)',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Raft RequestVote & Log Freshness Guard',
        language: 'Go',
        caption: 'A voter only grants its vote if the candidate’s term is current AND its log is at least as up-to-date as the voter’s own log.',
        code: `type RequestVoteArgs struct {
    Term         uint64
    CandidateID  string
    LastLogIndex uint64
    LastLogTerm  uint64
}

func isLogAtLeastAsUpToDate(cLastTerm, cLastIdx, myLastTerm, myLastIdx uint64) bool {
    if cLastTerm != myLastTerm {
        return cLastTerm > myLastTerm
    }
    return cLastIdx >= myLastIdx
}`,
      },
      {
        title: 'Distributed Leader Lease With etcd',
        language: 'TypeScript',
        caption: 'Use an etcd Raft-backed lease so only the single elected leader executes cluster scheduling.',
        code: `async function runAsElectedLeader(etcd: EtcdClient, nodeId: string) {
  const election = etcd.election("scheduler-leader");
  await election.campaign(nodeId); // blocks until Raft quorum elects this node
  try {
    await runSchedulerLoop();
  } finally {
    await election.resign();
  }
}`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Odd-Sized Raft Cluster (3 or 5 nodes)',
        pros: 'Tolerates 1 or 2 crashes cleanly with minimal vote ties.',
        cons: 'Every write pays 1 network RTT to majority followers.',
        bestFor: 'Metadata stores (etcd, Consul), config coordination, control planes.',
      },
      {
        approach: 'Multi-Raft (Sharded Consensus Groups)',
        pros: 'Scales throughput horizontally by running thousands of small Raft groups.',
        cons: 'High engineering complexity for cross-group transactions.',
        bestFor: 'Distributed SQL databases (CockroachDB, TiKV, YugabyteDB).',
      },
    ],
    productionCases: [
      {
        company: 'Kubernetes / etcd',
        system: 'Cluster Brain via Raft',
        detail: 'Stores every Pod, Service, and Leader-Election lease in a 3- or 5-node etcd Raft cluster.',
      },
      {
        company: 'CockroachDB',
        system: 'Multi-Raft Ranges',
        detail: 'Splits tables into 64MB Ranges, each replicated via its own Raft consensus group across availability zones.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'Why is a 5-node Raft cluster strongly preferred over a 4-node cluster?',
        options: [
          '5 nodes tolerate 2 failures (quorum 3), while 4 nodes also tolerate only 1 failure (quorum 3)!',
          '4 nodes cannot run TCP',
          '5 nodes double read latency',
          '4 nodes always elect 2 leaders',
        ],
        correctIndex: 0,
        explanation: 'Quorum for 4 is ⌊4/2⌋+1 = 3 (only 1 failure tolerance); quorum for 5 is 3 (2 failures tolerance). Adding a 4th node reduces fault tolerance relative to cost!',
      },
      {
        id: 'q2',
        prompt: 'How does Raft prevent Candidates from repeatedly tying in split votes?',
        options: [
          'By alphabetical hostname priority',
          'By giving each node a randomized election timeout',
          'By asking DNS who the leader is',
          'By shutting down even-numbered nodes',
        ],
        correctIndex: 1,
        explanation: 'Randomized election timeouts desynchronize nodes so one Candidate usually requests votes first and wins a majority.',
      },
      {
        id: 'q3',
        prompt: 'If a 5-node cluster splits into Partition A (2 nodes, containing old Leader) and Partition B (3 nodes), what happens?',
        options: [
          'Both sides elect leaders and diverge',
          'Old Leader in A cannot commit writes; Partition B elects a new Leader in a higher Term and commits writes',
          'The entire cluster shuts down permanently',
          'Partition A wins because it held the previous leader',
        ],
        correctIndex: 1,
        explanation: 'Partition B holds quorum (3/5) and elects a new Leader; Partition A lacks quorum (2/5) and cannot commit.',
      },
    ],
  },
  {
    id: 'sd-14',
    slug: 'message-queues-event-streaming',
    moduleId: 'distributed',
    order: 20,
    title: 'Message Queues, Event Streaming & Delivery Guarantees',
    subtitle: 'Decoupling producers from slow consumers, scaling partitioned logs, and mastering idempotent processing.',
    difficulty: 'Intermediate',
    estimatedMinutes: 11,
    simulatorId: 'message-queue',
    tags: ['Kafka', 'RabbitMQ', 'Consumer Groups', 'At-Least-Once', 'Idempotency', 'DLQ'],
    beginnerSummary:
      'Queues act as shock absorbers between fast producers and slower background workers; Kafka-style logs keep events around so multiple teams can replay them independently.',
    mentalModel:
      'Queues decouple "when a request arrives" from "when work finishes." In partitioned logs like Kafka, ordering is per-partition, and max consumer parallelism equals partition count.',
    everydayAnalogy: {
      title: 'Order Receipt Spike vs. Multi-Lane Airport Baggage Belt',
      story:
        'A traditional work queue (SQS) is a kitchen ticket spike—once a cook finishes a burger, the ticket goes in the trash. Kafka is a multi-lane baggage conveyor with timestamps: Billing, Analytics, and Fraud scanners all read the same bags at their own pace without erasing history.',
      mapping: [
        { realWorld: 'Paper ticket thrown away after cooking', concept: 'Point-to-Point Work Queue (SQS)' },
        { realWorld: '3 parallel numbered conveyor lanes', concept: 'Kafka Topic Partitions' },
        { realWorld: 'Each baggage handler watching 1 lane', concept: 'Consumer Group Assignment' },
        { realWorld: 'Damaged suitcase pulled onto side rack', concept: 'Dead Letter Queue (DLQ)' },
      ],
    },
    predictPrompt: {
      question:
        'A Kafka topic has 4 partitions and you autoscale your Consumer Group from 4 workers up to 8 workers during a traffic spike. How many workers actively consume events?',
      options: [
        'All 8 workers share the 4 partitions dynamically',
        'Only 4 workers consume (1 partition each); the extra 4 sit completely idle!',
        'Kafka automatically splits the topic into 8 partitions',
      ],
      correctIndex: 1,
      reveal: 'To guarantee strict per-partition ordering, at most one consumer per group can read a partition at once—extra workers sit idle!',
    },
    architectureProfile: {
      readLatency: '2–15 ms (Consumer Poll)',
      writeLatency: '1–5 ms (acks=all append)',
      throughputCeiling: '1M+ events/sec/broker',
      stateFootprint: 'Retained segmented commit logs (days)',
      blastRadius: 'Poison-pill event stalls partition consumer lag unless routed to a DLQ.',
      scaleBenchmark: 'Parallelism capped by partition count',
    },
    glossary: {
      'Consumer Group': 'Set of cooperating worker instances sharing partitions of a topic; each partition owned by at most 1 instance.',
      'At-Least-Once Delivery': 'Broker redelivers unacknowledged messages on timeout/crash, meaning consumers may see duplicates.',
      'Idempotent Consumer': 'Consumer tracking processed `event_id`s so duplicate deliveries apply business effects once.',
      'Dead Letter Queue (DLQ)': 'Quarantine topic/queue receiving repeatedly failing "poison pill" messages so healthy events proceed.',
    },
    feynmanPrompt:
      'Explain why "Exactly-Once" delivery requires Idempotent Consumers, and why a Consumer Group cannot scale past partition count.',
    keyTakeaways: [
      'Traditional queues delete messages upon ACK; append-only logs (Kafka) retain events by offset so multiple independent groups can replay them.',
      'In a Consumer Group, each partition is read by at most 1 consumer instance—more consumers than partitions sit idle.',
      'True "Exactly-Once" across external side effects does not exist magically; combine At-Least-Once delivery with Idempotent Consumers.',
    ],
    experiments: [
      {
        id: 'exp-mq-1',
        title: 'Observe Partition Parallelism Limit',
        instruction: 'Set Topic Partitions to 3, produce 9 events, and scale Consumer Group instances to 5.',
        observation: 'Consumers 1–3 process Partitions P0–P2 in parallel, while Consumers 4 and 5 sit idle!',
      },
      {
        id: 'exp-mq-2',
        title: 'Inject a Poison Pill into the Dead Letter Queue',
        instruction: 'Click "Inject Poison Event" and watch retry attempts fail.',
        observation: 'After max retries, the failing message moves to the DLQ so healthy events behind it are not blocked forever.',
      },
      {
        id: 'exp-mq-3',
        title: 'Test Idempotency Under Duplicate Delivery',
        instruction: 'Trigger "Simulate Network ACK Drop (Duplicate)" with Idempotency Keys OFF vs. ON.',
        observation: 'Without an Idempotency Key, balance changes twice; with deduplication ON, the duplicate is safely ignored.',
      },
    ],
    sections: [
      {
        id: 'queues-vs-logs',
        title: 'Point-to-Point Queues vs. Partitioned Event Logs',
        paragraphs: [
          'In classic work queues (SQS, RabbitMQ), a broker pushes/delivers a task to one worker and deletes it once acknowledged. This shines for background jobs like sending emails or resizing thumbnails.',
          'In partitioned event logs (Apache Kafka, Redpanda, Pulsar), producers append events to ordered, immutable partitions keyed by `hash(entityId) % numPartitions`. Consumers track their own integer offset, allowing Analytics, Billing, and Search Indexers to read the exact same stream independently and replay history.',
        ],
      },
      {
        id: 'delivery-guarantees',
        title: 'At-Most-Once, At-Least-Once & Idempotent Consumers',
        paragraphs: [
          'If a worker processes an order and crashes right before sending ACK back to the broker, the broker redelivers the message (At-Least-Once). If the worker ACKs before processing and crashes, the message is lost (At-Most-Once).',
          'Because networks cannot guarantee a remote side-effect + ACK commit together without idempotency, industry standard is At-Least-Once delivery paired with Idempotent Consumers storing a unique `event_id` in a DB unique constraint.',
        ],
        callout: {
          kind: 'warning',
          title: 'Consumer Lag & Poison Pills',
          body: 'One malformed message crashing a consumer in an infinite retry loop stalls an entire partition. Always route repeated failures to a Dead Letter Queue (DLQ).',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Idempotent Consumer With SQL Deduplication',
        language: 'sql',
        caption: 'Guarantees exact-once business side-effects over At-Least-Once Kafka/SQS delivery inside one local ACID transaction.',
        code: `BEGIN;
  INSERT INTO processed_events (event_id, processed_at)
  VALUES (:event_id, NOW())
  ON CONFLICT (event_id) DO NOTHING;

  -- Only apply ledger mutation if event_id was newly inserted
  UPDATE accounts SET balance = balance + :amount
  WHERE id = :account_id AND EXISTS (
    SELECT 1 FROM processed_events WHERE event_id = :event_id AND xmax = 0
  );
COMMIT;`,
      },
      {
        title: 'Non-Blocking Retry + DLQ Consumer Wrapper',
        language: 'TypeScript',
        caption: 'Quarantine poison pills after 3 failed retries so partition consumer lag never stalls indefinitely.',
        code: `async function handleWithDlq(msg: KafkaMessage, dlqProducer: Producer) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try { return await processOrderEvent(msg); }
    catch (err) { if (attempt === 3) await dlqProducer.send("orders.dlq", msg, err); }
  }
}`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Work Queue (SQS / RabbitMQ)',
        pros: 'Per-message acking, easy flexible routing, effortless worker scaling past partition limits.',
        cons: 'Messages vanish after ack; no multi-consumer replay.',
        bestFor: 'Email jobs, video encoding tasks, webhook retries.',
      },
      {
        approach: 'Partitioned Log (Kafka / Pulsar)',
        pros: 'Massive sequential throughput, strict per-key ordering, time-travel replay.',
        cons: 'Parallelism capped by partition count; operational rebalancing overhead.',
        bestFor: 'Event-driven microservices, CDC pipelines, clickstream analytics.',
      },
    ],
    productionCases: [
      {
        company: 'LinkedIn',
        system: 'Apache Kafka Origin',
        detail: 'Created Kafka to unify trillions of daily activity events, profile updates, and feed pipelines into one durable partitioned log.',
      },
      {
        company: 'Uber',
        system: 'Non-Blocking Retry + DLQ Topics',
        detail: 'Routes failing trip-processing messages through tiered delay topics before landing in a DLQ so live rider events never stall.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'A Kafka topic has 4 partitions and a Consumer Group has 6 running worker instances. How many workers actively consume?',
        options: ['All 6 share partitions dynamically', '4 workers read 1 partition each; 2 workers sit idle', 'Only 1 leader worker consumes', 'Kafka crashes'],
        correctIndex: 1,
        explanation: 'To preserve partition ordering, at most one consumer per group can own a partition at a time.',
      },
      {
        id: 'q2',
        prompt: 'How do engineers achieve effectively "exactly-once" business effects on top of At-Least-Once queues?',
        options: [
          'Turn off ACKs',
          'Attach unique idempotency keys / event IDs and deduplicate on the consumer side',
          'Use Round Robin DNS',
          'Increase partition retention to 30 days',
        ],
        correctIndex: 1,
        explanation: 'Idempotent consumers ensure duplicate deliveries produce the same state as a single delivery.',
      },
      {
        id: 'q3',
        prompt: 'Why is a Dead Letter Queue (DLQ) critical in production pipelines?',
        options: [
          'It doubles producer throughput',
          'It isolates unprocessable "poison pill" events so healthy messages keep flowing',
          'It deletes old partitions automatically',
          'It replaces database backups',
        ],
        correctIndex: 1,
        explanation: 'Moving unprocessable messages out to a DLQ prevents infinite crash-retry loops from stalling lag.',
      },
    ],
  },
  {
    id: 'sd-15',
    slug: 'distributed-transactions-sagas',
    moduleId: 'distributed',
    order: 21,
    title: 'Distributed Transactions & Sagas',
    subtitle: 'Coordinating multi-service workflows across separate databases without holding global blocking locks.',
    difficulty: 'Advanced',
    estimatedMinutes: 11,
    simulatorId: 'saga-2pc',
    tags: ['Saga Pattern', '2PC', 'Compensating Transactions', 'Orchestration', 'Choreography', 'Transactional Outbox'],
    beginnerSummary:
      'Instead of freezing databases across multiple microservices with Two-Phase Commit locks, Sagas run each step normally and issue "undo" actions (like Refund) if a later step fails.',
    mentalModel:
      'Two-Phase Commit (2PC) locks all participants until everyone agrees (strong atomicity, fragile blocking); Sagas commit locally and run compensating undo steps if a later step fails.',
    everydayAnalogy: {
      title: 'Wedding Planner Booking Flight + Hotel + Venue',
      story:
        'You cannot freeze United Airlines, Marriott, and a Venue simultaneously while you decide whether to get married (2PC). Instead, you book the flight, book the hotel, and try booking the venue—if the venue is sold out, you run compensating cancellations on the hotel and flight in reverse!',
      mapping: [
        { realWorld: 'Freezing 3 vendors on hold at once', concept: 'Two-Phase Commit (2PC)' },
        { realWorld: 'Booking Flight → Hotel → Venue sequentially', concept: 'Saga Forward Steps (T1, T2, T3)' },
        { realWorld: 'Cancelling hotel & refunding flight on failure', concept: 'Compensating Transactions (C2, C1)' },
        { realWorld: 'Wedding planner tracking checklist', concept: 'Saga Orchestrator (Temporal)' },
      ],
    },
    predictPrompt: {
      question:
        'In a Two-Phase Commit (2PC) transaction, Payment DB and Inventory DB both vote YES in Phase 1 Prepare—then the Coordinator crashes before sending COMMIT. What happens to the locked rows?',
      options: [
        'Databases automatically unlock after 10ms',
        'Both databases stay stuck holding exclusive locks in limbo until the Coordinator recovers!',
        'The rows revert to SQLite',
      ],
      correctIndex: 1,
      reveal: '2PC is a blocking protocol! Participants that promised YES cannot abort or commit unilaterally without risking inconsistency.',
    },
    architectureProfile: {
      readLatency: 'Eventual consistency (PENDING → CONFIRMED)',
      writeLatency: '10–50 ms per async Saga step',
      throughputCeiling: 'High (no cross-service DB locks)',
      stateFootprint: 'Orchestrator state + Outbox rows',
      blastRadius: '2PC coordinator crash stalls locked rows globally; Saga requires idempotent compensations.',
      scaleBenchmark: 'Transactional Outbox prevents dual-write loss',
    },
    glossary: {
      'Two-Phase Commit (2PC)': 'Atomic commit protocol (Prepare + Commit) that holds blocking locks across participants during network RTT.',
      'Compensating Transaction': 'Semantic undo action (e.g., Refund Payment) that reverses a previously committed Saga step.',
      'Transactional Outbox': 'Inserting domain events into an `outbox` SQL table inside the same local ACID transaction as business state.',
      'Semantic Lock': 'Marking an in-flight record `PENDING` to guard against dirty reads while a Saga lacks Isolation.',
    },
    feynmanPrompt:
      'Contrast 2PC and Sagas across Isolation, Availability, and explain how the Transactional Outbox solves dual-writes.',
    keyTakeaways: [
      '2PC guarantees atomic all-or-nothing commits across shards, but locks held during Prepare stall if the coordinator crashes.',
      'Sagas trade Isolation for Availability: each service commits locally and defines a Compensating Transaction (e.g., Refund Payment).',
      'Saga Choreography uses domain events; Orchestration uses a central state machine (Temporal, Step Functions) for clear visibility.',
    ],
    experiments: [
      {
        id: 'exp-saga-1',
        title: 'Observe 2PC Blocking Lock Bottleneck',
        instruction: 'Select "Two-Phase Commit (2PC)", run an Order flow, and click "Crash Coordinator" after Phase 1 Prepare.',
        observation: 'All participant rows remain locked in limbo while waiting for Commit/Abort decisions—blocking other buyers.',
      },
      {
        id: 'exp-saga-2',
        title: 'Run a Saga Forward & Compensating Rollback',
        instruction: 'Switch to "Saga Orchestrator", set Inventory Service to FAIL, and start an Order.',
        observation: 'Order → Payment succeed locally; Inventory fails → Saga automatically triggers Refund Payment & Cancel Order backward!',
      },
      {
        id: 'exp-saga-3',
        title: 'Run a Happy-Path Saga',
        instruction: 'Restore Inventory to Healthy and run the Saga workflow.',
        observation: 'Order → Payment → Inventory → Shipping complete cleanly with zero cross-service DB locks.',
      },
    ],
    sections: [
      {
        id: 'two-phase-commit',
        title: 'Two-Phase Commit (2PC) & Why Microservices Avoid It',
        paragraphs: [
          'In 2PC, a Coordinator first sends `PREPARE` to all participating databases (e.g., Payment DB and Inventory DB). Each locks the relevant rows, writes undo/redo logs, and votes Yes. Only if all vote Yes does Phase 2 send `COMMIT`.',
          'While mathematically atomic, 2PC holds exclusive locks across network round-trips. If the Coordinator crashes between Phase 1 and Phase 2, participants remain blocked holding locks indefinitely—and many NoSQL/third-party APIs (like Stripe) do not even support 2PC XA protocols.',
        ],
      },
      {
        id: 'saga-pattern',
        title: 'The Saga Pattern: Forward + Compensating Actions',
        paragraphs: [
          'A Saga breaks a distributed workflow into local ACID transactions T1, T2, T3. Once T1 commits, its locks release immediately. If T3 fails, the Saga executes compensating transactions C2 and C1 in reverse order to restore semantic consistency.',
          'Because intermediate committed states are visible before the Saga finishes (lack of Isolation), design flows defensively—for instance, mark orders `PENDING` until the final step marks them `CONFIRMED`.',
        ],
        callout: {
          kind: 'insight',
          title: 'Use the Transactional Outbox Pattern',
          body: 'To never lose a Saga event after committing local DB state, insert the outgoing event into an `outbox` table in the exact same local ACID transaction and relay it to Kafka/Temporal.',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Transactional Outbox Pattern (SQL)',
        language: 'sql',
        caption: 'Eliminate dual-write bugs by writing order state and outgoing Kafka event in one atomic local commit.',
        code: `BEGIN;
  INSERT INTO orders (id, user_id, status) VALUES (:order_id, :user_id, 'PENDING');
  INSERT INTO outbox_events (id, aggregate_id, event_type, payload)
  VALUES (:event_id, :order_id, 'OrderCreated', :json_payload);
COMMIT; -- Relay worker or Debezium CDC ships outbox_events to Kafka`,
      },
      {
        title: 'Orchestrated Saga With Compensations',
        language: 'TypeScript',
        caption: 'Executes forward steps and runs reverse compensating actions cleanly on failure.',
        code: `export async function checkoutSaga(orderId: string) {
  const compensations: Array<() => Promise<void>> = [];
  try {
    await orders.markPending(orderId);
    compensations.push(() => orders.cancel(orderId));
    await payments.charge(orderId);
    compensations.push(() => payments.refund(orderId));
    await inventory.reserve(orderId);
    await orders.confirm(orderId);
  } catch (err) {
    for (const undo of compensations.reverse()) await undo();
    throw err;
  }
}`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Two-Phase Commit (2PC)',
        pros: 'Full ACID atomicity and isolation across participants.',
        cons: 'Blocking protocol on coordinator failure; high latency; incompatible with external APIs.',
        bestFor: 'Single-region sharded NewSQL DBs (Spanner, CockroachDB) on fast LANs.',
      },
      {
        approach: 'Orchestrated Saga (Temporal / State Machine)',
        pros: 'Non-blocking, handles external APIs cleanly, centralized retry/compensation visibility.',
        cons: 'Eventual consistency (no isolation between steps); must write idempotent compensations.',
        bestFor: 'E-commerce checkouts, travel bookings, microservice workflows.',
      },
    ],
    productionCases: [
      {
        company: 'Uber / Temporal',
        system: 'Durable Execution Workflows',
        detail: 'Runs millions of long-lived booking, driver payout, and trip Sagas as durable state machines that survive worker restarts cleanly.',
      },
      {
        company: 'Booking.com / Airlines',
        system: 'Flight + Hotel + Car Sagas',
        detail: 'Reserves each partner inventory independently and issues automated cancellation/refund compensations if one leg fails.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'What is the main operational weakness of Two-Phase Commit (2PC)?',
        options: [
          'It cannot guarantee atomicity',
          'Participants hold locks in an uncertain state if the Coordinator crashes after Prepare',
          'It requires Kafka',
          'It only works with Python',
        ],
        correctIndex: 1,
        explanation: '2PC is a blocking protocol: participants that voted Yes cannot unilaterally commit or abort until the coordinator recovers.',
      },
      {
        id: 'q2',
        prompt: 'In a Saga, how is a failure at Step 3 undone after Steps 1 and 2 already committed locally?',
        options: [
          'By rolling back Step 1’s local DB WAL',
          'By executing semantic Compensating Transactions (C2, then C1) in reverse order',
          'By restarting the server',
          'By running 2PC afterward',
        ],
        correctIndex: 1,
        explanation: 'Since local locks already released, Sagas apply forward-executing undo actions (e.g., Refund Charge) in reverse.',
      },
      {
        id: 'q3',
        prompt: 'Which ACID property does the Saga pattern intentionally relax?',
        options: ['Durability', 'Atomicity of each single local step', 'Isolation (intermediate states can be observed)', 'Consistency of schemas'],
        correctIndex: 2,
        explanation: 'Other transactions can observe T1’s committed state before T2/T3 finish, requiring semantic countermeasures like PENDING states.',
      },
    ],
  },
];
