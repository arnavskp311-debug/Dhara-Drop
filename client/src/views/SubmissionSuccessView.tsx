import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { CheckCircle2, MapPin, BarChart3, PlusCircle, Copy, ShieldCheck } from 'lucide-react';

interface SubmissionSuccessViewProps {
  reportData: any;
  onNavigate: (view: string, param?: any) => void;
  onNewReport: () => void;
}

export const SubmissionSuccessView: React.FC<SubmissionSuccessViewProps> = ({
  reportData,
  onNavigate,
  onNewReport
}) => {
  const report = reportData?.report || {};
  const reportId = reportData?.reportId || report.id || 'RPT-CONFIRMED';
  const qrUrl = `${window.location.origin}/?report=${reportId}`;

  const [copied, setCopied] = useState(false);

  const copyReportId = () => {
    navigator.clipboard.writeText(reportId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-20 animate-in fade-in">
      
      {/* Confirmation Header */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-md text-center space-y-4">
        <div className="w-16 h-16 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shadow-inner">
          <CheckCircle2 className="h-10 w-10" />
        </div>

        <div>
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200 mb-2">
            <ShieldCheck className="h-4 w-4" />
            <span>Persisted to Canonical Database</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Spring Health Report Submitted!
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-md mx-auto">
            Your observation has been securely verified, assigned a unique ID, and dispatched to the local Panchayat & Jal Sansthan review queue.
          </p>
        </div>

        {/* Unique Report ID & Initial Status */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-left">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
              Permanent Report Reference
            </span>
            <div className="flex items-center space-x-2">
              <span className="text-lg font-mono font-bold text-slate-900">{reportId}</span>
              <button
                onClick={copyReportId}
                className="p-1 hover:bg-slate-200 text-slate-500 rounded transition"
                title="Copy Report ID"
              >
                <Copy className="h-4 w-4" />
              </button>
              {copied && <span className="text-[10px] text-emerald-600 font-bold">Copied!</span>}
            </div>
          </div>

          <div className="sm:text-right">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
              Canonical Status
            </span>
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-spring-100 text-spring-800 inline-block">
              Awaiting Verification
            </span>
          </div>
        </div>

        {/* QR Code */}
        <div className="p-4 bg-white border border-slate-200 rounded-2xl inline-block space-y-2">
          <QRCodeSVG value={qrUrl} size={140} level="M" />
          <p className="text-[11px] text-slate-400">Scan to view report verification record</p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row justify-center gap-3 pt-4 border-t border-slate-100">
          <button
            onClick={() => onNavigate('map')}
            className="flex items-center justify-center space-x-1.5 px-5 py-3 rounded-xl bg-spring-600 hover:bg-spring-700 text-white font-bold text-xs sm:text-sm shadow transition"
          >
            <MapPin className="h-4 w-4" />
            <span>View on Uttarakhand Map</span>
          </button>

          <button
            onClick={() => onNavigate('dashboard')}
            className="flex items-center justify-center space-x-1.5 px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm transition"
          >
            <BarChart3 className="h-4 w-4" />
            <span>Explore Analytics</span>
          </button>

          <button
            onClick={onNewReport}
            className="flex items-center justify-center space-x-1.5 px-5 py-3 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs sm:text-sm transition"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Submit Another Spring</span>
          </button>
        </div>

      </div>

    </div>
  );
};
