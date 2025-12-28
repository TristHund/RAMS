import React, { useState, useMemo } from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { gamma } from '../../utils/math';

export default function ReliabilityWorksheet() {
  const [model, setModel] = useState('weibull');
  const [alpha, setAlpha] = useState(0.0001);
  const [beta, setBeta] = useState(1.5);
  const [horizon, setHorizon] = useState(10000);

  const data = useMemo(() => {
    const pts = [];
    for (let i = 1; i <= 100; i++) {
      const t = (i / 100) * horizon;
      const R = model === 'exponential'
        ? Math.exp(-alpha * t)
        : Math.exp(-Math.pow(alpha * t, beta));
      pts.push({ t: Math.round(t), R });
    }
    return pts;
  }, [alpha, beta, horizon, model]);

  const mttf = model === 'exponential' ? 1/alpha : (1/alpha) * gamma(1 + 1/beta);

  return (
    <div className="space-y-4">
      <div className="flex justify-between">
        <h3 className="text-lg font-medium text-slate-200">R(t) Modeling</h3>
        <div className="flex gap-2">
          <button onClick={() => setModel('exponential')} className={`px-2 py-1 text-xs rounded ${model === 'exponential' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400'}`}>Exp</button>
          <button onClick={() => setModel('weibull')} className={`px-2 py-1 text-xs rounded ${model === 'weibull' ? 'bg-sky-600 text-white' : 'bg-slate-800 text-slate-400'}`}>Weibull</button>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="text-xs text-slate-500">α</label>
          <input type="range" min="-5" max="-3" step="0.1" value={Math.log10(alpha)} onChange={(e) => setAlpha(Math.pow(10, parseFloat(e.target.value)))} className="w-full" />
          <div className="text-xs text-slate-400 text-center">{alpha.toExponential(1)}</div>
        </div>
        {model === 'weibull' && (
          <div>
            <label className="text-xs text-slate-500">β</label>
            <input type="range" min="0.5" max="3" step="0.1" value={beta} onChange={(e) => setBeta(parseFloat(e.target.value))} className="w-full" />
            <div className="text-xs text-slate-400 text-center">{beta.toFixed(1)}</div>
          </div>
        )}
        <div>
          <label className="text-xs text-slate-500">T</label>
          <input type="range" min="1000" max="50000" step="1000" value={horizon} onChange={(e) => setHorizon(parseInt(e.target.value))} className="w-full" />
          <div className="text-xs text-slate-400 text-center">{horizon}</div>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={180}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis dataKey="t" stroke="#64748b" tick={{ fontSize: 10 }} />
          <YAxis stroke="#64748b" tick={{ fontSize: 10 }} domain={[0, 1]} tickFormatter={v => `${(v*100).toFixed(0)}%`} />
          <Tooltip contentStyle={{ backgroundColor: '#1e293b' }} formatter={v => [`${(v*100).toFixed(2)}%`]} />
          <Line type="monotone" dataKey="R" stroke="#10b981" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded p-3"><div className="text-xs text-slate-500">MTTF</div><div className="font-mono text-amber-400">{mttf.toFixed(0)} hrs</div></div>
        <div className="bg-slate-900 border border-slate-800 rounded p-3"><div className="text-xs text-slate-500">R(1yr)</div><div className="font-mono text-sky-400">{((data.find(d => d.t >= 8760)?.R || 0) * 100).toFixed(2)}%</div></div>
      </div>
    </div>
  );
}
