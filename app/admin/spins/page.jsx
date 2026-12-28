'use client';

import { useEffect, useMemo, useState } from 'react';
import { adminFetch } from '../../lib/admin-auth';

const fmt = (d) =>
  d ? new Date(d).toLocaleString('en-NG', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';

const SOURCE_LABEL = { 'walk-in': 'Walk-in store', online: 'Online order' };

// Message the admin can paste into WhatsApp / read out to the customer.
function shareText(code) {
  const url = typeof window !== 'undefined' ? `${window.location.origin}` : '';
  return `Thank you for shopping at Tronixxware! Here is your Spin & Win code: ${code}\nGo to ${url}, tap the gold "Spin & Win" button, enter the code and spin to win a free gift. Everyone wins!`;
}

function CopyButton({ text, label = 'Copy' }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setDone(true);
          setTimeout(() => setDone(false), 1500);
        } catch {
          alert(text);
        }
      }}
      className="rounded-md bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-700 hover:bg-stone-200"
    >
      {done ? 'Copied ✓' : label}
    </button>
  );
}

export default function AdminSpinsPage() {
  const [passes, setPasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all'); // all | unused | won | unclaimed

  const [count, setCount] = useState(1);
  const [source, setSource] = useState('walk-in');
  const [note, setNote] = useState('');
  const [creating, setCreating] = useState(false);
  const [justMade, setJustMade] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const res = await adminFetch('/api/spin/admin');
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to load spin codes');
        setPasses(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setCreating(true);
    setError('');
    try {
      const res = await adminFetch('/api/spin/admin/passes', {
        method: 'POST',
        body: JSON.stringify({ count, source, note }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create codes');
      setJustMade(data);
      setPasses((prev) => [...data, ...prev]);
      setNote('');
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  }

  async function toggleClaimed(pass) {
    try {
      const res = await adminFetch(`/api/spin/admin/${pass._id}/claimed`, {
        method: 'PATCH',
        body: JSON.stringify({ claimed: !pass.claimed }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update');
      setPasses((prev) => prev.map((p) => (p._id === pass._id ? data : p)));
    } catch (err) {
      alert(err.message);
    }
  }

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return passes.filter((p) => {
      if (filter === 'unused' && p.spunAt) return false;
      if (filter === 'won' && !p.spunAt) return false;
      if (filter === 'unclaimed' && (!p.spunAt || p.claimed)) return false;
      if (!q) return true;
      return [p.code, p.name, p.phone, p.note, p.prizeLabel].some((v) => (v || '').toLowerCase().includes(q));
    });
  }, [passes, query, filter]);

  const stats = useMemo(() => {
    const used = passes.filter((p) => p.spunAt);
    return {
      total: passes.length,
      unused: passes.length - used.length,
      used: used.length,
      unclaimed: used.filter((p) => !p.claimed).length,
    };
  }, [passes]);

  return (
    <div>
      <h1 className="text-xl font-semibold text-stone-900">Spin &amp; Win</h1>
      <p className="mt-1 text-sm text-stone-500">
        Customers can only spin with a code you give them after they buy something. Every spin wins a prize.
      </p>

      {/* ---- make codes ---- */}
      <form onSubmit={handleCreate} className="mt-5 rounded-lg border border-stone-200 bg-white p-4">
        <h2 className="text-sm font-semibold text-stone-900">Create spin codes</h2>
        <div className="mt-3 flex flex-wrap items-end gap-3">
          <label className="text-xs font-medium uppercase tracking-widest text-stone-500">
            How many
            <input
              type="number"
              min={1}
              max={50}
              value={count}
              onChange={(e) => setCount(e.target.value)}
              className="mt-1 block w-24 rounded-md border border-stone-300 px-3 py-2 text-sm normal-case tracking-normal text-stone-900"
            />
          </label>
          <label className="text-xs font-medium uppercase tracking-widest text-stone-500">
            Bought
            <select
              value={source}
              onChange={(e) => setSource(e.target.value)}
              className="mt-1 block rounded-md border border-stone-300 px-3 py-2 text-sm normal-case tracking-normal text-stone-900"
            >
              <option value="walk-in">In the shop (walk-in)</option>
              <option value="online">Online store</option>
            </select>
          </label>
          <label className="min-w-[200px] flex-1 text-xs font-medium uppercase tracking-widest text-stone-500">
            Note (optional)
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Customer name or order, e.g. Ada - iPhone 13"
              className="mt-1 block w-full rounded-md border border-stone-300 px-3 py-2 text-sm normal-case tracking-normal text-stone-900"
            />
          </label>
          <button
            type="submit"
            disabled={creating}
            className="rounded-md bg-cyan-900 px-4 py-2 text-sm font-semibold text-white hover:bg-cyan-800 disabled:opacity-60"
          >
            {creating ? 'Creating…' : 'Create code'}
          </button>
        </div>

        {justMade.length > 0 && (
          <div className="mt-4 rounded-md border border-emerald-200 bg-emerald-50 p-3">
            <p className="text-sm font-medium text-emerald-900">
              {justMade.length === 1 ? 'New code ready' : `${justMade.length} new codes ready`} — give them to your customers:
            </p>
            <ul className="mt-2 space-y-2">
              {justMade.map((p) => (
                <li key={p._id} className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-lg font-semibold tracking-widest text-stone-900">{p.code}</span>
                  <CopyButton text={p.code} label="Copy code" />
                  <CopyButton text={shareText(p.code)} label="Copy WhatsApp message" />
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-emerald-800">Each code works once and stays valid for 30 days.</p>
          </div>
        )}
      </form>

      <p className="mt-6 text-sm text-stone-500">
        {stats.total} codes · {stats.unused} not used yet · {stats.used} spun · {stats.unclaimed} prizes waiting to be collected
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search code, name, phone or prize"
          className="w-full max-w-xs rounded-md border border-stone-300 px-3 py-2 text-sm"
        />
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="rounded-md border border-stone-300 px-3 py-2 text-sm">
          <option value="all">All codes</option>
          <option value="unused">Not used yet</option>
          <option value="won">Already spun</option>
          <option value="unclaimed">Prize not collected</option>
        </select>
      </div>

      {loading && <p className="mt-6 font-mono text-sm text-stone-400">Loading…</p>}
      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

      {!loading && (
        <div className="mt-4 overflow-x-auto rounded-lg border border-stone-200 bg-white">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-stone-200 bg-stone-50 font-mono text-xs uppercase tracking-widest text-stone-500">
              <tr>
                <th className="px-3 py-2">Code</th>
                <th className="px-3 py-2">Bought</th>
                <th className="px-3 py-2">Note</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Customer</th>
                <th className="px-3 py-2">Prize</th>
                <th className="px-3 py-2">Collected</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((p) => {
                const codeExpired = !p.spunAt && new Date(p.expiresAt) < new Date();
                const prizeExpired = p.spunAt && !p.claimed && p.prizeExpiresAt && new Date(p.prizeExpiresAt) < new Date();
                return (
                  <tr key={p._id} className="border-b border-stone-100 last:border-0">
                    <td className="px-3 py-2 font-mono font-semibold">{p.code}</td>
                    <td className="px-3 py-2 text-stone-600">{SOURCE_LABEL[p.source] || p.source}</td>
                    <td className="px-3 py-2 text-stone-600">{p.note || '—'}</td>
                    <td className="px-3 py-2">
                      {p.spunAt ? (
                        <span className="text-stone-700">Spun {fmt(p.spunAt)}</span>
                      ) : codeExpired ? (
                        <span className="text-red-600">Expired</span>
                      ) : (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">Not used</span>
                      )}
                    </td>
                    <td className="px-3 py-2">
                      {p.spunAt ? (
                        <>
                          <span className="font-medium text-stone-900">{p.name}</span>
                          <br />
                          <a href={`https://wa.me/${p.phone}`} target="_blank" rel="noopener noreferrer" className="text-cyan-700 underline">
                            {p.phone}
                          </a>
                        </>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="px-3 py-2">
                      {p.spunAt ? p.prizeLabel : '—'}
                      {prizeExpired && <span className="ml-1 text-xs text-red-600">(prize expired)</span>}
                    </td>
                    <td className="px-3 py-2">
                      {p.spunAt ? (
                        <button
                          type="button"
                          onClick={() => toggleClaimed(p)}
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            p.claimed ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                          }`}
                        >
                          {p.claimed ? 'Collected ✓' : 'Mark collected'}
                        </button>
                      ) : (
                        '—'
                      )}
                    </td>
                  </tr>
                );
              })}
              {shown.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-3 py-8 text-center text-stone-400">
                    Nothing here yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
