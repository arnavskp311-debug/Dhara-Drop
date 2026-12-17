import React, { useState, useEffect } from 'react';
import {
  Search,
  CheckCircle2,
  Clock,
  Sparkles,
  MapPin,
  Droplets,
  Phone,
  ShieldCheck,
  AlertCircle,
  ExternalLink,
  ChevronRight,
  ArrowLeft
} from 'lucide-react';
import { api } from '../services/api';
import { Report } from '../types';
import { useLanguage } from '../context/LanguageContext';

interface TrackReportViewProps {
  initialReportId?: string;
  onNavigate: (view: string, param?: any) => void;
}

export const TrackReportView: React.FC<TrackReportViewProps> = ({
  initialReportId = '',
  onNavigate
}) => {
  const { language } = useLanguage();
  const isHi = language === 'hi';
  const [reportIdInput, setReportIdInput] = useState(initialReportId || 'RPT-665858-FA60');
  const [searchedId, setSearchedId] = useState(initialReportId || 'RPT-665858-FA60');
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchReport = async (idToSearch: string) => {
    const cleanId = idToSearch.trim().toUpperCase();
    if (!cleanId) return;

    setLoading(true);
    setError(null);
    setSearchedId(cleanId);

    try {
      const res = await api.getReportById(cleanId);
      if (res && res.report) {
        setReport(res.report);
      } else {
        setError(isHi
          ? `ट्रैकिंग कोड "${cleanId}" का कोई सक्रिय रिकॉर्ड नहीं मिला। कृपया अपनी रसीद पर दिया गया आईडी पुनः जांचें।`
          : `No active record found for tracking code "${cleanId}". Please check the ID on your submission receipt.`);
        setReport(null);
      }
    } catch (err: any) {
      console.error('Failed to track report:', err);
      setError(isHi
        ? `रिपोर्ट "${cleanId}" खोजने में असमर्थ। कोड जांचें या जिला तकनीकी सेल से संपर्क करें।`
        : `Unable to locate report "${cleanId}". Verify the code or contact the district technical cell.`);
      setReport(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialReportId) {
      fetchReport(initialReportId);
    } else {
      fetchReport('RPT-665858-FA60');
    }
  }, [initialReportId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchReport(reportIdInput);
  };

  let aiData: any = null;
  if (report?.ai_analysis) {
    try {
      aiData = typeof report.ai_analysis === 'string' ? JSON.parse(report.ai_analysis) : report.ai_analysis;
    } catch {}
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20 animate-in fade-in duration-200">
      
      {/* Header */}
      <div className="bg-white p-6 sm:p-8 rounded-xl border border-slate-200/90 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-md bg-sky-50 text-sky-800 border border-sky-200 text-xs font-semibold mb-2">
              <ShieldCheck className="h-3.5 w-3.5 text-sky-600" />
              <span>{isHi ? 'नागरिक जल स्रोत ट्रैकिंग पोर्टल' : 'Citizen Spring Status Tracker'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              {isHi ? 'दर्ज पर्वतीय जल स्रोत की स्थिति ट्रैक करें' : 'Track Your Reported Mountain Spring'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              {isHi
                ? 'रिपोर्टिंग रसीद कोड (उदा. RPT-665858-FA60) दर्ज कर वास्तविक समय में सत्यापन, AI परीक्षण व फील्ड टीम स्थिति देखें।'
                : 'Enter your permanent submission receipt code to view real-time verification, AI screening, and field team dispatch status.'}
            </p>
          </div>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2 pt-2">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              inputMode="search"
              required
              value={reportIdInput}
              onChange={(e) => setReportIdInput(e.target.value)}
              placeholder={isHi ? 'उदा. RPT-665858-FA60' : 'e.g. RPT-665858-FA60'}
              className="w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 text-base sm:text-sm font-mono uppercase tracking-wide focus:border-sky-600 focus:ring-1 focus:ring-sky-600 bg-white"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-semibold text-xs sm:text-sm rounded-lg shadow-xs transition-all active:scale-[0.98] inline-flex items-center justify-center space-x-2"
          >
            <span>{loading ? (isHi ? 'खोजा जा रहा है...' : 'Tracking...') : (isHi ? 'स्थिति ट्रैक करें' : 'Track Status')}</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </form>

        {/* Quick Sample Links */}
        <div className="flex items-center space-x-2 text-xs text-slate-500 flex-wrap gap-y-1">
          <span className="font-semibold text-slate-700">{isHi ? 'हालिया रिपोर्टें:' : 'Recent Reports:'}</span>
          {['RPT-665858-FA60', 'RPT-272587-C4E5', 'RPT-DEMO-001'].map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => {
                setReportIdInput(sample);
                fetchReport(sample);
              }}
              className="px-2 py-0.5 rounded font-mono text-[11px] bg-slate-100 hover:bg-slate-200 text-slate-800 transition"
            >
              {sample}
            </button>
          ))}
        </div>
      </div>

      {/* Error state */}
      {error && !loading && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 flex items-start space-x-3 text-xs sm:text-sm">
          <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">{error}</p>
            <p className="text-amber-700 text-xs mt-1">
              {isHi ? 'कृपया रसीद कोड जांचें जो RPT- से शुरू होता है।' : 'Double-check the receipt code starting with RPT- given at the end of your submission.'}
            </p>
          </div>
        </div>
      )}

      {/* Loading state */}
      {loading && (
        <div className="bg-white p-16 text-center rounded-xl border border-slate-200 space-y-3">
          <Droplets className="h-8 w-8 text-sky-600 animate-bounce mx-auto" />
          <p className="font-semibold text-sm text-slate-800">
            {isHi ? `अभिलेख ${searchedId} प्राप्त किया जा रहा है...` : `Retrieving permanent record ${searchedId}...`}
          </p>
        </div>
      )}

      {/* Report Details & Tracking Timeline */}
      {report && !loading && (
        <div className="space-y-6 animate-in fade-in">
          
          {/* Spring Overview Card */}
          <div className="bg-white p-6 rounded-xl border border-slate-200/90 shadow-xs space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center space-x-2 flex-wrap">
                  <span className="font-mono font-bold text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-800 border border-slate-200">
                    {report.id}
                  </span>
                  <span className="text-slate-400">•</span>
                  <h2 className="font-bold text-lg text-slate-900">{report.spring_name}</h2>
                </div>
                <p className="text-xs text-slate-500 mt-1 flex items-center space-x-1">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" />
                  <span>{report.village}, {isHi ? 'जनपद' : 'District'} {report.district}, {isHi ? 'उत्तराखंड' : 'Uttarakhand'}</span>
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <span className={`px-2.5 py-1 rounded-md text-xs font-bold ${
                  report.flow_status === 'Normal'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : report.flow_status === 'Completely Dried'
                    ? 'bg-rose-50 text-rose-800 border border-rose-200'
                    : 'bg-amber-50 text-amber-800 border border-amber-200'
                }`}>
                  {isHi ? 'प्रवाह: ' : 'Flow: '}
                  {isHi 
                    ? (report.flow_status === 'Normal' ? 'सामान्य' : report.flow_status === 'Trickling' ? 'कम बहाव' : report.flow_status === 'Completely Dried' ? 'सूखा' : report.flow_status)
                    : report.flow_status}
                </span>

                <span className={`px-2.5 py-1 rounded-md text-xs font-bold ${
                  report.review_status === 'Verified'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : report.review_status === 'Flagged'
                    ? 'bg-rose-50 text-rose-800 border border-rose-200'
                    : 'bg-sky-50 text-sky-800 border border-sky-200'
                }`}>
                  {isHi
                    ? (report.review_status === 'Verified' ? 'सत्यापित' : report.review_status === 'Awaiting Verification' ? 'सत्यापन प्रतीक्षित' : report.review_status)
                    : report.review_status}
                </span>
              </div>
            </div>

            {/* Photo & Reporter Contact Info */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {report.photo_url && (
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                    {isHi ? 'सत्यापित फोटो (सुरक्षित क्लाउड स्टोरेज)' : 'Permanent Photo (Cloud Storage)'}
                  </span>
                  <div className="rounded-lg overflow-hidden border border-slate-200 aspect-video bg-slate-900">
                    <img
                      src={report.photo_url}
                      alt={report.spring_name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <a
                    href={report.photo_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-1 text-[11px] font-semibold text-sky-700 hover:text-sky-800"
                  >
                    <span>{isHi ? 'पूर्ण आकार में फोटो देखें' : 'View full resolution'}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              )}

              <div className={`space-y-3 ${report.photo_url ? 'md:col-span-2' : 'md:col-span-3'}`}>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                    <span className="text-slate-400 block text-[11px]">{isHi ? 'स्रोत प्रकार' : 'Source Typology'}</span>
                    <span className="font-bold text-slate-900">
                      {isHi ? (report.source_type === 'Dhara' ? 'धारा (Dhara)' : report.source_type === 'Naula' ? 'नौला (Naula)' : report.source_type) : report.source_type}
                    </span>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                    <span className="text-slate-400 block text-[11px]">{isHi ? 'जमा करने की तिथि' : 'Reported On'}</span>
                    <span className="font-bold text-slate-900">
                      {new Date(report.submission_timestamp).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                    <span className="text-slate-400 block text-[11px]">{isHi ? 'जीपीएस स्थान' : 'GPS Location'}</span>
                    <span className="font-mono font-bold text-slate-900">
                      {report.latitude.toFixed(3)}°N, {report.longitude.toFixed(3)}°E
                    </span>
                  </div>
                </div>

                {/* Restoration Team Contact Confirmation */}
                <div className="p-3.5 rounded-lg bg-emerald-50/70 border border-emerald-200/80 text-emerald-900 flex items-start space-x-3 text-xs">
                  <Phone className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">
                      {isHi ? 'पुनर्जीवन टीम संपर्क पंजीकृत:' : 'Restoration Team Contact Registered:'}
                    </span>
                    <p className="text-emerald-800 text-[11px] mt-0.5">
                      {report.reporter_contact
                        ? (isHi 
                            ? `संपर्क नंबर (${report.reporter_contact}) सुरक्षित रूप से दर्ज है। तकनीकी फील्ड अधिकारी स्थल निरीक्षण हेतु इस नंबर पर संपर्क करेंगे।`
                            : `Contact number (${report.reporter_contact}) is securely on file. Technical field officers will reach out to this number for trail guidance.`)
                        : (isHi ? 'फील्ड टीम समन्वय हेतु संपर्क विवरण सुरक्षित दर्ज किया गया है।' : 'Contact details recorded with submission for field team coordination.')}
                    </p>
                  </div>
                </div>

                {report.user_notes && (
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-100 text-xs">
                    <span className="font-semibold text-slate-700 block text-[11px]">
                      {isHi ? 'नागरिक टिप्पणी:' : 'Reporter Notes:'}
                    </span>
                    <p className="text-slate-600 mt-0.5 italic">"{report.user_notes}"</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Real-Time Revival Timeline */}
          <div className="bg-white p-6 rounded-xl border border-slate-200/90 shadow-xs space-y-6">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              {isHi ? 'पुनर्जीवन प्रगति व फील्ड टीम चरण' : 'Revival Progress & Field Team Timeline'}
            </h3>

            <div className="relative pl-6 sm:pl-8 space-y-8 before:absolute before:left-2.5 sm:before:left-3.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-200">
              
              {/* Step 1: Submission */}
              <div className="relative space-y-1">
                <div className="absolute -left-6 sm:-left-8 top-0.5 h-6 w-6 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs shadow-xs">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                </div>
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-sm text-slate-900">
                    {isHi ? '1. नागरिक स्वास्थ्य रिपोर्ट दर्ज' : '1. Citizen Health Report Submitted'}
                  </span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                    {isHi ? 'पूर्ण' : 'Completed'}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  {isHi 
                    ? `प्रेक्षण ${new Date(report.submission_timestamp).toLocaleString()} को दर्ज किया गया। फोटो सुरक्षित क्लाउड स्टोरेज में सहेजा गया।`
                    : `Observation recorded on ${new Date(report.submission_timestamp).toLocaleString()}. Photo stored permanently in cloud storage.`}
                </p>
              </div>

              {/* Step 2: AI Multimodal Screening */}
              <div className="relative space-y-1">
                <div className="absolute -left-6 sm:-left-8 top-0.5 h-6 w-6 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs shadow-xs">
                  <Sparkles className="h-3.5 w-3.5" />
                </div>
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-sm text-slate-900">
                    {isHi ? '2. गूगल जेमिनी विजन एआई स्क्रीनिंग' : '2. Google Gemini Vision AI Screening'}
                  </span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                    {isHi ? 'विश्लेषित' : 'Analyzed'}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  {aiData?.detectedFeatures?.length
                    ? (isHi ? `पहचाने गए लक्षण: ${aiData.detectedFeatures.join(', ')}।` : `Features detected: ${aiData.detectedFeatures.join(', ')}.`)
                    : (isHi ? 'विज़न एआई मॉडल द्वारा मुहाने की स्थिति की जांच की गई और सुरक्षा निर्देश संलग्न किए गए।' : 'Multimodal vision model screened ground outlet condition and attached safety advisory.')}
                </p>
              </div>

              {/* Step 3: Reviewer & Jal Sansthan Triage */}
              <div className="relative space-y-1">
                <div className={`absolute -left-6 sm:-left-8 top-0.5 h-6 w-6 rounded-full flex items-center justify-center text-xs shadow-xs ${
                  report.review_status === 'Verified' ? 'bg-emerald-600 text-white' : 'bg-sky-600 text-white'
                }`}>
                  {report.review_status === 'Verified' ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Clock className="h-3.5 w-3.5" />}
                </div>
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-sm text-slate-900">
                    {isHi ? '3. तकनीकी समीक्षा व जोखिम वर्गीकरण' : '3. Technical Review & Risk Triage'}
                  </span>
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                    report.review_status === 'Verified'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-sky-100 text-sky-800'
                  }`}>
                    {isHi ? (report.review_status === 'Verified' ? 'सत्यापित' : 'प्रक्रियाधीन') : report.review_status}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  {report.review_status === 'Verified'
                    ? (isHi 
                        ? `सत्यापन पूर्ण। प्राथमिकता श्रेणी: ${report.risk_category || 'मध्यम'}।` 
                        : `Verified on ${report.verification_timestamp ? new Date(report.verification_timestamp).toLocaleDateString() : 'Active record'}. Priority category: ${report.risk_category || 'Moderate'}.`)
                    : (isHi ? 'वर्तमान में तकनीकी समीक्षा कतार में है। अधिकारी स्रोत का सत्यापन कर रहे हैं।' : 'Currently in the district technical queue. Technical officers review spring typologies.')}
                </p>
              </div>

              {/* Step 4: Field Team Inspection */}
              <div className="relative space-y-1">
                <div className="absolute -left-6 sm:-left-8 top-0.5 h-6 w-6 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center text-xs">
                  <MapPin className="h-3.5 w-3.5" />
                </div>
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-sm text-slate-900">
                    {isHi ? '4. स्थलीय निरीक्षण टीम दौरा' : '4. Physical Field Team Dispatch'}
                  </span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                    {isHi ? 'प्रतीक्षित / नियत' : 'Scheduled / Pending'}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  {isHi 
                    ? 'फील्ड अधिकारी उपकरण (स्टॉपवॉच, पीएच मीटर) के साथ स्थल पर जाएंगे और सटीक बहाव मापेंगे।'
                    : 'Field officers will travel to the site with measurement tools (Bucket & Stopwatch, pH meter) and contact the reporter for access guidance.'}
                </p>
              </div>

              {/* Step 5: Restoration & Catchment Engineering */}
              <div className="relative space-y-1">
                <div className="absolute -left-6 sm:-left-8 top-0.5 h-6 w-6 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center text-xs">
                  <Droplets className="h-3.5 w-3.5" />
                </div>
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-sm text-slate-900">
                    {isHi ? '5. कैचमेंट पुनर्जीवन व इंजीनियरिंग कार्य' : '5. Catchment Restoration & Revival Action'}
                  </span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                    {isHi ? 'सर्वेक्षण पश्चात' : 'Pending Survey'}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  {isHi
                    ? 'मापे गए प्रवाह के आधार पर रिचार्ज क्षेत्र में कंटूर ट्रेंच (खाल), चेकडैम और बांज वृक्षारोपण की स्वीकृति।'
                    : 'Engineering interventions (contour trenches, vegetative recharge planting, check dams) allocated based on measured discharge.'}
                </p>
              </div>

            </div>
          </div>

        </div>
      )}

    </div>
  );
};
