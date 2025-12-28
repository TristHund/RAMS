import React, { useState } from 'react';
import Header from './components/Header';
import { METHODS, TAXONOMY } from './constants/methods';
import FMEAWorksheet from './components/worksheets/FMEAWorksheet';
import ETAWorksheet from './components/worksheets/ETAWorksheet';
import FTAWorksheet from './components/worksheets/FTAWorksheet';
import PartsCountWorksheet from './components/worksheets/PartsCountWorksheet';
import PartsStressWorksheet from './components/worksheets/PartsStressWorksheet';
import MarkovWorksheet from './components/worksheets/MarkovWorksheet';
import ReliabilityWorksheet from './components/worksheets/ReliabilityWorksheet';
import MaintenanceWorksheet from './components/worksheets/MaintenanceWorksheet';

export default function ReliabilityWorkbench() {
  const [method, setMethod] = useState(null);

  const renderWorksheet = () => {
    switch (method) {
      case 'fmea': return <FMEAWorksheet isFMECA={false} />;
      case 'fmeca': return <FMEAWorksheet isFMECA={true} />;
      case 'eta': return <ETAWorksheet />;
      case 'fta': return <FTAWorksheet />;
      case 'partscount': return <PartsCountWorksheet />;
      case 'partsstress': return <PartsStressWorksheet />;
      case 'markov': return <MarkovWorksheet />;
      case 'reliability': return <ReliabilityWorksheet />;
      case 'maintenance': return <MaintenanceWorksheet />;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6">
      <div className="max-w-6xl mx-auto">
        <Header />

        {/* Method Selection Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {Object.entries(TAXONOMY).map(([k, cat]) => (
            <div key={k} className="bg-slate-900 border border-slate-800 rounded-lg p-4">
              <h3 className="font-medium mb-2" style={{ color: cat.color }}>{cat.name}</h3>
              <div className="space-y-2">
                {cat.children.methods ? (
                  <div className="flex flex-wrap gap-2">
                    {cat.children.methods.map(m => (
                      <button
                        key={m}
                        onClick={() => setMethod(m)}
                        className={`px-3 py-1.5 text-xs rounded ${method === m ? 'text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
                        style={method === m ? { backgroundColor: cat.color } : {}}
                      >
                        {METHODS[m].name}{METHODS[m].hasWorksheet && <span className="ml-1 opacity-50">●</span>}
                      </button>
                    ))}
                  </div>
                ) : (
                  Object.entries(cat.children).map(([sk, sub]) => (
                    <div key={sk}>
                      <div className="text-xs text-slate-600 mb-1">{sub.name}</div>
                      <div className="flex flex-wrap gap-2">
                        {sub.methods.map(m => (
                          <button
                            key={m}
                            onClick={() => setMethod(m)}
                            className={`px-3 py-1.5 text-xs rounded ${method === m ? 'text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
                            style={method === m ? { backgroundColor: cat.color } : {}}
                          >
                            {METHODS[m].name}{METHODS[m].hasWorksheet && <span className="ml-1 opacity-50">●</span>}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Method Description */}
        {method && (
          <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-3 mb-4">
            <span className="font-medium text-slate-200">{METHODS[method].name}</span>
            <span className="text-slate-500 ml-2">— {METHODS[method].full}</span>
            <p className="text-xs text-slate-600 mt-1">{METHODS[method].when}</p>
          </div>
        )}

        {/* Worksheet Content */}
        {method && METHODS[method].hasWorksheet && (
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
            {renderWorksheet()}
          </div>
        )}

        {/* Empty State */}
        {!method && (
          <div className="bg-slate-900/30 border border-dashed border-slate-800 rounded-lg p-12 text-center text-slate-600">
            Select an analysis method above
          </div>
        )}
      </div>
    </div>
  );
}
