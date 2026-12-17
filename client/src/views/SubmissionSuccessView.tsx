import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { CheckCircle2, MapPin, BarChart3, PlusCircle, Copy, ShieldCheck, Sparkles, Search } from 'lucide-react';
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
  const { language } = useLanguage();
  const isHi = language === 'hi';

  const report = reportData?.report || {};
  const reportId = reportData?.reportId || report.id || 'RPT-CONFIRMED';
  const qrUrl = `${window.location.origin}/?report=${reportId}`;

  const [copied, setCopied] = useState(false);

  const copyReportId = () => {
    navigator.clipboard.writeText(reportId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Parse AI Advisory if present
  let aiAdvisory = reportData?.aiAdvisory;
  if (!aiAdvisory && report.ai_analysis) {
    try {
      aiAdvisory = typeof report.ai_analysis === 'string' ? JSON.parse(report.ai_analysis) : report.ai_analysis;
    } catch {
      // ignore
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-20 animate-in fade-in duration-200">
      
      {/* Confirmation Header */}
      <div className="bg-white p-6 sm:p-8 rounded-xl border border-slate-200/90 shadow-xs text-center space-y-4">
        <div className="w-14 h-14 mx-auto rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-200">
          <CheckCircle2 className="h-8 w-8" />
        </div>

        <div>
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold border border-emerald-200 mb-2">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            <span>{isHi ? 'प्रमाणिक डेटाबेस में सुरक्षित रूप से दर्ज' : 'Persisted to Canonical Database'}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            {isHi ? 'जल स्रोत स्वास्थ्य रिपोर्ट सफलतापूर्वक दर्ज हुई!' : 'Spring Health Report Submitted!'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-md mx-auto">
            {isHi 
              ? 'आपके प्रेक्षण को स्थायी संदर्भ आईडी आवंटित कर दी गई है और जिला समीक्षा अधिकारी के सत्यापन हेतु कतारबद्ध कर दिया गया है।'
              : 'Your observation has been assigned a permanent canonical identifier and queued for district reviewer verification.'}
          </p>
        </div>

        {/* Unique Report ID & Canonical Status */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-left">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
              {isHi ? 'स्थायी रिपोर्ट संदर्भ आईडी' : 'Permanent Report Reference'}
            </span>
            <div className="flex items-center space-x-2 mt-0.5">
              <span className="text-base sm:text-lg font-mono font-bold text-slate-900">{reportId}</span>
              <button
                onClick={copyReportId}
                className="p-1 hover:bg-slate-200 text-slate-500 rounded transition-colors"
                title={isHi ? 'आईडी कॉपी करें' : 'Copy Report ID'}
                aria-label={isHi ? 'आईडी कॉपी करें' : 'Copy Report ID'}
              >
                <Copy className="h-3.5 w-3.5" />
              </button>
              {copied && <span className="text-[11px] text-emerald-700 font-semibold">{isHi ? 'कॉपी हो गया!' : 'Copied!'}</span>}
            </div>
          </div>

          <div className="sm:text-right">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
              {isHi ? 'प्रारंभिक समीक्षा स्थिति' : 'Initial Review Status'}
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sky-50 text-sky-800 border border-sky-200 inline-block mt-0.5">
              {isHi ? 'सत्यापन प्रतीक्षित' : 'Awaiting Verification'}
            </span>
          </div>
        </div>

        {/* AI Advisory Multimodal Vision Feedback */}
        {aiAdvisory && aiAdvisory.status === 'analyzed' && (
          <div className="p-4 rounded-xl bg-sky-50/70 border border-sky-200 text-left space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-1.5 text-xs font-bold text-sky-900">
                <Sparkles className="h-4 w-4 text-sky-700" />
                <span>{isHi ? `एआई जल स्रोत स्वास्थ्य परामर्श (${aiAdvisory.modelName})` : `AI Spring Health Advisory (${aiAdvisory.modelName})`}</span>
              </div>
              {typeof aiAdvisory.confidenceScore === 'number' && (
                <span className="text-[10px] font-mono text-sky-800 font-semibold">
                  {isHi ? 'विश्वास स्तर:' : 'Confidence:'} {Math.round(aiAdvisory.confidenceScore * 100)}%
                </span>
              )}
            </div>

            {aiAdvisory.detectedFeatures?.length > 0 && (
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                  {isHi ? 'पहचाने गए धरातलीय लक्षण' : 'Detected Surface Features'}
                </span>
                <ul className="text-xs text-slate-700 list-disc list-inside mt-0.5 space-y-0.5">
                  {aiAdvisory.detectedFeatures.map((f: string, i: number) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              </div>
            )}

            {aiAdvisory.possibleConcerns?.length > 0 && (
              <div className="p-2.5 bg-white rounded-lg border border-sky-200/80">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 block">
                  {isHi ? 'संभावित स्थलीय चिंताएं' : 'Potential Field Concerns'}
                </span>
                <ul className="text-xs text-slate-700 list-disc list-inside mt-0.5 space-y-0.5">
                  {aiAdvisory.possibleConcerns.map((c: string, i: number) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              </div>
            )}

            {aiAdvisory.uncertaintyNotes && (
              <p className="text-[11px] text-slate-500 italic">
                {isHi ? 'टिप्पणी: ' : 'Note: '}{aiAdvisory.uncertaintyNotes}
              </p>
            )}
          </div>
        )}

        {/* QR Code Verification */}
        <div className="p-3 bg-white border border-slate-200/90 rounded-xl inline-block space-y-1.5">
          <QRCodeSVG value={qrUrl} size={120} level="M" />
          <p className="text-[10px] text-slate-400">
            {isHi ? 'सत्यापन स्थिति देखने हेतु स्कैन करें' : 'Scan to view verification record'}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row justify-center gap-2.5 pt-4 border-t border-slate-100">
          <button
            onClick={() => onNavigate('track', reportId)}
            className="inline-flex items-center justify-center space-x-1.5 px-4 py-2.5 rounded-lg bg-sky-700 hover:bg-sky-800 text-white font-semibold text-xs shadow-xs transition-all active:scale-[0.98]"
          >
            <Search className="h-3.5 w-3.5" />
            <span>{isHi ? `पुनर्जीवन स्थिति ट्रैक करें (${reportId})` : `Track Revival Status (${reportId})`}</span>
          </button>

          <button
            onClick={() => onNavigate('map')}
            className="inline-flex items-center justify-center space-x-1.5 px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs shadow-xs transition-all active:scale-[0.98]"
          >
            <MapPin className="h-3.5 w-3.5" />
            <span>{isHi ? 'उत्तराखंड मानचित्र पर देखें' : 'View on Uttarakhand Map'}</span>
          </button>

          <button
            onClick={() => onNavigate('dashboard')}
            className="inline-flex items-center justify-center space-x-1.5 px-4 py-2.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 font-medium text-xs border border-slate-300 shadow-xs transition-all active:scale-[0.98]"
          >
            <BarChart3 className="h-3.5 w-3.5" />
            <span>{isHi ? 'डैशबोर्ड विश्लेषण' : 'Explore Analytics'}</span>
          </button>

          <button
            onClick={onNewReport}
            className="inline-flex items-center justify-center space-x-1.5 px-4 py-2.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 font-medium text-xs border border-slate-300 shadow-xs transition-all active:scale-[0.98]"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            <span>{isHi ? 'अन्य स्रोत दर्ज करें' : 'Submit Another Spring'}</span>
          </button>
        </div>

      </div>

    </div>
  );
};
