import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { CheckCircle2, MapPin, BarChart3, PlusCircle, Share2, Copy, ExternalLink, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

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
  const { t } = useLanguage();
  const report = reportData?.report || {};
  const reportId = reportData?.reportId || report.id || 'RPT-CONFIRMED';
  const qrUrl = `${window.location.origin}/?report=${reportId}`;

  const [copied, setCopied] = React.useState(false);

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
                className="p-1 hover:bg-slate-200 rounded text-slate-500 transition"
                title="Copy Report ID"
              >
                <Copy className="h-4 w-4" />
              </button>
              {copied && <span className="text-xs text-emerald-600 font-semibold">Copied!</span>}
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-xs text-slate-500">Status:</span>
            <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 font-bold text-xs">
              Awaiting Verification
            </span>
          </div>
        </div>

        {/* QR Code Sharing */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 flex flex-col sm:flex-row items-center justify-center gap-6 text-center sm:text-left">
          <div className="p-2 bg-white rounded-xl border border-slate-200 shadow-sm">
            <QRCodeSVG value={qrUrl} size={110} level="M" />
          </div>
          <div className="space-y-1 max-w-xs">
            <div className="font-bold text-slate-800 text-sm">Community QR Code</div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Scan or share to allow villagers and visiting students to view the timeline of this traditional spring.
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-slate-100">
          <button
            onClick={() => onNavigate('map')}
            className="flex items-center justify-center space-x-1.5 py-3 px-4 rounded-xl bg-spring-600 hover:bg-spring-700 text-white font-bold text-xs sm:text-sm shadow transition"
          >
            <MapPin className="h-4 w-4" />
            <span>Track on Map</span>
          </button>

          <button
            onClick={() => onNavigate('dashboard')}
            className="flex items-center justify-center space-x-1.5 py-3 px-4 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs sm:text-sm transition"
          >
            <BarChart3 className="h-4 w-4" />
            <span>View Dashboard</span>
          </button>

          <button
            onClick={onNewReport}
            className="flex items-center justify-center space-x-1.5 py-3 px-4 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs sm:text-sm transition"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Submit Another</span>
          </button>
        </div>
      </div>

    </div>
  );
};
