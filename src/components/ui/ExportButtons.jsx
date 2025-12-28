import React from 'react';
import { exportToCSV, exportToJSON } from '../../utils/export';

export default function ExportButtons({ data, filename, csvHeaders, jsonData }) {
  return (
    <div className="flex gap-2">
      <button
        onClick={() => exportToCSV(data, filename, csvHeaders)}
        className="px-2 py-1 text-xs bg-emerald-900/50 hover:bg-emerald-800/50 border border-emerald-700 rounded text-emerald-400"
      >
        CSV
      </button>
      <button
        onClick={() => exportToJSON(jsonData || data, filename)}
        className="px-2 py-1 text-xs bg-sky-900/50 hover:bg-sky-800/50 border border-sky-700 rounded text-sky-400"
      >
        JSON
      </button>
    </div>
  );
}
