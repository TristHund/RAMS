import React, { useState } from 'react';

export default function PartsStressWorksheet() {
  const [parts, setParts] = useState([
    { id: 1, name: 'CPU', qty: 1, rate: 0.5, temp: 60, vr: 0.7, qual: 'B' }
  ]);
  const [env, setEnv] = useState(10);

  const qf = { S: 0.25, B: 1, R: 0.5, P: 1 };
  const piT = (t) => Math.exp(0.7 / 8.617e-5 * (1/298 - 1/(t + 273)));
  const piV = (r) => {
    if (r <= 0.3) return 0.1;
    if (r <= 0.5) return 0.3 + (r - 0.3) * 2;
    if (r <= 0.7) return 0.7 + (r - 0.5) * 1.5;
    return 1 + (r - 0.7) * 3;
  };

  const total = parts.reduce((s, p) => s + p.qty * p.rate * piT(p.temp) * piV(p.vr) * (qf[p.qual] || 1) * env, 0);

  return (
    <div className="space-y-4">
      <div className="flex justify-between">
        <h3 className="text-lg font-medium text-slate-200">Parts Stress</h3>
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
            <th className="p-1">T°C</th>
            <th className="p-1">V%</th>
            <th className="p-1">Q</th>
            <th className="p-1 text-emerald-500">λ</th>
          </tr>
        </thead>
        <tbody>
          {parts.map(p => (
            <tr key={p.id} className="border-b border-slate-800/50">
              <td className="p-1"><input value={p.name} onChange={(e) => setParts(parts.map(x => x.id === p.id ? { ...x, name: e.target.value } : x))} className="w-16 bg-slate-900 border border-slate-700 rounded px-1 py-0.5" /></td>
              <td className="p-1"><input type="number" value={p.qty} onChange={(e) => setParts(parts.map(x => x.id === p.id ? { ...x, qty: parseInt(e.target.value) || 1 } : x))} className="w-10 bg-slate-900 border border-slate-700 rounded px-1 py-0.5 text-center" /></td>
              <td className="p-1"><input type="number" step="0.01" value={p.rate} onChange={(e) => setParts(parts.map(x => x.id === p.id ? { ...x, rate: parseFloat(e.target.value) || 0.01 } : x))} className="w-14 bg-slate-900 border border-slate-700 rounded px-1 py-0.5 font-mono text-center" /></td>
              <td className="p-1"><input type="number" value={p.temp} onChange={(e) => setParts(parts.map(x => x.id === p.id ? { ...x, temp: parseInt(e.target.value) || 25 } : x))} className="w-12 bg-slate-900 border border-slate-700 rounded px-1 py-0.5 text-center" /></td>
              <td className="p-1"><input type="number" step="0.1" value={p.vr} onChange={(e) => setParts(parts.map(x => x.id === p.id ? { ...x, vr: parseFloat(e.target.value) || 0.5 } : x))} className="w-12 bg-slate-900 border border-slate-700 rounded px-1 py-0.5 text-center" /></td>
              <td className="p-1"><select value={p.qual} onChange={(e) => setParts(parts.map(x => x.id === p.id ? { ...x, qual: e.target.value } : x))} className="bg-slate-900 border border-slate-700 rounded px-1 py-0.5"><option>S</option><option>B</option><option>R</option><option>P</option></select></td>
              <td className="p-1 font-mono text-emerald-400 text-center">{(p.qty * p.rate * piT(p.temp) * piV(p.vr) * (qf[p.qual] || 1) * env).toFixed(1)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <button onClick={() => setParts([...parts, { id: Date.now(), name: '', qty: 1, rate: 0.01, temp: 50, vr: 0.5, qual: 'B' }])} className="text-xs text-slate-500">+ Add</button>
      <div className="bg-slate-900 border border-slate-800 rounded p-3 text-center">
        <span className="text-slate-500">λ = </span><span className="font-mono text-emerald-400">{total.toFixed(2)}</span><span className="text-slate-500"> ×10⁻⁶/hr</span>
        <span className="mx-4 text-slate-700">|</span>
        <span className="text-slate-500">MTTF = </span><span className="font-mono text-amber-400">{(1000000/total).toFixed(0)}</span><span className="text-slate-500"> hrs</span>
      </div>
    </div>
  );
}
