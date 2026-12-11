import type { ConceptLesson } from '@/types/course';

export const module8StaffLessons: ConceptLesson[] = [
  {
    id: 'sd-29',
    slug: 'design-payments-ledger',
    moduleId: 'staff-case-studies',
    order: 29,
    title: 'Case Study: Stripe-Style Payments & Double-Entry Ledger',
    subtitle: 'Idempotency-Key deduplication, payment state machines, out-of-order PSP webhooks, and zero-drift double-entry accounting.',
    difficulty: 'Advanced',
    estimatedMinutes: 15,
    simulatorId: 'payments-ledger',
    tags: ['Payments', 'Double-Entry Ledger', 'Idempotency-Key', 'Webhooks', 'FinTech', 'Case Study'],
    beginnerSummary:
      'Payment APIs attach a unique Idempotency-Key to every checkout attempt so mobile retries never charge twice, and store money movements as immutable debit/credit pairs that always sum to zero.',
    mentalModel:
      'Never store balances as mutable `UPDATE balance = balance - 50` columns alone; enforce `Idempotency-Key` locks on every mutation and append immutable double-entry ledger rows where `Σ debits - Σ credits === 0`.',
    everydayAnalogy: {
      title: 'Checkbook With Carbon-Copy Ink & Serial Numbered Vouchers',
      story:
        'Imagine writing a $50 check while riding a bumpy bus—if the clerk says "Did you hand me that?" you hand over a voucher stamped `#8821`. If the clerk already processed `#8821`, they hand back your original receipt instead of cashing it twice! And accountants never erase a number with white-out; every dollar leaving one column appears simultaneously in another column so the books always balance to $0.00.',
      mapping: [
        { realWorld: 'Serial-numbered checkout voucher #8821', concept: 'Idempotency-Key Header' },
        { realWorld: 'Never erasing ink—only adding reversal entries', concept: 'Append-Only Immutable Ledger' },
        { realWorld: 'Every $50 debit paired with $48.25 + $1.75 credits', concept: 'Double-Entry Bookkeeping' },
        { realWorld: 'Bank fax arriving out of order after card swipe', concept: 'Out-of-Order PSP Webhook Guard' },
      ],
    },
    predictPrompt: {
      question:
        'A mobile user taps "Pay $50" inside an elevator. The server charges the card successfully, but the Wi-Fi drops before the `200 OK` reaches the phone—so the app retries twice automatically. Without an `Idempotency-Key`, what happens?',
      options: [
        'TCP prevents duplicate HTTP POST requests',
        'The user is charged 3 times ($150)!',
        'Postgres rejects the second INSERT automatically',
      ],
      correctIndex: 1,
      reveal: 'HTTP POST is non-idempotent! Without storing and checking a client-generated `Idempotency-Key`, every timeout retry triggers a brand-new charge!',
    },
    architectureProfile: {
      readLatency: '5–15 ms (ledger read) · <1 ms (cached key)',
      writeLatency: '25–150 ms (PSP network + ACID commit)',
      throughputCeiling: '20K+ TPS (sharded by merchant_id)',
      stateFootprint: 'Append-only immutable ledger + outbox',
      blastRadius: 'Missing idempotency or non-monotonic state transitions cause double charges or un-reconcilable ledger drift.',
      scaleBenchmark: 'Invariant: Σ(Debits) − Σ(Credits) === $0.00',
    },
    glossary: {
      'Idempotency-Key': 'Client-generated UUID stored atomically in DB/Redis so identical retries replay the cached response without re-running side effects.',
      'Double-Entry Ledger': 'Immutable accounting model recording every financial transfer as balanced Debit and Credit rows summing to zero.',
      'Payment State Machine': 'Monotonic transitions (`CREATED → AUTHORIZED → CAPTURED → SETTLED`) blocking illegal backward webhook jumps.',
      'Reconciliation': 'Automated daily pipeline comparing internal ledger rows against external Stripe/Visa settlement reports.',
    },
    feynmanPrompt:
      'Explain how Idempotency-Keys, atomic state machines, and Double-Entry Ledgers work together to guarantee zero lost or double-charged money.',
    keyTakeaways: [
      'Require a client-generated `Idempotency-Key` on all `POST /charges` and `POST /payouts` endpoints, validating payload hash match.',
      'Model payments as a monotonic finite state machine (`INITIATED → AUTHORIZED → CAPTURED`) to ignore duplicate or out-of-order PSP webhooks.',
      'Record money in an append-only Double-Entry Ledger where every transaction balances Debits and Credits strictly to zero.',
    ],
    experiments: [
      {
        id: 'exp-pay-1',
        title: 'Trigger a Mobile Retry Double-Charge',
        instruction: 'Keep "No Idempotency Key" selected and click "POST /v1/charges ($50.00)" 3 times.',
        observation: 'Total Charges Created jumps to 3× ($150.00 charged for a single $50 cart)!',
      },
      {
        id: 'exp-pay-2',
        title: 'Block Retries With Idempotency-Key',
        instruction: 'Reset, switch preset to "Enforce Idempotency-Key", and click "POST /v1/charges ($50.00)" 3 times.',
        observation: 'Charge #1 succeeds ($50.00), while retries #2 and #3 replay the cached result with zero extra charges.',
      },
      {
        id: 'exp-pay-3',
        title: 'Verify Zero-Drift Double-Entry Accounting',
        instruction: 'Inspect the live Ledger table and the `Σ(Debits - Credits)` telemetry metric across multiple new orders.',
        observation: 'Every capture appends 3 balanced rows (`customer_clearing`, `merchant_payable`, `platform_fee`), keeping imbalance strictly at $0.00.',
      },
    ],
    sections: [
      {
        id: 'idempotency-and-fsm',
        title: 'Idempotency-Keys & Atomic Recovery Points',
        paragraphs: [
          'Because external Payment Service Providers (Visa/Mastercard/Stripe) cannot join your local SQL transaction via 2PC, crashes can happen right after calling the bank and before committing your DB. Use Stripe’s pattern: persist an `idempotency_keys` row (`IN_PROGRESS`) BEFORE calling the PSP, save the PSP response, and mark `COMPLETED` inside one ACID commit.',
          'Always hash the request parameters alongside the key: if a client accidentally reuses an old `Idempotency-Key` with a different dollar amount (`$99` instead of `$50`), reject with `422 Unprocessable Entity` instead of silently returning the old receipt.',
        ],
      },
      {
        id: 'double-entry-and-reconciliation',
        title: 'Append-Only Double-Entry Ledgers & Reconciliation',
        paragraphs: [
          'Mutable `balance` columns (`UPDATE users SET balance = balance - 50`) leave zero audit trail when bugs strike. Double-entry ledgers treat balances as sums over immutable rows: a $50 payment with a $1.75 fee debits `customer_clearing` (+$50.00) and credits `merchant_payable` (-$48.25) and `platform_fee` (-$1.75).',
          'Refunds never edit past rows—they append inverse reversal entries. Nightly batch jobs reconcile internal ledger entries against external bank settlement files to catch silent drift immediately.',
        ],
        callout: {
          kind: 'warning',
          title: 'Never Use IEEE-754 Floats for Money!',
          body: 'Store amounts as exact 64-bit integer minor units (`5000` cents) + ISO currency code (`"USD"`), never floating-point `0.1 + 0.2 = 0.30000000000000004`.',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Idempotent Charge + Balanced Ledger Transaction (SQL)',
        language: 'sql',
        caption: 'Atomic Postgres CTE claims the idempotency key and inserts zero-sum ledger rows ONLY if the claim succeeded.',
        code: `BEGIN;
  WITH idem_claim AS (
    INSERT INTO idempotency_keys (key, request_hash, status)
    VALUES (:idem_key, :sha256_body, 'COMPLETED')
    ON CONFLICT (key) DO NOTHING
    RETURNING key
  )
  -- Insert balanced double-entry rows only on first-time claim (Debits == Credits == 5000 cents)
  INSERT INTO ledger_entries (tx_id, account_id, debit_cents, credit_cents)
  SELECT v.tx_id, v.account_id, v.debit_cents, v.credit_cents
  FROM (VALUES
    (:tx_id, 'customer_clearing', 5000,    0),
    (:tx_id, 'merchant_payable',     0, 4825),
    (:tx_id, 'platform_fee',         0,  175)
  ) AS v(tx_id, account_id, debit_cents, credit_cents)
  WHERE EXISTS (SELECT 1 FROM idem_claim);
COMMIT;`,
      },
      {
        title: 'Monotonic State Transition Guard',
        language: 'TypeScript',
        caption: 'Prevent out-of-order PSP webhooks (e.g., AUTHORIZED arriving after CAPTURED) from regressing state.',
        code: `const ALLOWED_NEXT: Record<string, string[]> = {
  CREATED: ["AUTHORIZED", "FAILED"],
  AUTHORIZED: ["CAPTURED", "VOIDED"],
  CAPTURED: ["SETTLED", "REFUNDED"],
};
export function canTransition(from: string, to: string): boolean {
  return (ALLOWED_NEXT[from] ?? []).includes(to);
}`,
      },
    ],
    interviewBlueprint: {
      functionalReqs: [
        'Execute checkout payments (`authorize`, `capture`, `refund`) with multiple currencies and PSP routing.',
        'Maintain an auditable double-entry financial ledger and payout merchants reliably.',
      ],
      nonFunctionalReqs: [
        'Strict ACID correctness: zero double-charges, zero lost money; `Σ(Debits) == Σ(Credits)` invariant.',
        '99.999% availability on checkout path; full PCI-DSS card tokenization (never store raw PANs).',
      ],
      capacityMath: [
        '100M checkouts/day ≈ 1,157 TPS avg (~3,500–5,000 peak TPS on Black Friday).',
        'Each checkout emits ~4 immutable ledger rows × 150 bytes = ~60 GB/day (~22 TB/year).',
        'Sharded Postgres/CockroachDB or Spanner partitioned by `merchant_id` / `ledger_account_id`.',
      ],
      apiContracts: [
        'POST /v1/payment_intents · Header: `Idempotency-Key: uuid` { amount_cents, currency, source_token }',
        'POST /v1/webhooks/psp · Header: `Stripe-Signature: t=...,v1=...` (HMAC verified + replay protected)',
      ],
      dataSchema: [
        'payment_intents (id PK, merchant_id, amount_cents, status, idempotency_key UNIQUE, version)',
        'ledger_entries (entry_id PK, tx_id, account_id, debit_cents, credit_cents, created_at) — append-only',
      ],
      staffDeepDives: [
        'Hot Merchant Account Contention: Big merchants (Amazon/Uber) updating 1 `merchant_payable` balance row serialize on row locks—fix by sharding sub-accounts (`merchant_42#0..31`) or batching ledger rollups asynchronously.',
        'Exactly-Once Outbox to Ledger: Commit payment intent + `outbox_event` locally before relaying async ledger postings and webhooks.',
        'T+1 Reconciliation Engine: Match internal `ledger_entries` against Visa/bank settlement CSVs to detect and auto-ticket discrepancies within 24 hours.',
      ],
    },
    tradeOffs: [
      {
        approach: 'Append-Only Double-Entry Ledger',
        pros: '100% auditable financial history, impossible to silently lose edits, provable zero-sum invariant.',
        cons: 'Higher write/storage volume; current balance needs materialized rollup snapshots.',
        bestFor: 'Stripe, PayPal, wallets, marketplaces, crypto exchanges.',
      },
      {
        approach: 'Mutable Balance Column (`UPDATE balance`)',
        pros: 'Simple single-row SQL schema for low-stakes apps.',
        cons: 'Zero audit trail on race conditions; fails financial compliance audits.',
        bestFor: 'In-game virtual coins or non-monetary loyalty points.',
      },
    ],
    productionCases: [
      {
        company: 'Stripe',
        system: 'Ledger & Idempotency Layer',
        detail: 'Uses atomic recovery-point idempotency locks backed by MongoDB/custom ledger stores to safely survive mid-flight PSP timeouts.',
      },
      {
        company: 'Uber',
        system: 'Gulfstream / Double-Entry Ledger',
        detail: 'Processes billions of trip fares, tips, and driver splits through an immutable double-entry ledger sharded across trips.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'Why should an API reject a retried `Idempotency-Key` if the request body amount changed from $50 to $90?',
        options: [
          'Because Redis cannot store numbers over 50',
          'Reusing a key for a different payload indicates a client bug that would silently return the wrong receipt or charge wrong amount',
          'HTTP forbids JSON bodies on POST',
          'It breaks TLS',
        ],
        correctIndex: 1,
        explanation: 'Comparing a SHA-256 hash of the request payload protects against accidental key reuse bugs.',
      },
      {
        id: 'q2',
        prompt: 'Why does a Double-Entry Ledger NEVER run `UPDATE` or `DELETE` on historical rows?',
        options: [
          'SQL does not support UPDATE on integers',
          'Immutability preserves a complete, tamper-evident audit trail; corrections append reversing entries instead',
          'It saves 100% of disk space',
          'To skip database indexes',
        ],
        correctIndex: 1,
        explanation: 'Financial ledgers are append-only journals so auditors and reconciliation jobs can replay every cent.',
      },
      {
        id: 'q3',
        prompt: 'How do you handle a popular merchant receiving 5,000 payments/sec without lock contention on their balance row?',
        options: [
          'Drop payments above 100/sec',
          'Shard their balance into N sub-accounts (`merchant#0..31`) or sum ledger entries asynchronously into periodic snapshots',
          'Store balances in browser cookies',
          'Use IEEE floats',
        ],
        correctIndex: 1,
        explanation: 'Splitting hot ledger accounts across sub-buckets eliminates single-row lock serialization.',
      },
    ],
  },
  {
    id: 'sd-30',
    slug: 'design-uber-geospatial-dispatch',
    moduleId: 'staff-case-studies',
    order: 30,
    title: 'Case Study: Uber/Lyft Geospatial Proximity & Dispatch',
    subtitle: 'Indexing millions of moving drivers with H3 hexagons / Quadtrees, streaming GPS locations, and atomic driver matching.',
    difficulty: 'Advanced',
    estimatedMinutes: 14,
    simulatorId: 'uber-dispatch',
    tags: ['H3 Hexagons', 'Quadtree', 'Geohash', 'Dispatch', 'Location Stream', 'Case Study'],
    beginnerSummary:
      'Ride-sharing apps divide Earth into numbered hexagonal cells (H3) kept in RAM so finding nearby cars checks a few neighbor cells in milliseconds instead of scanning millions of coordinates.',
    mentalModel:
      'Updating B-Tree lat/lng indexes for millions of moving cars every 4s thrashes disk; keep ephemeral driver coordinates in memory partitioned by H3 hexagon cells and use atomic locks when claiming a driver.',
    everydayAnalogy: {
      title: 'Honeycomb Map Board With Sticky Magnetic Pins',
      story:
        'Instead of writing every taxi’s exact GPS latitude/longitude onto paper ledgers every 4 seconds, dispatchers stick magnetic car pins onto a giant honeycomb wall map (H3 cells). When a rider taps "Request Ride", you look at their hexagon and its 6 touching hexagons—instantly spotting the closest cars without scanning the whole country!',
      mapping: [
        { realWorld: 'Uniform honeycomb cells covering Earth', concept: 'Uber H3 Hexagonal Grid' },
        { realWorld: 'Checking center cell + 6 touching neighbors', concept: 'k-Ring Proximity Expansion' },
        { realWorld: 'Moving magnetic pin every 4 seconds', concept: 'In-Memory Ephemeral Location Cache' },
        { realWorld: 'Taking driver pin off board before confirming', concept: 'Atomic Driver Claim Lock' },
      ],
    },
    predictPrompt: {
      question:
        'Why do Uber and Lyft prefer hexagonal cells (H3) over simple rectangular lat/lng grid squares or Geohashes for proximity search and surge pricing?',
      options: [
        'Hexagons require zero math',
        'Every neighbor of a hexagon is equidistant from its center (6 symmetric neighbors vs squares having unequal corners at √2 distance)!',
        'SQL databases only index hexagons',
      ],
      correctIndex: 1,
      reveal: 'Squares have 4 edge neighbors at distance 1 and 4 corner neighbors at √2 (~1.41×), distorting k-ring radius searches and surge smoothing!',
    },
    architectureProfile: {
      readLatency: '2–10 ms (In-memory H3 cell lookup)',
      writeLatency: '1–3 ms (4s driver GPS heartbeat)',
      throughputCeiling: '500K+ GPS updates/sec',
      stateFootprint: 'Ephemeral RAM cell map (TTL ~15s)',
      blastRadius: 'Missing atomic driver lock dispatches 1 driver to 2 riders simultaneously; hot airport cell needs ring sharding.',
      scaleBenchmark: '2M active drivers × 0.25 Hz = 500K GPS writes/sec',
    },
    glossary: {
      'Uber H3': 'Hierarchical hexagonal spatial index dividing the globe into equidistant resolution-tiered cells.',
      'Geohash / Quadtree': 'Spatial indexing trees encoding 2D coordinates into 1D prefix strings or adaptive city-density quadrants.',
      'k-Ring Search': 'Expanding lookup from rider’s cell (`k=0`) to adjacent ring (`k=1`, 7 hexes) and `k=2` (19 hexes) until K drivers are found.',
      'Map Matching': 'Snapping noisy raw GPS points onto road network segments to compute realistic driving ETA instead of straight-line distance.',
    },
    feynmanPrompt:
      'Explain why H3/Quadtrees beat SQL `BETWEEN lat AND lng` for moving drivers, and how atomic locking prevents double-dispatch.',
    keyTakeaways: [
      'Relational B-Trees on `(lat, lng)` collapse under 500K/sec GPS updates and awkward 2D bounding-box intersections.',
      'H3 hexagons provide uniform neighbor distances for clean k-ring expansion and surge pricing heatmaps.',
      'Ephemeral driver locations live in RAM/Redis with short TTLs; once matched, an atomic lock (`SET driver:42 rider:9 NX`) prevents double-dispatch.',
    ],
    experiments: [
      {
        id: 'exp-geo-1',
        title: 'Trace H3 k-Ring Expansion',
        instruction: 'Click several cells across the 6×6 city grid to move the Rider pin.',
        observation: 'Notice how "H3 Cells Scanned" expands cleanly (1 → 9 → 25 cells) to locate the nearest available driver.',
      },
      {
        id: 'exp-geo-2',
        title: 'Stream Live Driver Coordinates',
        instruction: 'Click "Stream Driver GPS Updates" repeatedly and watch re-matching.',
        observation: 'Driver positions update in memory immediately and the nearest driver match recalculates in <1ms.',
      },
      {
        id: 'exp-geo-3',
        title: 'Expose vs. Prevent Concurrent Double-Dispatch',
        instruction: 'Switch preset to "2 Riders Race (No Lock)", then back to "Atomic Driver Lock (Safe)".',
        observation: 'Without an atomic lock, two riders claim the exact same driver simultaneously; atomic locking guarantees exclusivity.',
      },
    ],
    sections: [
      {
        id: 'spatial-indexing',
        title: 'Why H3 Hexagons & Quadtrees Crush 2D SQL Indexes',
        paragraphs: [
          'Running `SELECT * FROM drivers WHERE lat BETWEEN ? AND ? AND lng BETWEEN ? AND ?` across 2 million cars updating every 4 seconds (500,000 writes/sec) destroys a relational B-Tree.',
          'Instead, drivers stream `(driver_id, lat, lng)` over persistent connections to a sharded Location Index partitioned by city/H3 cell. Looking up nearby drivers becomes a pure O(1) hash lookup on the rider’s H3 cell + its 6 surrounding neighbors—no disk I/O required.',
        ],
      },
      {
        id: 'atomic-matching-eta',
        title: 'Road-Network ETA & Atomic Driver Claiming',
        paragraphs: [
          'Straight-line Haversine distance can fool dispatch across a river with no bridge! Dispatch takes the top ~10 candidate drivers from H3 cells and calls a Routing/ETA service (using Contraction Hierarchies over OpenStreetMap road graphs) to rank true driving minutes.',
          'When offering the ride, Dispatch sets an atomic state lock (`AVAILABLE → OFFERED` with a 15-second TTL) so another rider cannot claim that driver mid-offer.',
        ],
        callout: {
          kind: 'insight',
          title: 'Sharding by City / Region',
          body: 'Riders in Tokyo never match drivers in London—geosharding dispatch clusters by metropolitan region keeps state local and bounds blast radius.',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Atomic Driver Claim Lock in Redis',
        language: 'TypeScript',
        caption: 'Guarantees two concurrent ride requests never dispatch the exact same driver.',
        code: `export async function tryLockDriverForTrip(redis: RedisClient, driverId: string, tripId: string): Promise<boolean> {
  // NX = set only if not already claimed; EX = 15s offer timeout if driver doesn't tap Accept
  const res = await redis.set(\`driver_lock:\${driverId}\`, tripId, { NX: true, EX: 15 });
  return res === "OK";
}`,
      },
      {
        title: 'H3 k-Ring Proximity Lookup (Conceptual)',
        language: 'Python',
        caption: 'Expand concentric hexagonal rings around rider until enough candidate drivers are gathered.',
        code: `def find_nearby_drivers(rider_lat: float, rider_lng: float, k_max=2, min_candidates=8):
    origin_hex = h3.latlng_to_cell(rider_lat, rider_lng, res=8)
    candidates = []
    for k in range(k_max + 1):
        ring_cells = h3.grid_ring(origin_hex, k)
        for cell in ring_cells:
            candidates.extend(location_cache.get_drivers_in_cell(cell))
        if len(candidates) >= min_candidates:
            break
    return candidates`,
      },
    ],
    interviewBlueprint: {
      functionalReqs: [
        'Stream real-time driver GPS locations (every 4s) and show nearby cars on rider map.',
        'Match rider to optimal nearby driver, send timed trip offer, and track live trip progress.',
      ],
      nonFunctionalReqs: [
        'Ingest 500K–1M driver GPS pings/sec with <50ms lookup latency; regional high availability.',
        'Strictly zero double-dispatched drivers under concurrent rush-hour demand.',
      ],
      capacityMath: [
        '2M active drivers sending 64-byte GPS packet every 4s = 500K writes/sec (~32 MB/s ingress).',
        'In-memory state: 2M drivers × ~128 bytes ≈ 256 MB total RAM (easily fits across regional Redis/Ringpop nodes!).',
        'ETA routing: top 10 nearby drivers × 50K ride requests/sec = 500K road-graph ETA checks/sec.',
      ],
      apiContracts: [
        'PUT /v1/drivers/location { lat, lng, bearing, status } (over persistent gRPC/WebSocket)',
        'POST /v1/trips/request { pickup_lat, pickup_lng, dropoff_lat, dropoff_lng } → 202 { trip_id, status: "MATCHING" }',
      ],
      dataSchema: [
        'RAM Location Index: `h3_cell:{res8_id}` → Set of `(driver_id, lat, lng, updated_at)` with 15s TTL',
        'Trips DB (Sharded by `city_id`): `trips (trip_id PK, rider_id, driver_id, state, route_polyline)`',
      ],
      staffDeepDives: [
        'Batched Supply/Demand Dispatch (Disco): Instead of greedy first-come matching, batch requests over a 2-second window in dense cities and solve minimum-weight bipartite matching to cut global ETAs.',
        'Airport Queue Fairness: Dense airport staging lots pack 500 drivers into 1 H3 cell—route airports to a dedicated FIFO virtual lot queue rather than spatial k-NN.',
        'Kafka Trip Telemetry: Stream raw GPS breadcrumbs asynchronously to Kafka/Flink for surge heatmaps, ETA ML calibration, and fare auditing.',
      ],
    },
    tradeOffs: [
      {
        approach: 'H3 Hexagonal Grid (In-Memory)',
        pros: 'Equidistant 6-way neighbors, smooth surge heatmaps, O(1) cell updates.',
        cons: 'Fixed resolution per tier (need k-ring expansion in sparse suburbs).',
        bestFor: 'Uber-scale ride dispatch, delivery fleets, surge pricing.',
      },
      {
        approach: 'Adaptive Quadtree',
        pros: 'Automatically subdivides dense downtowns and keeps rural areas coarse.',
        cons: 'Tree rebalancing & cross-node serialization harder under 500K writes/sec.',
        bestFor: 'Static POI search (Yelp/Google Maps restaurants).',
      },
    ],
    productionCases: [
      {
        company: 'Uber',
        system: 'H3 + DISCO + Ringpop',
        detail: 'Open-sourced H3 hexagonal spatial indexing to partition cities uniformly and match riders/drivers across in-memory regional dispatch clusters.',
      },
      {
        company: 'Lyft',
        system: 'Geosharded Matching + Envoy Mesh',
        detail: 'Shards location state by metropolitan region and computes batched bipartite driver assignments to minimize fleet-wide deadhead miles.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'Why are H3 hexagons superior to square grids for k-ring geospatial proximity search?',
        options: [
          'Hexagons use fewer bytes in JSON',
          'All 6 neighboring hexagons share identical center-to-center distance (squares have 4 closer edges and 4 farther √2 corners)',
          'Square grids cannot cover the equator',
          'B-Trees only index 6-sided polygons',
        ],
        correctIndex: 1,
        explanation: 'Hexagonal symmetry eliminates corner-distance distortion during radius expansion and spatial smoothing.',
      },
      {
        id: 'q2',
        prompt: 'Why shouldn’t live driver coordinates (updating every 4 seconds) be persisted in a traditional SQL B-Tree on every ping?',
        options: [
          'SQL cannot store floating-point numbers',
          '500K+ random updates/sec cause massive disk write amplification and B-Tree index lock contention for ephemeral data',
          'SQL requires 2PC for GPS',
          'GPS coordinates expire in DNS',
        ],
        correctIndex: 1,
        explanation: 'Live driver positions are short-lived state suited for in-memory sharded indexes, with historical breadcrumbs streamed asynchronously to Kafka/S3.',
      },
      {
        id: 'q3',
        prompt: 'How do you stop two riders in the same neighborhood from being matched to the exact same driver concurrently?',
        options: [
          'Increase GPS polling to 60 seconds',
          'Acquire an atomic conditional lock (`SET NX EX`) on the driver ID before confirming the match',
          'Use HTTP 301 redirects',
          'Sort drivers alphabetically',
        ],
        correctIndex: 1,
        explanation: 'Atomic compare-and-set / NX locking guarantees only one dispatch request claims a driver.',
      },
    ],
  },
  {
    id: 'sd-31',
    slug: 'design-ticketmaster-booking',
    moduleId: 'staff-case-studies',
    order: 31,
    title: 'Case Study: Ticketmaster High-Concurrency Flash Sale',
    subtitle: 'Virtual waiting rooms, Redis TTL seat leases, optimistic CAS checkout, and zero double-selling under 100K RPS spikes.',
    difficulty: 'Advanced',
    estimatedMinutes: 15,
    simulatorId: 'ticketmaster-booking',
    tags: ['Flash Sale', 'Virtual Queue', 'Seat Lease', 'Optimistic CAS', 'Concurrency', 'Case Study'],
    beginnerSummary:
      'When 500,000 fans rush 20,000 stadium seats at 10:00 AM, a Virtual Waiting Room meters admission while temporary 5-minute TTL holds + atomic database checks ensure zero seats ever double-sell.',
    mentalModel:
      'Protect the relational booking DB with a CDN-backed Virtual Waiting Room at the edge, grant timed Redis/DB seat leases (`AVAILABLE → HELD`), and finalize purchases using atomic versioned Compare-And-Swap (`CAS`).',
    everydayAnalogy: {
      title: 'Velvet Rope Lobby + 5-Minute Dressing Room Tag',
      story:
        'If 50,000 shoppers rush 200 concert shirts simultaneously, the store doors collapse (DB lock contention). Instead, a velvet rope (Virtual Waiting Room) admits 500 shoppers per minute cleanly, hands each shopper a 5-minute reservation tag (TTL Seat Hold) while they enter their credit card, and puts abandoned shirts back on the rack automatically if the timer expires!',
      mapping: [
        { realWorld: 'Velvet rope metering 500 shoppers/min', concept: 'Virtual Waiting Room Queue' },
        { realWorld: '5-minute dressing room hold tag', concept: 'TTL Seat Lease (Redis/DB)' },
        { realWorld: 'Checking version tag at register before charging', concept: 'Optimistic Compare-And-Swap (CAS)' },
        { realWorld: 'Putting abandoned shirt back on rack', concept: 'TTL Expiration Reclaim' },
      ],
    },
    predictPrompt: {
      question:
        'Under a naive `SELECT status FROM seats WHERE id = "A1"` followed by `UPDATE seats SET status = "SOLD"` without locking or CAS, 50 fans click Seat A1 in the same 10 milliseconds. What happens?',
      options: [
        'Only 1 fan succeeds',
        'Multiple threads read `status = AVAILABLE` simultaneously and sell Seat A1 to several people (Double-Booking)!',
        'The database pauses all users for 5 minutes',
      ],
      correctIndex: 1,
      reveal: 'Classic Read-Modify-Write race condition! Without `SELECT FOR UPDATE`, `CAS version`, or an atomic Redis lease, concurrent reads all see AVAILABLE!',
    },
    architectureProfile: {
      readLatency: '5 ms (CDN/Redis seat-map snapshot)',
      writeLatency: '10–30 ms (Atomic CAS seat hold)',
      throughputCeiling: '500K+ queued edge · 5K–15K DB holds/sec',
      stateFootprint: '~20K–80K seat rows per arena event',
      blastRadius: 'Missing Virtual Queue or pessimistic table locks melt down Postgres during 10:00 AM drops.',
      scaleBenchmark: 'Zero double-booked seats under 100K spike',
    },
    glossary: {
      'Virtual Waiting Room': 'Edge/Redis token queue admitting bursts at a controlled rate so the booking DB never saturates.',
      'Seat Lease (TTL Hold)': 'Temporary exclusive reservation (`HELD` for 5–10 min) while the buyer enters payment info.',
      'Optimistic Locking (CAS)': '`UPDATE seats SET status="HELD", version=version+1 WHERE id=? AND version=?` returning 0 rows if someone beat you.',
      'Pessimistic Locking': 'Holding `SELECT ... FOR UPDATE` DB row locks—safe, but stalls connections if held during user checkout think-time.',
    },
    feynmanPrompt:
      'Explain why holding a database transaction open while a user types their credit card fails at scale, and how TTL Seat Leases + CAS solve it.',
    keyTakeaways: [
      'Never hold a SQL transaction/lock open while waiting on user checkout input—use short-lived TTL state leases (`HELD` + `expires_at`).',
      'Virtual Waiting Rooms absorb 100× flash-sale spikes at the CDN/Edge layer before touching databases.',
      'Serve read-heavy seat maps from cached snapshots (stale by ~1s is fine), while enforcing strict atomic CAS on the actual seat claim.',
    ],
    experiments: [
      {
        id: 'exp-tix-1',
        title: 'Trigger a Flash-Sale Double-Booking Race',
        instruction: 'Keep "Naive Read-Then-Write" selected and click "Flash-Sale Race on Seat A1 (Alice + Bob)".',
        observation: 'Seat A1 flips to `double-booked` (`Alice+Bob`) and Double-Booked climbs above 0!',
      },
      {
        id: 'exp-tix-2',
        title: 'Prevent Double-Selling With Atomic CAS + TTL',
        instruction: 'Reset, switch to "Atomic CAS + TTL Lease", and click the Flash-Sale Race button.',
        observation: 'Alice acquires a 4-tick lease on A1 while Bob is cleanly rejected—zero double-bookings!',
      },
      {
        id: 'exp-tix-3',
        title: 'Reclaim Abandoned Seats via Clock Expiry',
        instruction: 'Click "Advance Time (+5 ticks to Expire Holds)" after holding a seat.',
        observation: 'Expired leases return automatically to `available` so other fans can buy abandoned carts.',
      },
    ],
    sections: [
      {
        id: 'edge-queue-and-seatmap',
        title: 'Virtual Waiting Rooms & Cached Seat Maps',
        paragraphs: [
          'For major concerts, 99.9% of requests are fans refreshing the arena seat map. Serve seat availability snapshots from CDN/Redis updated every 500ms–1s so 500K map loads never touch Postgres.',
          'Put a Virtual Waiting Room (Cloudflare Waiting Room / Redis Sorted Set token issuer) in front of the booking API: users receive a signed queue pass and enter the checkout tier smoothly at the exact QPS your payment & DB cluster can sustain.',
        ],
      },
      {
        id: 'ttl-lease-and-cas',
        title: 'TTL Seat Leases + Optimistic CAS Checkout',
        paragraphs: [
          'When a fan selects Seat A1, the Booking Service runs an atomic Compare-And-Swap (`WHERE status = "AVAILABLE" OR (status = "HELD" AND expires_at < NOW())`) or an atomic Redis Lua `SET seat:A1 user NX EX 300`.',
          'Once held for 5 minutes, the fan completes Stripe payment cleanly without holding any SQL locks. Upon payment confirmation, a final atomic update (`WHERE status = "HELD" AND held_by = :user`) flips the seat to `SOLD`.',
        ],
        callout: {
          kind: 'warning',
          title: 'Graceful Lease Extension on Slow Payments',
          body: 'What if the user’s 5-minute TTL expires 1 second before Stripe confirms capture? Verify seat status inside a final atomic transition—if expired & stolen, issue an automatic compensating refund!',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Atomic CAS Seat Hold + Expiry Reclaim (SQL)',
        language: 'sql',
        caption: 'Claims an available or expired-hold seat in one atomic statement—zero double-booking possible.',
        code: `UPDATE seats
SET status = 'HELD',
    held_by = :user_id,
    expires_at = NOW() + INTERVAL '5 minutes',
    version = version + 1
WHERE event_id = :event_id
  AND seat_id = :seat_id
  AND (status = 'AVAILABLE' OR (status = 'HELD' AND expires_at < NOW()))
RETURNING seat_id, expires_at, version;`,
      },
      {
        title: 'Edge Virtual Waiting Room Admission Gate',
        language: 'TypeScript',
        caption: 'Admits queued fans into checkout only up to the DB’s sustainable active-session cap.',
        code: `export async function checkQueueAdmission(userId: string, eventId: string, redis: RedisClient) {
  const rank = await redis.zrank(\`waitroom:\${eventId}\`, userId);
  if (rank === null) {
    await redis.zadd(\`waitroom:\${eventId}\`, Date.now(), userId);
    return { admitted: false, position: await redis.zcard(\`waitroom:\${eventId}\`) };
  }
  const admittedCap = Number((await redis.get(\`admit_cap:\${eventId}\`)) ?? 2000);
  return { admitted: rank < admittedCap, position: rank + 1 };
}`,
      },
    ],
    interviewBlueprint: {
      functionalReqs: [
        'Browse live arena seat map, hold 1–4 seats temporarily (5–10 min), and purchase via Stripe/PSP.',
        'Automatically release abandoned holds and block bots/scalpers via rate limiting + waiting room.',
      ],
      nonFunctionalReqs: [
        'Zero double-booked seats (strict linearizability per seat row).',
        'Survive 100× flash-sale spike (e.g., 500K fans at 10:00:00 AM for 50K seats).',
      ],
      capacityMath: [
        '500K concurrent fans × 1 map poll/3s ≈ 166K read QPS (99% offloaded to CDN/Redis snapshots).',
        '50K total seats per stadium event = tiny ~10 MB dataset; contention is per-seat hotness, not data size!',
        'Virtual Waiting Room meters booking API ingress to ~2,000–5,000 write QPS cleanly.',
      ],
      apiContracts: [
        'GET /v1/events/{id}/seatmap → 200 (CDN 1s stale-while-revalidate snapshot)',
        'POST /v1/events/{id}/holds { seat_ids[], waitroom_token } → 201 { hold_id, expires_at }',
      ],
      dataSchema: [
        'seats (event_id, seat_id, status ENUM[AVAILABLE,HELD,SOLD], held_by, expires_at, version) PK(event_id, seat_id)',
        'orders (order_id PK, hold_id UNIQUE, user_id, payment_intent_id, status)',
      ],
      staffDeepDives: [
        'Event-Sharded Postgres vs Redis+SQL: Because each concert has <=80K seats, shard Postgres by `event_id` so one stadium flash sale never degrades other concerts.',
        'Bot & Scalper Defense: Require proof-of-work/CAPTCHA challenge before entering the Virtual Waiting Room and bind waitroom tokens to authenticated user accounts.',
        'Payment Timeout Edge Case: If Stripe succeeds at t=5:02 after TTL expired at t=5:00, final `UPDATE ... WHERE status="HELD" AND held_by=:user` sees 0 rows and triggers an automated Saga refund.',
      ],
    },
    tradeOffs: [
      {
        approach: 'Optimistic CAS + TTL Seat Lease',
        pros: 'Zero long-held DB locks during payment entry; deadlocks impossible; clean expiry reclaim.',
        cons: 'Two concurrent clicks on the same hot seat cause 1 user to see "Seat taken, pick another".',
        bestFor: 'Ticketmaster, airline seat selection, limited-edition sneaker drops.',
      },
      {
        approach: 'Pessimistic `SELECT FOR UPDATE` Transaction',
        pros: 'Simple single-transaction reasoning for instant internal transfers.',
        cons: 'Holding DB row locks across slow user/PSP calls exhausts connection pools rapidly.',
        bestFor: 'Fast <10ms internal inventory decrements with no human think-time.',
      },
    ],
    productionCases: [
      {
        company: 'Ticketmaster / Queue-it',
        system: 'Edge Virtual Waiting Room + Per-Event Sharding',
        detail: 'Meters massive Taylor Swift-scale ticket drops through edge queues before admitting fans onto event-isolated booking databases.',
      },
      {
        company: 'Airbnb / Booking.com',
        system: 'Optimistic Calendar Version Locking',
        detail: 'Uses versioned calendar availability rows with short checkout holds so two guests never double-book the same dates.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'Why is a Virtual Waiting Room essential even if your Postgres database uses atomic CAS locks?',
        options: [
          'Postgres does not support CAS',
          '500K concurrent fans polling and hammering CAS queries simultaneously exhaust DB CPU and connection pools',
          'Waiting rooms encrypt credit cards',
          'CDN caches cannot serve JSON',
        ],
        correctIndex: 1,
        explanation: 'Edge admission control sheds/queues excess traffic before it overwhelms connection pools and thread workers.',
      },
      {
        id: 'q2',
        prompt: 'How does `expires_at` on a `HELD` seat prevent deadlocked inventory when a buyer closes their browser tab?',
        options: [
          'It restarts the server every 5 minutes',
          'Any subsequent buyer (or background sweeper) treats `expires_at < NOW()` as reclaimable immediately',
          'It forces the user to pay anyway',
          'It deletes the concert event',
        ],
        correctIndex: 1,
        explanation: 'Time-bounded leases guarantee abandoned holds return to available inventory automatically.',
      },
      {
        id: 'q3',
        prompt: 'What should happen if a buyer’s payment completes 10 seconds AFTER their seat lease expired and another fan bought the seat?',
        options: [
          'Assign both fans the same seat',
          'Final atomic `WHERE status="HELD" AND held_by=:user` fails (0 rows) and triggers an automated refund compensation',
          'Cancel the other fan’s ticket silently',
          'Ignore the payment',
        ],
        correctIndex: 1,
        explanation: 'Checking hold ownership atomically at confirmation prevents double-selling; Saga compensation refunds the late payment.',
      },
    ],
  },
  {
    id: 'sd-32',
    slug: 'design-llm-rag-gateway',
    moduleId: 'staff-case-studies',
    order: 32,
    title: 'Case Study: Production AI / LLM & Hybrid RAG Gateway',
    subtitle: 'Token-per-minute (TPM) rate limiting, Redis vector semantic caching, hybrid RAG retrieval, SSE streaming, and multi-model failover.',
    difficulty: 'Advanced',
    estimatedMinutes: 15,
    simulatorId: 'llm-rag-gateway',
    tags: ['LLM Gateway', 'RAG', 'Semantic Cache', 'TPM Rate Limit', 'SSE', 'Case Study'],
    beginnerSummary:
      'Production AI gateways sit in front of LLMs to answer repeat questions in 15ms from a Semantic Vector Cache, count tokens instead of raw requests for quotas, stream words live over SSE, and fail over if a model provider goes down.',
    mentalModel:
      'Treat LLM APIs as slow, expensive, rate-limited downstream dependencies: front them with Semantic Vector Caching, Token-Bucket TPM limits, Hybrid RRF RAG retrieval, SSE TTFT streaming, and Circuit-Breaker provider routing.',
    everydayAnalogy: {
      title: 'Executive Assistant With a Smart FAQ Binder & Backup Consultants',
      story:
        'Hiring a world-class PhD consultant (LLM) for every single question costs a fortune and takes 5 seconds per answer. So your Executive Assistant (AI Gateway) checks a Smart FAQ Binder first ("Did someone ask basically this same question yesterday?" → instant 15ms answer!), hands the consultant only the exact 5 relevant company memos (Hybrid RAG), enforces an hourly word-budget (TPM), and dials a backup firm automatically if the primary line is busy!',
      mapping: [
        { realWorld: 'Smart FAQ binder matching similar phrasing', concept: 'Vector Semantic Cache (cos >= 0.92)' },
        { realWorld: 'Handing consultant 5 exact memos', concept: 'Hybrid BM25 + HNSW RAG Context' },
        { realWorld: 'Word-count allowance instead of call-count', concept: 'Tokens-Per-Minute (TPM) Limiter' },
        { realWorld: 'Reading notes aloud word-by-word', concept: 'SSE Time-To-First-Token (TTFT)' },
      ],
    },
    predictPrompt: {
      question:
        'Why do AI Gateways enforce rate limits by **Tokens Per Minute (TPM)** rather than standard Requests Per Minute (RPM)?',
      options: [
        'Because JSON does not support RPM',
        'One 32,000-token prompt costs 320× more GPU KV-cache memory and compute than a 100-token prompt!',
        'LLMs only accept requests once per minute',
      ],
      correctIndex: 1,
      reveal: 'Request cost in LLM serving scales directly with prompt + completion tokens! Two requests can differ by 300× in GPU cost and latency.',
    },
    architectureProfile: {
      readLatency: '14 ms (Semantic Cache) · 185 ms TTFT (RAG+LLM)',
      writeLatency: 'Async doc chunking & embedding pipeline',
      throughputCeiling: 'Capped by GPU KV-cache & provider TPM',
      stateFootprint: 'Vector cache + chunk HNSW/BM25 index',
      blastRadius: 'Cache threshold too loose leaks wrong answers across tenants; missing circuit breaker stalls UI on provider outages.',
      scaleBenchmark: 'Semantic Cache cuts LLM spend 25%–50%',
    },
    glossary: {
      'Semantic Cache': 'Caching LLM responses keyed by prompt embedding cosine similarity (e.g., `>= 0.92`) rather than exact string match.',
      'TTFT (Time To First Token)': 'Perceived AI responsiveness—latency until the first streamed SSE token reaches the user.',
      'TPM (Tokens Per Minute)': 'Token-bucket rate limit charging estimated prompt tokens pre-call and reconciling actual completion tokens post-stream.',
      'Tenant ACL Filtering': 'Pre-filtering RAG vector/BM25 retrieval by user permissions BEFORE feeding chunks into the LLM prompt.',
    },
    feynmanPrompt:
      'Explain why AI Gateways need Semantic Caching, TPM accounting, Tenant ACL pre-filtering in RAG, and multi-provider circuit breaking.',
    keyTakeaways: [
      'Always scope Semantic Cache lookups and RAG retrieval by `tenant_id` + permission ACLs so private company docs never leak across users!',
      'Stream responses via Server-Sent Events (SSE) so users read words at ~180ms TTFT instead of staring at a spinner for 8 seconds.',
      'Enforce Token-Bucket TPM limits (pre-debit estimated input tokens, reconcile actual output tokens when the SSE stream closes) and route around provider outages with Circuit Breakers.',
    ],
    experiments: [
      {
        id: 'exp-llm-1',
        title: 'Short-Circuit Repeat Questions With Semantic Cache',
        instruction: 'Keep "Semantic Cache ON" and click "Send 1,200-Token RAG Prompt (Sim=0.95)".',
        observation: 'Redis Vector Semantic Cache matches similarity >= 0.92, returning in 14ms TTFT at $0.00 LLM cost!',
      },
      {
        id: 'exp-llm-2',
        title: 'Exhaust the Token-Bucket TPM Budget',
        instruction: 'Click "Send Novel Prompt (Miss Cache, Drain TPM)" 4 times until TPM Budget Left drops below 1,200.',
        observation: 'Once TPM budget depletes, the gateway rejects excess load cleanly with `429-tpm-limit` before burning provider quota.',
      },
      {
        id: 'exp-llm-3',
        title: 'Survive a Primary LLM Outage via Circuit Breaker',
        instruction: 'Reset, then click "Simulate Primary LLM Outage".',
        observation: 'The gateway trips its breaker and routes RAG context cleanly to the Fallback Model automatically!',
      },
    ],
    sections: [
      {
        id: 'semantic-cache-and-rag',
        title: 'Semantic Vector Caching & Permission-Safe Hybrid RAG',
        paragraphs: [
          'Exact string caching misses `"How do I reset MFA?"` vs `"Resetting my 2FA steps?"`. A Semantic Cache embeds the incoming query (~5ms small embedding model) and queries Redis Vector / Qdrant: if cosine similarity >= `0.92`, return the cached answer in ~15ms and $0 GPU cost. Crucially, ALWAYS namespace cache keys by `tenant_id` and `role`!',
          'On a cache miss, run Hybrid RAG (BM25 + HNSW + RRF) with mandatory metadata ACL pre-filters (`WHERE tenant_id = :tid AND role = ANY(:roles)`), optionally apply a lightweight Cross-Encoder reranker on top-20 chunks, and inject the top-5 into the system prompt.',
        ],
      },
      {
        id: 'tpm-streaming-resilience',
        title: 'TPM Accounting, SSE Streaming & Provider Failover',
        paragraphs: [
          'Counting HTTP requests fails when one user sends 100 tokens and another pastes a 50-page PDF. Reserve estimated `prompt_tokens + max_tokens` from a Redis Token Bucket upfront; when the SSE stream closes, credit back unused completion tokens.',
          'External LLM APIs suffer periodic elevated 5xx rates and 429 throttling. Wrap each model endpoint in a Circuit Breaker + Bulkhead that fails over smoothly (`gpt-4.1 → claude-sonnet → self-hosted vLLM`) without interrupting user workflows.',
        ],
        callout: {
          kind: 'warning',
          title: 'Never Post-Filter RAG Chunks After Retrieval!',
          body: 'If you fetch top-5 chunks globally and discard 4 unauthorized ones afterward, the LLM receives almost empty context (and leaks latency side channels). Always enforce ACL filters inside the index query.',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Tenant-Isolated Semantic Cache + RAG Pipeline',
        language: 'TypeScript',
        caption: 'Checks tenant-scoped vector cache first, falls back to ACL-filtered Hybrid RAG + SSE streaming.',
        code: `export async function handleChatPrompt(tenantId: string, userRoles: string[], prompt: string) {
  const qVec = await embedQuery(prompt);
  const cached = await vectorCache.search({ tenantId, vector: qVec, minSimilarity: 0.92 });
  if (cached) return sseFromCachedText(cached.answer);

  const chunks = await hybridRagSearch({ tenantId, roles: userRoles, query: prompt, vector: qVec, topK: 5 });
  return streamLlmWithFallback({ prompt, contextChunks: chunks });
}`,
      },
      {
        title: 'Two-Phase Redis TPM Token Bucket',
        language: 'Python',
        caption: 'Reserve estimated tokens before calling LLM, then refund unused output tokens once streaming completes.',
        code: `def call_with_tpm_budget(tenant_id: str, est_tokens: int):
    if not token_bucket.consume(f"tpm:{tenant_id}", est_tokens):
        raise Http429("Token-Per-Minute quota exceeded")
    actual_tokens = yield from stream_llm_completion()
    unused = max(0, est_tokens - actual_tokens)
    if unused > 0:
        token_bucket.refund(f"tpm:{tenant_id}", unused)`,
      },
    ],
    interviewBlueprint: {
      functionalReqs: [
        'Multi-tenant enterprise RAG Q&A with real-time SSE token streaming and source citations.',
        'Semantic caching, per-tenant TPM/cost quotas, PII redaction, and multi-provider LLM fallback.',
      ],
      nonFunctionalReqs: [
        'TTFT < 250ms on RAG cache miss; < 25ms on Semantic Cache hit.',
        'Strict tenant/ACL isolation—zero cross-tenant document or semantic-cache leakage.',
      ],
      capacityMath: [
        '10M enterprise queries/day ≈ 115 avg QPS (~350 peak QPS); 35% Semantic Cache hit rate cuts LLM calls to ~225 peak QPS.',
        'Avg 2,500 input + 500 output tokens × 225 QPS = ~675K tokens/sec aggregate (~40M TPM).',
        'Vector index: 50M document chunks × 1536 dims × 4B (float32) ≈ 307 GB (or ~77 GB with int8 scalar quantization!).',
      ],
      apiContracts: [
        'POST /v1/chat/completions { prompt, stream: true } → `text/event-stream` SSE deltas + citations',
        'POST /v1/ingest/documents { doc_id, acl_roles[], content } → 202 Async chunk + embed job',
      ],
      dataSchema: [
        'Vector Store (Qdrant/pgvector): `(chunk_id PK, tenant_id, acl_roles[], embedding VECTOR(1536), text, bm25_tsv)`',
        'Redis Semantic Cache: `semcache:{tenant_id}` HNSW vector key → `{ answer, citations, ttl: 3600 }`',
      ],
      staffDeepDives: [
        'Prompt Injection & Guardrails: Run fast small classifier / PII scrubber in parallel with embedding lookup before sending user prompts upstream.',
        'Embedding Model Versioning: Store `embed_model_version` on every vector row so upgrading from `v2` to `v3` embeddings can dual-index cleanly without breaking cosine math.',
        'KV-Cache Prefix Routing: Route multi-turn conversations sharing the same long system prompt consistently (consistent hashing on `session_id`) to preserve vLLM PagedAttention prefix caches!',
      ],
    },
    tradeOffs: [
      {
        approach: 'Managed LLM APIs + Gateway Fallback',
        pros: 'Frontier reasoning quality, zero GPU ops, elastic scale across providers.',
        cons: 'Higher per-token variable cost, external rate limits, third-party latency variance.',
        bestFor: 'Complex reasoning, fast product iteration, variable workloads.',
      },
      {
        approach: 'Self-Hosted vLLM / SGLang + Prefix Caching',
        pros: 'Predictable GPU unit cost at sustained high QPS, data stays inside private VPC.',
        cons: 'Requires GPU capacity planning, autoscaling cold-start weight loading, PagedAttention tuning.',
        bestFor: 'High-volume predictable workloads, strict HIPAA/air-gapped data residency.',
      },
    ],
    productionCases: [
      {
        company: 'Cloudflare AI Gateway / LiteLLM',
        system: 'Unified Multi-Provider Proxy',
        detail: 'Centralizes semantic caching, TPM rate limiting, cost telemetry, and automatic provider fallback behind one OpenAI-compatible endpoint.',
      },
      {
        company: 'Perplexity / Notion AI',
        system: 'Hybrid RAG + Streaming Citations',
        detail: 'Pairs lexical + vector retrieval with fast reranking and SSE streaming to keep TTFT snappy despite multi-step retrieval.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'What critical security vulnerability happens if a Semantic Cache is NOT partitioned by `tenant_id` and `acl_roles`?',
        options: [
          'Redis runs slower',
          'User B from Company Y could receive a cached answer generated from Company X’s private documents!',
          'SSE streams stop working',
          'Vectors turn into integers',
        ],
        correctIndex: 1,
        explanation: 'Semantic similarity matches questions globally unless tenant and permission scopes isolate cache partitions.',
      },
      {
        id: 'q2',
        prompt: 'Why should RAG vector retrieval apply ACL permission filters BEFORE picking the top-K chunks?',
        options: [
          'Post-filtering after fetching top-5 can discard all 5 chunks, leaving the LLM with zero authorized context',
          'Pre-filtering disables cosine similarity',
          'LLMs prefer unauthorized chunks',
          'It eliminates SSE headers',
        ],
        correctIndex: 0,
        explanation: 'Pre-filtering ensures the top-K returned slots are filled strictly with documents the caller is allowed to read.',
      },
      {
        id: 'q3',
        prompt: 'Why is routing follow-up turns of the same conversation to the same vLLM replica beneficial?',
        options: [
          'It skips TLS verification',
          'Consistent prefix routing maximizes KV-cache reuse for long system/RAG prefixes, slashing TTFT!',
          'It disables Token-Bucket limits',
          'It halves prompt length',
        ],
        correctIndex: 1,
        explanation: 'Keeping multi-turn sessions sticky via consistent hashing allows PagedAttention/RadixAttention to reuse prefilled KV blocks.',
      },
    ],
  },
];
