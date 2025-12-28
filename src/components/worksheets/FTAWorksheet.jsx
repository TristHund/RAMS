import React, { useState } from 'react';

export default function FTAWorksheet() {
  const [events, setEvents] = useState([
    { id: 'e1', name: 'Power Fail', p: 0.02 },
    { id: 'e2', name: 'Backup Fail', p: 0.02 },
    { id: 'e3', name: 'Comms Fail', p: 0.05 }
  ]);

  const gates = [
    { id: 'top', type: 'or', name: 'System Fail', children: ['g1', 'e3'] },
    { id: 'g1', type: 'and', name: 'Power Loss', children: ['e1', 'e2'] }
  ];

  const calc = (id) => {
    const e = events.find(x => x.id === id);
    if (e) return e.p;
    const g = gates.find(x => x.id === id);
    if (!g) return 0;
    const cp = g.children.map(calc);
    return g.type === 'and' ? cp.reduce((a, b) => a * b, 1) : 1 - cp.reduce((a, b) => a * (1 - b), 1);
  };

  const top = calc('top');

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium text-slate-200">Fault Tree Analysis</h3>
      <div className="bg-slate-900/50 rounded p-4 text-center">
        <div className="inline-block bg-rose-900/50 border-2 border-rose-500 rounded px-4 py-2 mb-3">
          <div className="text-rose-400">{gates[0].name}</div>
          <div className="text-sm text-rose-300">P = {(top * 100).toFixed(3)}%</div>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {events.map(e => (
          <div key={e.id} className="bg-slate-800/50 rounded p-2 text-xs">
            <input value={e.name} onChange={(ev) => setEvents(events.map(x => x.id === e.id ? { ...x, name: ev.target.value } : x))} className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 mb-1" />
            <input type="number" step="0.01" value={e.p} onChange={(ev) => setEvents(events.map(x => x.id === e.id ? { ...x, p: parseFloat(ev.target.value) || 0 } : x))} className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 font-mono" />
          </div>
        ))}
      </div>
    </div>
  );
}
