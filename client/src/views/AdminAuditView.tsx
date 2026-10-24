import React, { useState, useEffect } from 'react';
import {
  Download,
  Shield,
  Search
} from 'lucide-react';
import { api } from '../services/api';
import { AuditLog } from '../types';

export const AdminAuditView: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [exportTab, setExportTab] = useState<'REPORTS' | 'SPRINGS' | 'FIELD_VISITS' | 'RESTORATION_ACTIONS' | 'REVIEW_LOG'>('REPORTS');

  useEffect(() => {
    async function loadLogs() {
      setLoading(true);
      try {
        const res = await api.getAuditLogs();
        setLogs(res.logs);
      } catch (err) {
        console.error('Failed to load audit logs:', err);
      } finally {
        setLoading(false);
      }
    }
    loadLogs();
  }, []);

  const handleDownloadCsv = () => {
    window.open(`/api/audit/export-csv?tab=${exportTab}`, '_blank');
  };

  const filteredLogs = logs.filter(l => {
    if (!search.trim()) return true;
    const term = search.toLowerCase();
    return (
      l.action.toLowerCase().includes(term) ||
      l.actor_id.toLowerCase().includes(term) ||
      l.target_id.toLowerCase().includes(term) ||
      (l.details && l.details.toLowerCase().includes(term))
    );
  });

  return (
    <div className="space-y-6 pb-20 animate-in fade-in">
      
      {/* Header */}
      <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              System Administration & Immutable Audit Trail
            </h1>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-900 text-white uppercase">
              Gov Audit Log
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Cryptographically timestamped action logs and formula-injection-safe CSV exports.
          </p>
        </div>

        {/* CSV Export Button & Dropdown */}
        <div className="flex items-center space-x-2">
          <select
            value={exportTab}
            onChange={(e) => setExportTab(e.target.value as any)}
            aria-label="Select tabular sheet to export"
            className="p-2 rounded-lg border border-slate-300 text-xs font-medium bg-white text-slate-700 focus:ring-1 focus:ring-sky-600"
          >
            <option value="REPORTS">Reports Tab (24 Fields)</option>
            <option value="SPRINGS">Springs Census Tab</option>
            <option value="FIELD_VISITS">Field Visits Tab</option>
            <option value="RESTORATION_ACTIONS">Restoration Actions Tab</option>
            <option value="REVIEW_LOG">Review Triage Log</option>
          </select>

          <button
            onClick={handleDownloadCsv}
            className="inline-flex items-center space-x-1.5 px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-semibold shadow-xs transition-all active:scale-[0.98]"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* CSV Security Notice */}
      <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 flex items-start space-x-2.5">
        <Shield className="h-4 w-4 text-emerald-600 flex-shrink-0 mt-0.5" />
        <div>
          <span className="font-bold">CSV Formula Injection Protection Active: </span>
          <span>
            All exported tabular data cells starting with sensitive macro operators (<code>=</code>, <code>+</code>, <code>-</code>, <code>@</code>) are automatically escaped with leading single quotes to protect spreadsheet operators.
          </span>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden space-y-3 p-4">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-sm text-slate-900">
            Immutable Audit Trail ({filteredLogs.length} events)
          </h2>
          <div className="relative">
            <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search action or target..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs w-48 sm:w-64"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-500 uppercase font-bold text-[10px] border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">Event ID</th>
                <th className="py-2.5 px-3">Action</th>
                <th className="py-2.5 px-3">Actor / Role</th>
                <th className="py-2.5 px-3">Target Entity</th>
                <th className="py-2.5 px-3">Timestamp (UTC)</th>
                <th className="py-2.5 px-3">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400 font-sans text-xs">Loading audit records...</td>
                </tr>
              ) : filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400 font-sans text-xs">No audit logs matching query.</td>
                </tr>
              ) : (
                filteredLogs.map(log => (
                  <tr key={log.id} className="hover:bg-slate-50 transition">
                    <td className="py-2.5 px-3 font-bold text-slate-700">{log.id}</td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-800">
                        {log.action}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-600">
                      {log.actor_id} ({log.actor_role})
                    </td>
                    <td className="py-2.5 px-3 text-slate-700">
                      {log.target_entity}: {log.target_id}
                    </td>
                    <td className="py-2.5 px-3 text-slate-500 font-sans">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3 text-slate-500 max-w-xs truncate font-sans">
                      {log.details || '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
