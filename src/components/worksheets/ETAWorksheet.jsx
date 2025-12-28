import React, { useState, useMemo } from 'react';

export default function ETAWorksheet() {
  const [init, setInit] = useState({ name: 'Ground Fault', freq: 0.1 });
  const [barriers, setBarriers] = useState([
    { id: 1, name: 'Auto-Shutoff', p: 0.95 },
    { id: 2, name: 'Manual Override', p: 0.90 }
  ]);

  const paths = useMemo(() => {
    const r = [];
    for (let i = 0; i < Math.pow(2, barriers.length); i++) {
      let prob = init.freq, path = [];
      for (let j = 0; j < barriers.length; j++) {
        const s = (i & (1 << (barriers.length - 1 - j))) === 0;
        prob *= s ? barriers[j].p : (1 - barriers[j].p);
        path.push(s ? 'S' : 'F');
      }
      r.push({ path: path.join('→'), prob, ok: !path.includes('F') });
    }
    return r;
  }, [init, barriers]);

  const success = paths.filter(p => p.ok).reduce((s, p) => s + p.prob, 0);

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium text-slate-200">Event Tree Analysis</h3>
      <div className="flex gap-2 items-center bg-rose-900/20 border border-rose-800 rounded p-3">
        <input value={init.name} onChange={(e) => setInit({ ...init, name: e.target.value })} className="flex-1 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-sm" />
        <span className="text-xs text-slate-500">Freq:</span>
        <input type="number" step="0.01" value={init.freq} onChange={(e) => setInit({ ...init, freq: parseFloat(e.target.value) || 0.1 })} className="w-16 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-sm font-mono" />
      </div>
      <div className="flex gap-2">
        {barriers.map((b, i) => (
          <div key={b.id} className="bg-slate-800/50 rounded p-2 text-xs">
            <input value={b.name} onChange={(e) => setBarriers(barriers.map(x => x.id === b.id ? { ...x, name: e.target.value } : x))} className="w-full bg-slate-900 border border-slate-700 rounded px-1 py-0.5 mb-1" />
            <input type="number" step="0.05" value={b.p} onChange={(e) => setBarriers(barriers.map(x => x.id === b.id ? { ...x, p: parseFloat(e.target.value) || 0.5 } : x))} className="w-full bg-slate-900 border border-slate-700 rounded px-1 py-0.5 font-mono" />
          </div>
        ))}
        <button onClick={() => setBarriers([...barriers, { id: Date.now(), name: 'Barrier', p: 0.9 }])} className="px-2 bg-slate-800/30 border border-dashed border-slate-700 rounded text-slate-600">+</button>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-emerald-900/20 border border-emerald-800 rounded p-3"><div className="text-xs text-emerald-500">Success</div><div className="text-xl font-mono text-emerald-400">{(success / init.freq * 100).toFixed(2)}%</div></div>
        <div className="bg-rose-900/20 border border-rose-800 rounded p-3"><div className="text-xs text-rose-500">Failure</div><div className="text-xl font-mono text-rose-400">{((1 - success / init.freq) * 100).toFixed(2)}%</div></div>
      </div>
    </div>
  );
}
