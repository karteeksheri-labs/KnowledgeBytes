import React, { useState } from 'react';
import { LabShell } from '@/components/lab/LabShell';
import { TopologyCanvas } from '@/components/lab/TopologyCanvas';
import { useLearning } from '@/context/LearningContext';
import type { ConceptLesson } from '@/types/course';
import { Bell, Radio, Send, Wifi, WifiOff } from 'lucide-react';

interface ChatMsg {
  id: number;
  text: string;
  deliveredVia: 'WebSocket' | 'Polling' | 'Offline Push';
}

export const ChatSystemLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [transport, setTransport] = useState<'websocket' | 'polling'>('websocket');
  const [bobOnline, setBobOnline] = useState(true);
  const [draft, setDraft] = useState('Hey Bob, ready for the architecture review?');
  const [inbox, setInbox] = useState<ChatMsg[]>([]);
  const [offlineQueue, setOfflineQueue] = useState<string[]>([]);
  const [emptyPolls, setEmptyPolls] = useState(0);
  const [pushCount, setPushCount] = useState(0);
  const [statusText, setStatusText] = useState(
    'Alice is on Chat Server A, Bob is on Chat Server B. Send a message or toggle Bob Offline!'
  );

  const sendMessage = () => {
    if (!draft.trim()) return;
    if (!bobOnline) {
      setOfflineQueue((q) => [...q, draft]);
      setPushCount((p) => p + 1);
      completeExperiment(lesson.slug, 'exp-chat-3');
      setStatusText(
        `Bob is OFFLINE (Presence TTL expired) → Persisted to ScyllaDB & triggered APNs/FCM Push Notification!`
      );
      return;
    }

    if (transport === 'websocket') {
      setInbox((prev) => [{ id: Date.now(), text: draft, deliveredVia: 'WebSocket' }, ...prev]);
      completeExperiment(lesson.slug, 'exp-chat-2');
      setStatusText(
        'Server A → Persisted Message → Redis Pub/Sub → Server B → Pushed to Bob in 18ms via WebSocket!'
      );
    } else {
      setEmptyPolls((p) => p + 4);
      setInbox((prev) => [{ id: Date.now(), text: draft, deliveredVia: 'Polling' }, ...prev]);
      completeExperiment(lesson.slug, 'exp-chat-1');
      setStatusText(
        'HTTP Polling: Wasted 4 empty GET /messages polls before Bob picked up message (up to 2,000ms lag).'
      );
    }
  };

  const toggleBobOnline = () => {
    const next = !bobOnline;
    setBobOnline(next);
    if (next && offlineQueue.length > 0) {
      const synced = offlineQueue.map((text, idx) => ({
        id: Date.now() + idx,
        text,
        deliveredVia: 'Offline Push' as const,
      }));
      setInbox((prev) => [...synced, ...prev]);
      setOfflineQueue([]);
      setStatusText(
        `Bob reconnected! Heartbeat refreshed Presence TTL and synced ${synced.length} missed message(s) by cursor ID.`
      );
    } else {
      setStatusText(next ? 'Bob came ONLINE on Chat Server B.' : 'Bob went OFFLINE (tunnel / closed app).');
    }
  };

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="Real-Time Chat & Presence Routing Simulator"
      subtitle="Trace cross-server WebSocket pub/sub routing, polling overhead, and offline push fallback"
      experiments={lesson.experiments}
      presets={[
        { id: 'websocket', label: 'WebSocket (Persistent)' },
        { id: 'polling', label: 'Short Polling (2s)' },
      ]}
      activePreset={transport}
      onSelectPreset={(id) => setTransport(id as 'websocket' | 'polling')}
      onReset={() => {
        setBobOnline(true);
        setInbox([]);
        setOfflineQueue([]);
        setEmptyPolls(0);
        setPushCount(0);
      }}
      statusText={statusText}
      telemetry={[
        { label: 'Delivery Latency', value: transport === 'websocket' ? '18 ms' : '~1,200 ms', tone: transport === 'websocket' ? 'good' : 'warn' },
        { label: 'Bob Presence', value: bobOnline ? 'ONLINE' : 'OFFLINE', tone: bobOnline ? 'good' : 'warn' },
        { label: 'Wasted Empty Polls', value: String(emptyPolls), tone: emptyPolls > 0 ? 'warn' : 'good' },
        { label: 'Offline Push Alerts', value: String(pushCount) },
      ]}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="flex-1 min-w-[200px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs"
            aria-label="Message from Alice"
          />
          <button
            type="button"
            onClick={sendMessage}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 py-1.5 text-xs font-bold text-white cursor-pointer"
          >
            <Send className="h-3.5 w-3.5" /> Alice Sends
          </button>
          <button
            type="button"
            onClick={toggleBobOnline}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              bobOnline
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                : 'border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-400'
            }`}
          >
            {bobOnline ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
            Bob: {bobOnline ? 'Online' : 'Offline'}
          </button>
        </div>

        <TopologyCanvas
          height={165}
          viewBoxHeight={165}
          ariaLabel="Real-time chat server routing and offline push topology"
          nodes={[
            { id: 'alice', x: 95, y: 82, label: 'Alice (Server A)', sublabel: transport, status: 'healthy' },
            { id: 'pubsub', x: 340, y: 46, label: 'Redis Pub/Sub', sublabel: 'Session Registry', status: 'accent' },
            {
              id: 'bob',
              x: 610,
              y: 46,
              label: 'Bob (Server B)',
              sublabel: bobOnline ? 'Socket Open' : 'OFFLINE',
              status: bobOnline ? 'healthy' : 'offline',
            },
            {
              id: 'push',
              x: 610,
              y: 126,
              label: 'APNs / FCM Push',
              sublabel: `${pushCount} alerts sent`,
              status: !bobOnline ? 'warn' : 'accent',
            },
          ]}
          edges={[
            { from: 'alice', to: 'pubsub', active: true, label: 'Publish' },
            {
              from: 'pubsub',
              to: 'bob',
              active: bobOnline,
              dashed: !bobOnline,
              tone: bobOnline ? 'success' : 'error',
            },
            {
              from: 'alice',
              to: 'push',
              active: !bobOnline,
              dashed: bobOnline,
              tone: !bobOnline ? 'warn' : 'normal',
            },
          ]}
        />

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-blue-500/40 bg-[var(--bg-surface)] p-3.5">
            <div className="text-xs font-bold">Chat Server A (Alice)</div>
            <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
              Maintains Alice’s socket, persists to ScyllaDB, publishes to Redis Pub/Sub.
            </p>
          </div>
          <div className="rounded-xl border border-indigo-500/40 bg-[var(--bg-surface)] p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-bold">
              <Radio className="h-3.5 w-3.5 text-indigo-500" /> Session Registry &amp; Push
            </div>
            <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
              {bobOnline
                ? 'Routes user:bob → Chat Server B.'
                : `Bob offline (${offlineQueue.length} queued). Routing to Push Queue.`}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
            <div className="flex items-center justify-between text-xs font-bold">
              <span>Bob’s Inbox (Server B)</span>
              {!bobOnline && <Bell className="h-3.5 w-3.5 text-amber-500" />}
            </div>
            <div className="mt-2 space-y-1 max-h-24 overflow-y-auto">
              {inbox.length === 0 ? (
                <span className="text-[11px] text-[var(--text-muted)]">No messages received yet.</span>
              ) : (
                inbox.slice(0, 4).map((m) => (
                  <div
                    key={m.id}
                    className="rounded bg-[var(--bg-elevated)] px-2 py-1 text-[11px] flex justify-between gap-2"
                  >
                    <span className="truncate">{m.text}</span>
                    <span className="font-mono text-[10px] text-[var(--accent-primary)] shrink-0">
                      {m.deliveredVia}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </LabShell>
  );
};
