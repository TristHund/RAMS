import React, { useState, useMemo } from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { binomial } from '../../utils/math';
import { formatNines, formatDowntime } from '../../utils/formatters';
import ExportButtons from '../ui/ExportButtons';

export default function MarkovWorksheet() {
  const [mode, setMode] = useState('single');
  const [lambda, setLambda] = useState(0.001);
  const [mu, setMu] = useState(0.1);
  const [timeHorizon, setTimeHorizon] = useState(1000);
  const [topology, setTopology] = useState('parallel');
  const [kRequired, setKRequired] = useState(2);
  const [components, setComponents] = useState([
    { id: 1, name: 'GS-1', lambda: 0.001, mu: 0.1 },
    { id: 2, name: 'GS-2', lambda: 0.001, mu: 0.1 },
    { id: 3, name: 'GS-3', lambda: 0.0015, mu: 0.08 },
  ]);

  const calcA = (l, m) => m / (l + m);
  const calcU = (l, m) => l / (l + m);
  const calcAtTime = (t, l, m) => {
    const Ass = calcA(l, m);
    return Ass + (1 - Ass) * Math.exp(-(l + m) * t);
  };

  const calcSystemA = (comps, topo, k) => {
    if (topo === 'series') return comps.reduce((acc, c) => acc * calcA(c.lambda, c.mu), 1);
    if (topo === 'parallel') return 1 - comps.reduce((acc, c) => acc * calcU(c.lambda, c.mu), 1);
    const n = comps.length;
    const avgA = comps.reduce((acc, c) => acc + calcA(c.lambda, c.mu), 0) / n;
    let sum = 0;
    for (let i = k; i <= n; i++) sum += binomial(n, i) * Math.pow(avgA, i) * Math.pow(1 - avgA, n - i);
    return sum;
  };

  const A = calcA(lambda, mu);
  const U = calcU(lambda, mu);
  const MTBF = 1 / lambda;
  const MTTR = 1 / mu;
  const systemA = calcSystemA(components, topology, kRequired);

  const timeData = useMemo(() => {
    const pts = [];
    for (let i = 0; i <= 100; i++) {
      const t = (i / 100) * timeHorizon;
      pts.push({
        t: Math.round(t),
        A: mode === 'single' ? calcAtTime(t, lambda, mu) : systemA,
        Ass: mode === 'single' ? A : systemA
      });
    }
    return pts;
  }, [lambda, mu, timeHorizon, mode, A, systemA]);

  const addComp = () => setComponents([...components, {
    id: Math.max(...components.map(c => c.id), 0) + 1,
    name: `GS-${components.length + 1}`,
    lambda: 0.001,
    mu: 0.1
  }]);

  const updateComp = (id, f, v) => setComponents(components.map(c => c.id === id ? { ...c, [f]: v } : c));
  const removeComp = (id) => { if (components.length > 1) setComponents(components.filter(c => c.id !== id)); };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium text-slate-200">Availability / Markov</h3>
        <ExportButtons
          data={timeData}
          filename="availability"
          csvHeaders={['t', 'A', 'Ass']}
          jsonData={{ lambda, mu, MTBF, MTTR, availability: mode === 'single' ? A : systemA }}
        />
      </div>

      <div className="flex gap-2">
        <button onClick={() => setMode('single')} className={`px-3 py-1.5 text-xs rounded font-medium ${mode === 'single' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400'}`}>Single</button>
        <button onClick={() => setMode('system')} className={`px-3 py-1.5 text-xs rounded font-medium ${mode === 'system' ? 'bg-sky-600 text-white' : 'bg-slate-800 text-slate-400'}`}>System</button>
      </div>

      {mode === 'single' ? (
        <>
          <div className="bg-slate-900/50 rounded-lg p-4 flex items-center justify-center gap-8">
            <div className="w-16 h-16 rounded-full bg-emerald-900/50 border-2 border-emerald-500 flex items-center justify-center text-emerald-400 text-sm">UP<br/>{(A*100).toFixed(1)}%</div>
            <div className="text-xs text-slate-500">λ={lambda} →<br/>← μ={mu}</div>
            <div className="w-16 h-16 rounded-full bg-rose-900/50 border-2 border-rose-500 flex items-center justify-center text-rose-400 text-sm">DOWN<br/>{(U*100).toFixed(1)}%</div>
          </div>
          <div className="grid grid-cols-4 gap-3">
            <div className="bg-slate-900 border border-slate-800 rounded p-3">
              <div className="text-xs text-slate-500">λ (failure)</div>
              <input type="range" min="-5" max="-1" step="0.1" value={Math.log10(lambda)} onChange={(e) => setLambda(Math.pow(10, parseFloat(e.target.value)))} className="w-full" />
              <div className="text-xs font-mono text-rose-400">{lambda}</div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded p-3">
              <div className="text-xs text-slate-500">μ (recovery)</div>
              <input type="range" min="-3" max="1" step="0.1" value={Math.log10(mu)} onChange={(e) => setMu(Math.pow(10, parseFloat(e.target.value)))} className="w-full" />
              <div className="text-xs font-mono text-emerald-400">{mu}</div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded p-3"><div className="text-xs text-slate-500">MTBF</div><div className="font-mono text-amber-400">{MTBF.toFixed(0)}h</div></div>
            <div className="bg-slate-900 border border-slate-800 rounded p-3"><div className="text-xs text-slate-500">MTTR</div><div className="font-mono text-sky-400">{MTTR.toFixed(1)}h</div></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-emerald-900/20 border border-emerald-800 rounded p-4"><div className="text-xs text-emerald-500">Availability</div><div className="text-2xl font-mono text-emerald-400">{(A*100).toFixed(4)}%</div><div className="text-xs text-emerald-600">{formatNines(A)}</div></div>
            <div className="bg-rose-900/20 border border-rose-800 rounded p-4"><div className="text-xs text-rose-500">Unavailability</div><div className="text-2xl font-mono text-rose-400">{(U*100).toFixed(4)}%</div><div className="text-xs text-rose-600">{formatDowntime(U)}</div></div>
          </div>
        </>
      ) : (
        <>
          <div className="flex gap-2">
            {['series', 'parallel', 'kofn'].map(t => (
              <button key={t} onClick={() => setTopology(t)} className={`px-3 py-1 text-xs rounded ${topology === t ? (t === 'series' ? 'bg-rose-600' : t === 'parallel' ? 'bg-emerald-600' : 'bg-amber-600') + ' text-white' : 'bg-slate-800 text-slate-400'}`}>
                {t === 'kofn' ? 'k-of-n' : t}
              </button>
            ))}
            {topology === 'kofn' && <input type="number" min="1" max={components.length} value={kRequired} onChange={(e) => setKRequired(parseInt(e.target.value) || 1)} className="w-16 bg-slate-900 border border-slate-700 rounded px-2 text-xs" />}
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-3 space-y-2">
            {components.map(c => (
              <div key={c.id} className="flex items-center gap-2 text-xs">
                <input value={c.name} onChange={(e) => updateComp(c.id, 'name', e.target.value)} className="w-16 bg-slate-800 border border-slate-700 rounded px-2 py-1" />
                <span className="text-slate-500">λ:</span><input type="number" step="0.0001" value={c.lambda} onChange={(e) => updateComp(c.id, 'lambda', parseFloat(e.target.value) || 0.001)} className="w-20 bg-slate-800 border border-slate-700 rounded px-2 py-1 font-mono" />
                <span className="text-slate-500">μ:</span><input type="number" step="0.01" value={c.mu} onChange={(e) => updateComp(c.id, 'mu', parseFloat(e.target.value) || 0.1)} className="w-16 bg-slate-800 border border-slate-700 rounded px-2 py-1 font-mono" />
                <span className="text-emerald-400 font-mono">{(calcA(c.lambda, c.mu) * 100).toFixed(2)}%</span>
                {components.length > 1 && <button onClick={() => removeComp(c.id)} className="text-slate-600 hover:text-rose-400">✕</button>}
              </div>
            ))}
            <button onClick={addComp} className="text-xs text-slate-500 hover:text-slate-300">+ Add</button>
          </div>
          <div className="bg-emerald-900/20 border border-emerald-800 rounded p-4">
            <div className="text-xs text-emerald-500">System Availability ({topology})</div>
            <div className="text-2xl font-mono text-emerald-400">{(systemA * 100).toFixed(4)}%</div>
            <div className="text-xs text-emerald-600">{formatNines(systemA)} • {formatDowntime(1 - systemA)}</div>
          </div>
        </>
      )}
    </div>
  );
}
