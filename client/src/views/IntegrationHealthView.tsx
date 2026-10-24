import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  RefreshCw,
  FileSpreadsheet,
  HardDrive,
  Sparkles,
  Database,
  Info
} from 'lucide-react';
import { api } from '../services/api';

export const IntegrationHealthView: React.FC = () => {
  const [healthData, setHealthData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [testingSync, setTestingSync] = useState(false);
  const [syncResult, setSyncResult] = useState<string | null>(null);

  const loadHealth = async () => {
    setLoading(true);
    try {
      const data = await api.getIntegrationsHealth();
      setHealthData(data);
    } catch (err) {
      console.error('Failed to load integration health:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHealth();
  }, []);

  const handleTestSync = async () => {
    setTestingSync(true);
    setSyncResult(null);
    try {
      const res = await api.triggerTestSync();
      setSyncResult(res.message);
      await loadHealth();
    } catch (err: any) {
      setSyncResult(`Sync test failed: ${err.message}`);
    } finally {
      setTestingSync(false);
    }
  };

  if (loading || !healthData) {
    return (
      <div className="py-24 text-center text-slate-400 text-xs">
        Probing cloud service endpoints and database latency...
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20 animate-in fade-in">
      
      {/* Header */}
      <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Cloud & Subsystem Integration Health
            </h1>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 uppercase">
              Operational
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time diagnostics for Google Sheets, Google Drive, AI Vision, and Database persistence.
          </p>
        </div>

        <button
          onClick={handleTestSync}
          disabled={testingSync}
          className="inline-flex items-center justify-center space-x-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white rounded-lg text-xs font-semibold shadow-xs transition-all active:scale-[0.98]"
        >
          <RefreshCw className={`h-4 w-4 ${testingSync ? 'animate-spin' : ''}`} />
          <span>{testingSync ? 'Running Diagnostics...' : 'Run Diagnostic Sync Check'}</span>
        </button>
      </div>

      {syncResult && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center space-x-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 flex-shrink-0" />
          <span>{syncResult}</span>
        </div>
      )}

      {/* 4 Core Services Health Tiles */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {healthData.integrations.map((svc: any) => {
          let Icon = Database;
          if (svc.id === 'google-sheets') Icon = FileSpreadsheet;
          if (svc.id === 'google-drive') Icon = HardDrive;
          if (svc.id === 'ai-vision') Icon = Sparkles;

          const isHealthy = svc.status === 'healthy';
          const isFallback = svc.status === 'fallback_advisory' || svc.status === 'unconfigured';

          return (
            <div
              key={svc.id}
              className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2.5">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    isHealthy ? 'bg-emerald-100 text-emerald-700' : isFallback ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                  }`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-slate-900">{svc.name}</h3>
                    <span className="text-[10px] text-slate-400 font-mono">{svc.id}</span>
                  </div>
                </div>

                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  isHealthy ? 'bg-emerald-100 text-emerald-800' : isFallback ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'
                }`}>
                  {svc.status.replace('_', ' ')}
                </span>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                {svc.details}
              </p>

              {svc.tabs && (
                <div className="space-y-1 text-xs pt-1">
                  <span className="font-semibold text-slate-700 text-[11px]">Configured Spreadsheet Tabs:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {svc.tabs.map((tab: string) => (
                      <span key={tab} className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-mono">
                        {tab}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {svc.latency && (
                <div className="text-[11px] text-slate-500 flex items-center justify-between pt-1">
                  <span>Engine Latency:</span>
                  <span className="font-mono font-bold text-emerald-700">{svc.latency}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Integration Setup Instructions */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4 text-xs">
        <h2 className="font-bold text-sm text-slate-900 flex items-center space-x-2">
          <Info className="h-4 w-4 text-spring-600" />
          <span>Cloud Configuration & Deployment Guide</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-slate-600 leading-relaxed">
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
            <h4 className="font-bold text-slate-800">Google Sheets & Drive Setup</h4>
            <p>
              To enable automated streaming to Google Sheets and Drive, provide Google Cloud service account credentials in <code>.env</code>:
            </p>
            <ul className="list-disc list-inside space-y-1 font-mono text-[11px] text-slate-700">
              <li>GOOGLE_SERVICE_ACCOUNT_EMAIL</li>
              <li>GOOGLE_PRIVATE_KEY</li>
              <li>GOOGLE_SPREADSHEET_ID</li>
              <li>GOOGLE_DRIVE_FOLDER_ID</li>
            </ul>
            <p className="text-slate-500 italic text-[11px]">
              When credentials are absent, Dhara-Drop automatically activates secure local protected storage and on-demand CSV export without disrupting the core reporting workflow.
            </p>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
            <h4 className="font-bold text-slate-800">Gemini AI Vision Configuration</h4>
            <p>
              To activate multimodal satellite and ground camera AI analysis:
            </p>
            <ul className="list-disc list-inside space-y-1 font-mono text-[11px] text-slate-700">
              <li>GEMINI_API_KEY</li>
              <li>AI_MODEL_NAME=gemini-1.5-flash</li>
            </ul>
            <p className="text-slate-500 italic text-[11px]">
              The built-in advisory engine strictly enforces hydrological safety caveats: AI observations are explicitly labeled as advisory and never claim to measure potability or subterranean discharge.
            </p>
          </div>
        </div>
      </div>

    </div>
  );
};
