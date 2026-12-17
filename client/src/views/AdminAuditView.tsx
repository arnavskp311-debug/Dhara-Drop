import React, { useState, useEffect } from 'react';
import {
  Download,
  Shield,
  Search
} from 'lucide-react';
import { api } from '../services/api';
import { AuditLog } from '../types';
import { useLanguage } from '../context/LanguageContext';

export const AdminAuditView: React.FC = () => {
  const { language } = useLanguage();
  const isHi = language === 'hi';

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
              {isHi ? 'प्रणाली प्रशासन व अपरिवर्तनीय ऑडिट ट्रेल' : 'System Administration & Immutable Audit Trail'}
            </h1>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-900 text-white uppercase">
              {isHi ? 'शासकीय ऑडिट लॉग' : 'Gov Audit Log'}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            {isHi 
              ? 'समय-मुद्रांकित अपरिवर्तनीय क्रिया लॉग एवं स्प्रेडशीट फॉर्मूला-सुरक्षित CSV डेटा निर्यात।'
              : 'Cryptographically timestamped action logs and formula-injection-safe CSV exports.'}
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
            <option value="REPORTS">{isHi ? 'रिपोर्ट्स टैब (24 कॉलम)' : 'Reports Tab (24 Fields)'}</option>
            <option value="SPRINGS">{isHi ? 'स्रोत जनगणना टैब' : 'Springs Census Tab'}</option>
            <option value="FIELD_VISITS">{isHi ? 'क्षेत्रीय निरीक्षण टैब' : 'Field Visits Tab'}</option>
            <option value="RESTORATION_ACTIONS">{isHi ? 'पुनर्जीवन कार्य टैब' : 'Restoration Actions Tab'}</option>
            <option value="REVIEW_LOG">{isHi ? 'समीक्षा ट्राइएज लॉग' : 'Review Triage Log'}</option>
          </select>

          <button
            onClick={handleDownloadCsv}
            className="inline-flex items-center space-x-1.5 px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-semibold shadow-xs transition-all active:scale-[0.98]"
          >
            <Download className="h-4 w-4" />
            <span>{isHi ? 'CSV डाउनलोड' : 'Export CSV'}</span>
          </button>
        </div>
      </div>

      {/* CSV Security Notice */}
      <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 flex items-start space-x-2.5">
        <Shield className="h-4 w-4 text-emerald-600 flex-shrink-0 mt-0.5" />
        <div>
          <span className="font-bold">
            {isHi ? 'CSV फॉर्मूला इंजेक्शन सुरक्षा सक्रिय: ' : 'CSV Formula Injection Protection Active: '}
          </span>
          <span>
            {isHi 
              ? 'संवेदनशील मैक्रो ऑपरेटरों (=, +, -, @) से शुरू होने वाले सभी सेल स्वचालित रूप से सिंगल कोट्स से सुरक्षित किए जाते हैं ताकि स्प्रेडशीट उपयोगकर्ताओं को कोई सुरक्षा जोखिम न हो।'
              : 'All exported tabular data cells starting with sensitive macro operators (=, +, -, @) are automatically escaped with leading single quotes to protect spreadsheet operators.'}
          </span>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden space-y-3 p-4">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-sm text-slate-900">
            {isHi ? `अपरिवर्तनीय ऑडिट ट्रेल (${filteredLogs.length} घटनाएं)` : `Immutable Audit Trail (${filteredLogs.length} events)`}
          </h2>
          <div className="relative">
            <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder={isHi ? 'कार्रवाई या स्रोत खोजें...' : 'Search action or target...'}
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
                <th className="py-2.5 px-3">{isHi ? 'घटना आईडी' : 'Event ID'}</th>
                <th className="py-2.5 px-3">{isHi ? 'कार्रवाई' : 'Action'}</th>
                <th className="py-2.5 px-3">{isHi ? 'उपयोगकर्ता / भूमिका' : 'Actor / Role'}</th>
                <th className="py-2.5 px-3">{isHi ? 'लक्षित इकाई' : 'Target Entity'}</th>
                <th className="py-2.5 px-3">{isHi ? 'समय-मुद्रा' : 'Timestamp (UTC)'}</th>
                <th className="py-2.5 px-3">{isHi ? 'विवरण' : 'Details'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400 font-sans text-xs">
                    {isHi ? 'ऑडिट रिकॉर्ड लोड हो रहे हैं...' : 'Loading audit records...'}
                  </td>
                </tr>
              ) : filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400 font-sans text-xs">
                    {isHi ? 'कोई मेल खाता ऑडिट रिकॉर्ड नहीं मिला।' : 'No audit logs matching query.'}
                  </td>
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
                    <td className="py-2.5 px-3 text-slate-600 font-sans">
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
