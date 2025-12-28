import React, { useState } from 'react';

export default function PartsCountWorksheet() {
  const [parts, setParts] = useState([
    { id: 1, name: 'MCU', qty: 2, rate: 0.5, qf: 1 },
    { id: 2, name: 'FET', qty: 8, rate: 0.02, qf: 1 }
  ]);
  const [env, setEnv] = useState(10);

  const total = parts.reduce((s, p) => s + p.qty * p.rate * p.qf * env, 0);

  return (
    <div className="space-y-4">
      <div className="flex justify-between">
        <h3 className="text-lg font-medium text-slate-200">Parts Count</h3>
        <select value={env} onChange={(e) => setEnv(parseFloat(e.target.value))} className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs">
          <option value="1">Ground</option>
          <option value="10">Space</option>
        </select>
      </div>
      <table className="w-full text-xs">
        <thead>
          <tr className="text-slate-500 border-b border-slate-800">
            <th className="text-left p-1">Part</th>
            <th className="p-1">N</th>
            <th className="p-1">λb</th>
            <th className="p-1">πQ</th>
            <th className="p-1">λ</th>
          </tr>
        </thead>
        <tbody>
          {parts.map(p => (
            <tr key={p.id} className="border-b border-slate-800/50">
              <td className="p-1"><input value={p.name} onChange={(e) => setParts(parts.map(x => x.id === p.id ? { ...x, name: e.target.value } : x))} className="w-full bg-slate-900 border border-slate-700 rounded px-1 py-0.5" /></td>
              <td className="p-1"><input type="number" value={p.qty} onChange={(e) => setParts(parts.map(x => x.id === p.id ? { ...x, qty: parseInt(e.target.value) || 1 } : x))} className="w-12 bg-slate-900 border border-slate-700 rounded px-1 py-0.5 text-center" /></td>
              <td className="p-1"><input type="number" step="0.01" value={p.rate} onChange={(e) => setParts(parts.map(x => x.id === p.id ? { ...x, rate: parseFloat(e.target.value) || 0.01 } : x))} className="w-16 bg-slate-900 border border-slate-700 rounded px-1 py-0.5 font-mono text-center" /></td>
              <td className="p-1"><input type="number" step="0.1" value={p.qf} onChange={(e) => setParts(parts.map(x => x.id === p.id ? { ...x, qf: parseFloat(e.target.value) || 1 } : x))} className="w-12 bg-slate-900 border border-slate-700 rounded px-1 py-0.5 text-center" /></td>
              <td className="p-1 font-mono text-sky-400 text-center">{(p.qty * p.rate * p.qf * env).toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <button onClick={() => setParts([...parts, { id: Date.now(), name: '', qty: 1, rate: 0.01, qf: 1 }])} className="text-xs text-slate-500">+ Add</button>
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded p-3"><div className="text-xs text-slate-500">Total λ</div><div className="font-mono text-emerald-400">{total.toFixed(2)} ×10⁻⁶/hr</div></div>
        <div className="bg-slate-900 border border-slate-800 rounded p-3"><div className="text-xs text-slate-500">MTTF</div><div className="font-mono text-amber-400">{(1000000/total).toFixed(0)} hrs</div></div>
      </div>
    </div>
  );
}
