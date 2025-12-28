import React, { useState } from 'react';

export default function FMEAWorksheet({ isFMECA }) {
  const [items, setItems] = useState([
    { id: 1, component: 'Antenna Motor', failureMode: 'Stall', effect: 'Loss of tracking', cause: 'Bearing wear', severity: 8, occurrence: 4, detection: 5 },
    { id: 2, component: 'LNA', failureMode: 'Degradation', effect: 'SNR loss', cause: 'Temperature cycling', severity: 6, occurrence: 5, detection: 3 },
  ]);

  const addItem = () => setItems([...items, {
    id: Math.max(...items.map(i => i.id), 0) + 1,
    component: '',
    failureMode: '',
    effect: '',
    cause: '',
    severity: 5,
    occurrence: 5,
    detection: 5
  }]);

  const updateItem = (id, f, v) => setItems(items.map(i => i.id === id ? { ...i, [f]: v } : i));
  const removeItem = (id) => { if (items.length > 1) setItems(items.filter(i => i.id !== id)); };

  const sorted = [...items].sort((a, b) => (b.severity * b.occurrence * b.detection) - (a.severity * a.occurrence * a.detection));
  const getColor = (rpn) => {
    if (rpn >= 200) return '#ef4444';
    if (rpn >= 100) return '#f59e0b';
    if (rpn >= 50) return '#eab308';
    return '#22c55e';
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between">
        <h3 className="text-lg font-medium text-slate-200">{isFMECA ? 'FMECA' : 'FMEA'}</h3>
        <button onClick={addItem} className="px-2 py-1 text-xs bg-slate-800 rounded border border-slate-700 text-slate-400">+</button>
      </div>
      <table className="w-full text-xs">
        <thead>
          <tr className="text-slate-500 border-b border-slate-800">
            <th className="text-left p-1">Component</th>
            <th className="text-left p-1">Mode</th>
            <th className="text-left p-1">Effect</th>
            <th className="text-left p-1">Cause</th>
            {isFMECA && (
              <>
                <th className="p-1">S</th>
                <th className="p-1">O</th>
                <th className="p-1">D</th>
                <th className="p-1">RPN</th>
              </>
            )}
            <th></th>
          </tr>
        </thead>
        <tbody>
          {(isFMECA ? sorted : items).map(i => (
            <tr key={i.id} className="border-b border-slate-800/50">
              <td className="p-1"><input value={i.component} onChange={(e) => updateItem(i.id, 'component', e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded px-1 py-0.5" /></td>
              <td className="p-1"><input value={i.failureMode} onChange={(e) => updateItem(i.id, 'failureMode', e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded px-1 py-0.5" /></td>
              <td className="p-1"><input value={i.effect} onChange={(e) => updateItem(i.id, 'effect', e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded px-1 py-0.5" /></td>
              <td className="p-1"><input value={i.cause} onChange={(e) => updateItem(i.id, 'cause', e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded px-1 py-0.5" /></td>
              {isFMECA && (
                <>
                  <td className="p-1"><input type="number" min="1" max="10" value={i.severity} onChange={(e) => updateItem(i.id, 'severity', parseInt(e.target.value) || 1)} className="w-10 bg-slate-900 border border-slate-700 rounded px-1 py-0.5 text-center" /></td>
                  <td className="p-1"><input type="number" min="1" max="10" value={i.occurrence} onChange={(e) => updateItem(i.id, 'occurrence', parseInt(e.target.value) || 1)} className="w-10 bg-slate-900 border border-slate-700 rounded px-1 py-0.5 text-center" /></td>
                  <td className="p-1"><input type="number" min="1" max="10" value={i.detection} onChange={(e) => updateItem(i.id, 'detection', parseInt(e.target.value) || 1)} className="w-10 bg-slate-900 border border-slate-700 rounded px-1 py-0.5 text-center" /></td>
                  <td className="p-1 font-mono font-bold text-center" style={{ color: getColor(i.severity * i.occurrence * i.detection) }}>{i.severity * i.occurrence * i.detection}</td>
                </>
              )}
              <td className="p-1"><button onClick={() => removeItem(i.id)} className="text-slate-600 hover:text-rose-400">✕</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
