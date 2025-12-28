import React, { useState, useMemo } from 'react';
import { ResponsiveContainer, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { formatCurrency } from '../../utils/formatters';
import ExportButtons from '../ui/ExportButtons';

export default function MaintenanceWorksheet() {
  const [mode, setMode] = useState('equipment'); // 'equipment', 'software', 'lifecycle', 'downtime'

  // Equipment Maintenance Cost: MC = PMC + CMC + SPIC
  const [equipParams, setEquipParams] = useState({
    // Preventive Maintenance: PMC = (ST_pm + TT_pm) × UH × R / SI_pm
    stPm: 2,        // Scheduled time for PM (hours)
    ttPm: 1,        // Travel time for PM (hours)
    siPm: 720,      // PM interval (hours) - monthly
    uh: 8760,       // Usage hours per year
    rPm: 75,        // Engineer rate including parts (€/hr)

    // Corrective Maintenance: CMC = (SOH × LC × MTTR) / MTBF
    soh: 8760,      // Scheduled operating hours
    lc: 85,         // Labor cost per hour (€)
    mttr: 4,        // Mean time to repair (hours)
    mtbf: 2000,     // Mean time between failures (hours)

    // Spare Parts Inventory
    spic: 5000,     // Annual spare parts cost (€)
  });

  // Software Maintenance: C_SM = 3nC / α
  const [softParams, setSoftParams] = useState({
    n: 500,         // Instructions changed per month
    c: 8000,        // Labor cost per man-month (€)
    alpha: 250,     // Difficulty (100=hard, 250=medium, 500=easy)
  });

  // Lifecycle Cost: C_om = C_lo + C_d + C_lm + C_lmn
  const [lifecycleParams, setLifecycleParams] = useState({
    cLo: 50000,     // Life cycle operations cost (€)
    cD: 5000,       // Disposal/phase-out cost (€)
    cLm: 15000,     // Life cycle modifications cost (€)
    cLmn: 30000,    // Life cycle maintenance cost (€)
  });

  // Mean System Downtime: M̄ = (m(td)×MTTR + (td/Tp)×MPMT) / (m(td) + td/Tp)
  const [downtimeParams, setDowntimeParams] = useState({
    td: 43800,      // System design life (hours) - 5 years
    tp: 720,        // Time between PMs (hours)
    mttr: 4,        // Mean time to repair (hours)
    mpmt: 1,        // Mean preventive maintenance time (hours)
    mtbf: 2000,     // MTBF for calculating m(td)
  });

  // Calculate equipment maintenance costs
  const pmc = ((equipParams.stPm + equipParams.ttPm) * equipParams.uh * equipParams.rPm) / equipParams.siPm;
  const cmc = (equipParams.soh * equipParams.lc * equipParams.mttr) / equipParams.mtbf;
  const mc = pmc + cmc + equipParams.spic;

  // Calculate software maintenance cost (monthly)
  const cSm = (3 * softParams.n * softParams.c) / softParams.alpha;

  // Calculate lifecycle cost
  const cOm = lifecycleParams.cLo + lifecycleParams.cD + lifecycleParams.cLm + lifecycleParams.cLmn;

  // Calculate mean system downtime
  const mtd = downtimeParams.td / downtimeParams.mtbf; // Expected failures
  const numPms = downtimeParams.td / downtimeParams.tp;
  const mBar = (mtd * downtimeParams.mttr + numPms * downtimeParams.mpmt) / (mtd + numPms);

  // Cost breakdown over time
  const yearlyData = useMemo(() => {
    const data = [];
    for (let year = 1; year <= 10; year++) {
      const pmCost = pmc * year;
      const cmCost = cmc * year;
      const spareCost = equipParams.spic * year;
      const swCost = cSm * 12 * year;
      data.push({
        year,
        PM: pmCost,
        CM: cmCost,
        Spares: spareCost,
        Software: swCost,
        Total: pmCost + cmCost + spareCost + swCost
      });
    }
    return data;
  }, [pmc, cmc, equipParams.spic, cSm]);

  const pieData = [
    { name: 'Preventive (PMC)', value: pmc, color: '#10b981' },
    { name: 'Corrective (CMC)', value: cmc, color: '#f43f5e' },
    { name: 'Spare Parts (SPIC)', value: equipParams.spic, color: '#0ea5e9' },
  ];

  const exportData = {
    equipment: { pmc, cmc, spic: equipParams.spic, total: mc },
    software: { monthly: cSm, annual: cSm * 12 },
    lifecycle: { ...lifecycleParams, total: cOm },
    downtime: { ...downtimeParams, meanDowntime: mBar, expectedFailures: mtd }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium text-slate-200">Maintenance Cost Models</h3>
        <ExportButtons
          data={yearlyData}
          filename="maintenance_costs"
          csvHeaders={['year', 'PM', 'CM', 'Spares', 'Software', 'Total']}
          jsonData={exportData}
        />
      </div>

      {/* Mode Tabs */}
      <div className="flex gap-2 flex-wrap">
        {[
          { id: 'equipment', name: 'Equipment MC', color: '#10b981' },
          { id: 'software', name: 'Software MC', color: '#8b5cf6' },
          { id: 'lifecycle', name: 'Lifecycle Cost', color: '#f59e0b' },
          { id: 'downtime', name: 'Mean Downtime', color: '#f43f5e' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setMode(tab.id)}
            className={`px-3 py-1.5 rounded text-xs font-medium transition-all ${mode === tab.id ? 'text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
            style={mode === tab.id ? { backgroundColor: tab.color } : {}}
          >
            {tab.name}
          </button>
        ))}
      </div>

      {mode === 'equipment' && (
        <>
          {/* Formula */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-3">
            <div className="text-xs text-slate-400 mb-2">MC = PMC + CMC + SPIC</div>
            <div className="grid grid-cols-3 gap-4 text-xs text-slate-500">
              <div>PMC = (ST<sub>pm</sub> + TT<sub>pm</sub>) × UH × R / SI<sub>pm</sub></div>
              <div>CMC = (SOH × LC × MTTR) / MTBF</div>
              <div>SPIC = Annual spare parts cost</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Preventive Maintenance */}
            <div className="bg-emerald-900/20 border border-emerald-800 rounded-lg p-4">
              <h4 className="text-sm text-emerald-400 mb-3">Preventive Maintenance (PMC)</h4>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="text-slate-500">PM Work Time (hrs)</label>
                  <input type="number" value={equipParams.stPm} onChange={(e) => setEquipParams({...equipParams, stPm: parseFloat(e.target.value) || 0})} className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 mt-1" />
                </div>
                <div>
                  <label className="text-slate-500">Travel Time (hrs)</label>
                  <input type="number" value={equipParams.ttPm} onChange={(e) => setEquipParams({...equipParams, ttPm: parseFloat(e.target.value) || 0})} className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 mt-1" />
                </div>
                <div>
                  <label className="text-slate-500">PM Interval (hrs)</label>
                  <input type="number" value={equipParams.siPm} onChange={(e) => setEquipParams({...equipParams, siPm: parseFloat(e.target.value) || 1})} className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 mt-1" />
                </div>
                <div>
                  <label className="text-slate-500">Usage Hours/yr</label>
                  <input type="number" value={equipParams.uh} onChange={(e) => setEquipParams({...equipParams, uh: parseFloat(e.target.value) || 0})} className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 mt-1" />
                </div>
                <div className="col-span-2">
                  <label className="text-slate-500">Engineer Rate incl. parts (€/hr)</label>
                  <input type="number" value={equipParams.rPm} onChange={(e) => setEquipParams({...equipParams, rPm: parseFloat(e.target.value) || 0})} className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 mt-1" />
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-emerald-800">
                <span className="text-slate-500">PMC = </span>
                <span className="text-emerald-400 font-mono text-lg">{formatCurrency(pmc)}</span>
                <span className="text-slate-500">/year</span>
              </div>
            </div>

            {/* Corrective Maintenance */}
            <div className="bg-rose-900/20 border border-rose-800 rounded-lg p-4">
              <h4 className="text-sm text-rose-400 mb-3">Corrective Maintenance (CMC)</h4>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="text-slate-500">Operating Hours (SOH)</label>
                  <input type="number" value={equipParams.soh} onChange={(e) => setEquipParams({...equipParams, soh: parseFloat(e.target.value) || 0})} className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 mt-1" />
                </div>
                <div>
                  <label className="text-slate-500">Labor Cost (€/hr)</label>
                  <input type="number" value={equipParams.lc} onChange={(e) => setEquipParams({...equipParams, lc: parseFloat(e.target.value) || 0})} className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 mt-1" />
                </div>
                <div>
                  <label className="text-slate-500">MTTR (hrs)</label>
                  <input type="number" value={equipParams.mttr} onChange={(e) => setEquipParams({...equipParams, mttr: parseFloat(e.target.value) || 0})} className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 mt-1" />
                </div>
                <div>
                  <label className="text-slate-500">MTBF (hrs)</label>
                  <input type="number" value={equipParams.mtbf} onChange={(e) => setEquipParams({...equipParams, mtbf: parseFloat(e.target.value) || 1})} className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 mt-1" />
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-rose-800">
                <span className="text-slate-500">CMC = </span>
                <span className="text-rose-400 font-mono text-lg">{formatCurrency(cmc)}</span>
                <span className="text-slate-500">/year</span>
              </div>
            </div>
          </div>

          {/* Spare Parts */}
          <div className="bg-sky-900/20 border border-sky-800 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm text-sky-400">Spare Parts Inventory (SPIC)</h4>
                <span className="text-xs text-slate-500">Annual spare parts and consumables budget</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-slate-500">€</span>
                <input type="number" value={equipParams.spic} onChange={(e) => setEquipParams({...equipParams, spic: parseFloat(e.target.value) || 0})} className="w-32 bg-slate-900 border border-slate-700 rounded px-3 py-2 text-lg font-mono" />
                <span className="text-slate-500">/year</span>
              </div>
            </div>
          </div>

          {/* Total & Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
              <div className="text-xs text-slate-500 mb-2">Total Maintenance Cost (Annual)</div>
              <div className="text-3xl font-mono text-amber-400">{formatCurrency(mc)}</div>
              <div className="text-xs text-slate-600 mt-1">= PMC + CMC + SPIC</div>
              <div className="mt-4 space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-emerald-400">Preventive</span>
                  <span className="font-mono">{formatCurrency(pmc)} ({(pmc/mc*100).toFixed(1)}%)</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-rose-400">Corrective</span>
                  <span className="font-mono">{formatCurrency(cmc)} ({(cmc/mc*100).toFixed(1)}%)</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-sky-400">Spare Parts</span>
                  <span className="font-mono">{formatCurrency(equipParams.spic)} ({(equipParams.spic/mc*100).toFixed(1)}%)</span>
                </div>
              </div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
              <div className="text-xs text-slate-500 mb-2">Cost Distribution</div>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={40} outerRadius={60} paddingAngle={2}>
                    {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip formatter={(v) => formatCurrency(v)} contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 10-Year Projection */}
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
            <div className="text-xs text-slate-500 mb-2">10-Year Cumulative Cost</div>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={yearlyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="year" stroke="#64748b" tick={{ fontSize: 10 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 10 }} tickFormatter={(v) => `€${(v/1000).toFixed(0)}K`} />
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155' }} formatter={(v) => formatCurrency(v)} />
                <Area type="monotone" dataKey="PM" stackId="1" stroke="#10b981" fill="#10b981" fillOpacity={0.6} name="Preventive" />
                <Area type="monotone" dataKey="CM" stackId="1" stroke="#f43f5e" fill="#f43f5e" fillOpacity={0.6} name="Corrective" />
                <Area type="monotone" dataKey="Spares" stackId="1" stroke="#0ea5e9" fill="#0ea5e9" fillOpacity={0.6} name="Spares" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </>
      )}

      {mode === 'software' && (
        <>
          <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-3">
            <div className="text-xs text-slate-400 mb-1">Software Maintenance Cost Estimation</div>
            <div className="text-sm text-slate-500 font-mono">C<sub>SM</sub> = 3nC / α</div>
          </div>

          <div className="bg-purple-900/20 border border-purple-800 rounded-lg p-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-slate-500 mb-1">Instructions changed/month (n)</label>
                <input type="number" value={softParams.n} onChange={(e) => setSoftParams({...softParams, n: parseFloat(e.target.value) || 0})} className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2" />
                <div className="text-xs text-slate-600 mt-1">Lines of code modified</div>
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Labor cost/man-month (C)</label>
                <div className="flex items-center">
                  <span className="text-slate-500 mr-1">€</span>
                  <input type="number" value={softParams.c} onChange={(e) => setSoftParams({...softParams, c: parseFloat(e.target.value) || 0})} className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2" />
                </div>
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Difficulty constant (α)</label>
                <select value={softParams.alpha} onChange={(e) => setSoftParams({...softParams, alpha: parseInt(e.target.value)})} className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2">
                  <option value={100}>100 - Hard (complex systems)</option>
                  <option value={250}>250 - Medium</option>
                  <option value={500}>500 - Easy (simple changes)</option>
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
              <div className="text-xs text-slate-500 mb-1">Monthly Software Maintenance</div>
              <div className="text-2xl font-mono text-purple-400">{formatCurrency(cSm)}</div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
              <div className="text-xs text-slate-500 mb-1">Annual Software Maintenance</div>
              <div className="text-2xl font-mono text-purple-400">{formatCurrency(cSm * 12)}</div>
            </div>
          </div>

          {/* Sensitivity chart */}
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
            <div className="text-xs text-slate-500 mb-2">Cost vs Difficulty Level</div>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={[
                { difficulty: 'Hard (α=100)', cost: (3 * softParams.n * softParams.c) / 100 },
                { difficulty: 'Medium (α=250)', cost: (3 * softParams.n * softParams.c) / 250 },
                { difficulty: 'Easy (α=500)', cost: (3 * softParams.n * softParams.c) / 500 },
              ]} margin={{ top: 10, right: 10, left: 10, bottom: 30 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="difficulty" stroke="#64748b" tick={{ fontSize: 10 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 10 }} tickFormatter={(v) => formatCurrency(v)} />
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155' }} formatter={(v) => formatCurrency(v)} />
                <Bar dataKey="cost" fill="#8b5cf6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}

      {mode === 'lifecycle' && (
        <>
          <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-3">
            <div className="text-xs text-slate-400 mb-1">Equipment Operations & Maintenance Cost</div>
            <div className="text-sm text-slate-500 font-mono">C<sub>om</sub> = C<sub>lo</sub> + C<sub>d</sub> + C<sub>lm</sub> + C<sub>lmn</sub></div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
              <label className="block text-xs text-slate-500 mb-1">Life Cycle Operations (C<sub>lo</sub>)</label>
              <div className="flex items-center">
                <span className="text-slate-500 mr-1">€</span>
                <input type="number" value={lifecycleParams.cLo} onChange={(e) => setLifecycleParams({...lifecycleParams, cLo: parseFloat(e.target.value) || 0})} className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-sm font-mono" />
              </div>
              <div className="text-xs text-slate-600 mt-1">Operating costs</div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
              <label className="block text-xs text-slate-500 mb-1">Disposal Cost (C<sub>d</sub>)</label>
              <div className="flex items-center">
                <span className="text-slate-500 mr-1">€</span>
                <input type="number" value={lifecycleParams.cD} onChange={(e) => setLifecycleParams({...lifecycleParams, cD: parseFloat(e.target.value) || 0})} className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-sm font-mono" />
              </div>
              <div className="text-xs text-slate-600 mt-1">Phase-out costs</div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
              <label className="block text-xs text-slate-500 mb-1">Modifications (C<sub>lm</sub>)</label>
              <div className="flex items-center">
                <span className="text-slate-500 mr-1">€</span>
                <input type="number" value={lifecycleParams.cLm} onChange={(e) => setLifecycleParams({...lifecycleParams, cLm: parseFloat(e.target.value) || 0})} className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-sm font-mono" />
              </div>
              <div className="text-xs text-slate-600 mt-1">Upgrades</div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
              <label className="block text-xs text-slate-500 mb-1">Maintenance (C<sub>lmn</sub>)</label>
              <div className="flex items-center">
                <span className="text-slate-500 mr-1">€</span>
                <input type="number" value={lifecycleParams.cLmn} onChange={(e) => setLifecycleParams({...lifecycleParams, cLmn: parseFloat(e.target.value) || 0})} className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-sm font-mono" />
              </div>
              <div className="text-xs text-slate-600 mt-1">Repair costs</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-amber-900/20 border border-amber-800 rounded-lg p-4">
              <div className="text-xs text-amber-500 mb-1">Total Lifecycle O&M Cost</div>
              <div className="text-3xl font-mono text-amber-400">{formatCurrency(cOm)}</div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
              <ResponsiveContainer width="100%" height={120}>
                <PieChart>
                  <Pie
                    data={[
                      { name: 'Operations', value: lifecycleParams.cLo, color: '#10b981' },
                      { name: 'Disposal', value: lifecycleParams.cD, color: '#64748b' },
                      { name: 'Modifications', value: lifecycleParams.cLm, color: '#0ea5e9' },
                      { name: 'Maintenance', value: lifecycleParams.cLmn, color: '#f59e0b' },
                    ]}
                    dataKey="value"
                    cx="50%"
                    cy="50%"
                    innerRadius={30}
                    outerRadius={50}
                  >
                    {[
                      { color: '#10b981' },
                      { color: '#64748b' },
                      { color: '#0ea5e9' },
                      { color: '#f59e0b' },
                    ].map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip formatter={(v) => formatCurrency(v)} contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}

      {mode === 'downtime' && (
        <>
          <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-3">
            <div className="text-xs text-slate-400 mb-1">Mean System Downtime</div>
            <div className="text-sm text-slate-500 font-mono">M̄ = (m(t<sub>d</sub>)×MTTR + (t<sub>d</sub>/T<sub>p</sub>)×MPMT) / (m(t<sub>d</sub>) + t<sub>d</sub>/T<sub>p</sub>)</div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-3">
              <label className="block text-xs text-slate-500 mb-1">Design Life t<sub>d</sub> (hrs)</label>
              <input type="number" value={downtimeParams.td} onChange={(e) => setDowntimeParams({...downtimeParams, td: parseFloat(e.target.value) || 1})} className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-sm font-mono" />
              <div className="text-xs text-slate-600 mt-1">{(downtimeParams.td / 8760).toFixed(1)} years</div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-3">
              <label className="block text-xs text-slate-500 mb-1">PM Interval T<sub>p</sub> (hrs)</label>
              <input type="number" value={downtimeParams.tp} onChange={(e) => setDowntimeParams({...downtimeParams, tp: parseFloat(e.target.value) || 1})} className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-sm font-mono" />
              <div className="text-xs text-slate-600 mt-1">{(downtimeParams.tp / 24).toFixed(0)} days</div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-3">
              <label className="block text-xs text-slate-500 mb-1">MTTR (hrs)</label>
              <input type="number" value={downtimeParams.mttr} onChange={(e) => setDowntimeParams({...downtimeParams, mttr: parseFloat(e.target.value) || 0})} className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-sm font-mono" />
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-3">
              <label className="block text-xs text-slate-500 mb-1">MPMT (hrs)</label>
              <input type="number" value={downtimeParams.mpmt} onChange={(e) => setDowntimeParams({...downtimeParams, mpmt: parseFloat(e.target.value) || 0})} className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-sm font-mono" />
              <div className="text-xs text-slate-600 mt-1">PM duration</div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-3">
              <label className="block text-xs text-slate-500 mb-1">MTBF (hrs)</label>
              <input type="number" value={downtimeParams.mtbf} onChange={(e) => setDowntimeParams({...downtimeParams, mtbf: parseFloat(e.target.value) || 1})} className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-sm font-mono" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
              <div className="text-xs text-slate-500 mb-1">Expected Failures m(t<sub>d</sub>)</div>
              <div className="text-2xl font-mono text-rose-400">{mtd.toFixed(1)}</div>
              <div className="text-xs text-slate-600">= t<sub>d</sub> / MTBF</div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
              <div className="text-xs text-slate-500 mb-1">Number of PMs</div>
              <div className="text-2xl font-mono text-emerald-400">{numPms.toFixed(1)}</div>
              <div className="text-xs text-slate-600">= t<sub>d</sub> / T<sub>p</sub></div>
            </div>
            <div className="bg-rose-900/20 border border-rose-800 rounded-lg p-4">
              <div className="text-xs text-rose-500 mb-1">Mean System Downtime M̄</div>
              <div className="text-2xl font-mono text-rose-400">{mBar.toFixed(2)} hrs</div>
              <div className="text-xs text-slate-600">per maintenance event</div>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
            <div className="text-xs text-slate-500 mb-2">Total Downtime Over Design Life</div>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-xs text-rose-400">Corrective (failures)</div>
                <div className="font-mono text-lg">{(mtd * downtimeParams.mttr).toFixed(1)} hrs</div>
              </div>
              <div>
                <div className="text-xs text-emerald-400">Preventive (scheduled)</div>
                <div className="font-mono text-lg">{(numPms * downtimeParams.mpmt).toFixed(1)} hrs</div>
              </div>
              <div>
                <div className="text-xs text-amber-400">Total</div>
                <div className="font-mono text-lg">{(mtd * downtimeParams.mttr + numPms * downtimeParams.mpmt).toFixed(1)} hrs</div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Presets */}
      <div className="border-t border-slate-800 pt-4">
        <span className="text-xs text-slate-500 mr-2">Quick Presets:</span>
        <button onClick={() => {
          setEquipParams({ stPm: 2, ttPm: 4, siPm: 2160, uh: 8760, rPm: 100, soh: 8760, lc: 100, mttr: 8, mtbf: 4000, spic: 8000 });
        }} className="px-2 py-1 text-xs bg-slate-800 hover:bg-slate-700 rounded border border-slate-700 text-slate-400 mr-2">
          Remote Ground Station
        </button>
        <button onClick={() => {
          setEquipParams({ stPm: 1, ttPm: 0.5, siPm: 720, uh: 8760, rPm: 60, soh: 8760, lc: 60, mttr: 2, mtbf: 2000, spic: 3000 });
        }} className="px-2 py-1 text-xs bg-slate-800 hover:bg-slate-700 rounded border border-slate-700 text-slate-400 mr-2">
          Co-located Antenna
        </button>
        <button onClick={() => {
          setSoftParams({ n: 1000, c: 10000, alpha: 250 });
        }} className="px-2 py-1 text-xs bg-slate-800 hover:bg-slate-700 rounded border border-slate-700 text-slate-400">
          Platform Software
        </button>
      </div>
    </div>
  );
}
