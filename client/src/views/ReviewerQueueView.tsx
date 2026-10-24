import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  Sparkles,
  XCircle,
  Calendar,
  RefreshCw,
  Phone,
  MessageSquare
} from 'lucide-react';
import { api } from '../services/api';
import { Report, ReviewStatus, RiskCategory } from '../types';
import { useAuth } from '../context/AuthContext';

interface ReviewerQueueViewProps {
  onNavigate: (view: string, param?: any) => void;
}

export const ReviewerQueueView: React.FC<ReviewerQueueViewProps> = ({ onNavigate }) => {
  const { isPrivileged, switchDemoRole } = useAuth();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'Awaiting Verification' | 'Verified' | 'Flagged' | 'ALL'>('Awaiting Verification');

  // Modal verification state
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [reviewStatus, setReviewStatus] = useState<ReviewStatus>('Verified');
  const [riskCategory, setRiskCategory] = useState<RiskCategory>('Low');
  const [riskExplanation, setRiskExplanation] = useState('');
  const [internalNotes, setInternalNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const fetchQueue = async () => {
    setLoading(true);
    try {
      const res = await api.getReports();
      setReports(res.reports);
    } catch (err) {
      console.error('Failed to load queue:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueue();
  }, []);

  const openVerifyModal = (report: Report) => {
    setSelectedReport(report);
    setReviewStatus(report.review_status === 'Awaiting Verification' ? 'Verified' : report.review_status);
    setRiskCategory(report.risk_category || 'Low');
    setRiskExplanation(report.risk_explanation || '');
    setInternalNotes(report.internal_reviewer_notes || '');
    setSaveSuccess(false);
  };

  const handleSaveVerification = async () => {
    if (!selectedReport) return;
    setIsSaving(true);
    try {
      await api.verifyReport(selectedReport.id, {
        reviewStatus,
        riskCategory,
        riskExplanation,
        internalNotes
      });
      setIsSaving(false);
      setSaveSuccess(true);
      setTimeout(() => {
        setSelectedReport(null);
        fetchQueue();
      }, 1200);
    } catch (err: any) {
      setIsSaving(false);
      alert(err.message || 'Failed to update review status');
    }
  };

  const filteredReports = reports.filter(r => {
    if (activeTab === 'ALL') return true;
    return r.review_status === activeTab;
  });

  return (
    <div className="space-y-6 pb-20 animate-in fade-in">
      
      {/* Top Banner & Role Notification */}
      <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Reviewer Triage & Verification Queue
            </h1>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-800 border border-slate-200 uppercase">
              RBAC Protected
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Authorized Panchayat, Jal Sansthan, and spring-shed technical verification workflow.
          </p>
        </div>

        {!isPrivileged && (
          <div className="flex items-center space-x-2 p-2 bg-amber-50 rounded-lg border border-amber-200 text-xs">
            <span className="text-amber-800 font-medium">Viewing as Public.</span>
            <button
              onClick={() => switchDemoRole('reviewer')}
              className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-semibold transition shadow-xs"
            >
              Switch to Reviewer Role
            </button>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 space-x-2 text-xs font-semibold overflow-x-auto">
        {[
          { id: 'Awaiting Verification', label: 'Awaiting Verification', count: reports.filter(r => r.review_status === 'Awaiting Verification').length },
          { id: 'Flagged', label: 'Flagged for Inspection', count: reports.filter(r => r.review_status === 'Flagged').length },
          { id: 'Verified', label: 'Verified Reports', count: reports.filter(r => r.review_status === 'Verified').length },
          { id: 'ALL', label: 'All Submissions', count: reports.length },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`pb-3 px-3 transition flex items-center space-x-1.5 border-b-2 whitespace-nowrap ${
              activeTab === tab.id
                ? 'border-sky-700 text-sky-800 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>{tab.label}</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-100 text-slate-600">
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Reports Queue List */}
      <div className="space-y-4">
        {loading ? (
          <div className="py-16 text-center text-slate-400 text-xs font-semibold">
            Loading submission queue...
          </div>
        ) : filteredReports.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-2xl border border-slate-200 text-slate-400 space-y-2">
            <CheckCircle2 className="h-8 w-8 mx-auto text-emerald-500" />
            <p className="font-bold text-sm text-slate-700">No reports in "{activeTab}" queue</p>
            <p className="text-xs">All submitted observations have been triaged.</p>
          </div>
        ) : (
          filteredReports.map(report => (
            <div
              key={report.id}
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-spring-300 transition space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center space-x-2 flex-wrap">
                  <span className="font-mono font-bold text-xs text-slate-800">{report.id}</span>
                  <span className="text-xs text-slate-500">•</span>
                  <span className="font-bold text-slate-900 text-sm">{report.spring_name}</span>
                  <span className="text-xs text-slate-500">({report.village}, {report.district})</span>
                </div>

                <div className="flex items-center space-x-2">
                  <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                    report.flow_status === 'Normal' ? 'bg-emerald-100 text-emerald-800' : report.flow_status === 'Completely Dried' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
                  }`}>
                    Flow: {report.flow_status}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-100 text-slate-700">
                    {report.review_status}
                  </span>
                </div>
              </div>

              {/* Body: Photo, Observations & AI Advisory */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
                {/* Photo Preview */}
                <div className="md:col-span-1 rounded-xl overflow-hidden bg-slate-900 aspect-video md:aspect-square flex items-center justify-center border border-slate-200">
                  <img src={report.photo_url} alt="Spring outlet" className="w-full h-full object-cover" />
                </div>

                {/* Details */}
                <div className="md:col-span-3 space-y-3">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-slate-600">
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">Location</span>
                      <span className="font-mono text-slate-800">{report.latitude.toFixed(4)}, {report.longitude.toFixed(4)} ({report.location_source})</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">Accuracy</span>
                      <span className="text-slate-800">{report.gps_accuracy ? `±${report.gps_accuracy}m` : 'Manual'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">Observed At</span>
                      <span className="text-slate-800">{new Date(report.observation_timestamp).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <p className="text-slate-700 leading-relaxed font-medium bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    "{report.user_notes || 'No observer text submitted.'}"
                  </p>

                  {/* AI Vision Advisory Box */}
                  {report.ai_analysis && (
                    <div className="p-3 bg-sky-50 border border-sky-200 rounded-xl space-y-1.5 text-[11px]">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-1.5 font-bold text-sky-900">
                          <Sparkles className="h-4 w-4 text-sky-600" />
                          <span>AI Advisory Visual Assessment (Human Review Required)</span>
                        </div>
                        <span className="text-[10px] text-sky-600 font-mono">
                          {report.ai_analysis.modelName} • Conf: {Math.round((report.ai_analysis.confidenceScore || 0.85) * 100)}%
                        </span>
                      </div>
                      <div className="text-slate-700">
                        <strong>Detected Features:</strong> {report.ai_analysis.detectedFeatures?.join(' • ')}
                      </div>
                      {report.ai_analysis.possibleConcerns && report.ai_analysis.possibleConcerns.length > 0 && (
                        <div className="text-amber-800">
                          <strong>Possible Concerns:</strong> {report.ai_analysis.possibleConcerns?.join(' • ')}
                        </div>
                      )}
                      <div className="text-slate-500 italic text-[10px] pt-0.5">
                        {report.ai_analysis.criticalDisclaimers?.[0]}
                      </div>
                    </div>
                  )}

                  {/* Reporter Contact for Field & Restoration Team */}
                  {report.reporter_contact && (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between p-2.5 rounded-lg bg-sky-50/90 border border-sky-200 text-xs gap-2">
                      <div className="flex items-center space-x-2">
                        <Phone className="h-3.5 w-3.5 text-sky-700 shrink-0" />
                        <span className="font-semibold text-slate-700">Reporter Phone:</span>
                        <span className="font-mono font-bold text-slate-900">{report.reporter_contact}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <a
                          href={`tel:${report.reporter_contact.replace(/\D/g, '')}`}
                          className="px-2.5 py-1 rounded bg-sky-700 hover:bg-sky-800 text-white font-bold text-[10px] shadow-xs inline-flex items-center space-x-1"
                        >
                          <Phone className="h-3 w-3" />
                          <span>Call</span>
                        </a>
                        <a
                          href={`https://wa.me/91${report.reporter_contact.replace(/\D/g, '').slice(-10)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] shadow-xs inline-flex items-center space-x-1"
                        >
                          <MessageSquare className="h-3 w-3" />
                          <span>WhatsApp</span>
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Review Actions */}
                  <div className="flex items-center justify-between pt-2">
                    <div className="text-[11px] text-slate-500">
                      {report.internal_reviewer_notes && (
                        <span>Internal Note: <em className="text-slate-700">{report.internal_reviewer_notes}</em></span>
                      )}
                    </div>
                    <button
                      onClick={() => openVerifyModal(report)}
                      className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-xs shadow transition"
                    >
                      Verify / Triage Report →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Verification Modal */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-extrabold text-slate-900 text-base">
                  Verify Report {selectedReport.id}
                </h3>
                <p className="text-xs text-slate-500">{selectedReport.spring_name} ({selectedReport.district})</p>
              </div>
              <button
                onClick={() => setSelectedReport(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <XCircle className="h-5 w-5" />
              </button>
            </div>

            {saveSuccess ? (
              <div className="py-8 text-center text-emerald-600 space-y-2">
                <CheckCircle2 className="h-10 w-10 mx-auto" />
                <p className="font-bold text-sm">Report Verification Updated!</p>
              </div>
            ) : (
              <div className="space-y-4 text-xs">
                {/* Decision */}
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Verification Decision
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {['Verified', 'Flagged', 'Rejected'].map(st => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setReviewStatus(st as ReviewStatus)}
                        className={`py-2 rounded-xl border text-xs font-bold transition ${
                          reviewStatus === st
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Risk Category */}
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Risk Category
                  </label>
                  <select
                    value={riskCategory}
                    onChange={(e) => setRiskCategory(e.target.value as RiskCategory)}
                    className="w-full p-2.5 rounded-xl border border-slate-300 text-xs bg-white font-medium"
                  >
                    <option value="Low">Low (Stable Flow, Intact Catchment)</option>
                    <option value="Medium">Medium (Discharge Decline or Debris)</option>
                    <option value="High">High (Substantial Drying or Silt Inflow)</option>
                    <option value="Critical">Critical (Completely Dry or Structure Failure)</option>
                  </select>
                </div>

                {/* Risk Explanation */}
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Risk Explanation & Justification
                  </label>
                  <input
                    type="text"
                    value={riskExplanation}
                    onChange={(e) => setRiskExplanation(e.target.value)}
                    placeholder="e.g. Uphill excavation has altered local percolation..."
                    className="w-full p-2.5 rounded-xl border border-slate-300 text-xs"
                  />
                </div>

                {/* Internal Notes */}
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Internal Technical Reviewer Notes (Protected from Public)
                  </label>
                  <textarea
                    rows={3}
                    value={internalNotes}
                    onChange={(e) => setInternalNotes(e.target.value)}
                    placeholder="Confidential notes for Jal Sansthan and field units..."
                    className="w-full p-2.5 rounded-xl border border-slate-300 text-xs"
                  />
                </div>

                {/* Schedule Inspection Shortcut */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedReport(null);
                      onNavigate('inspections', selectedReport.spring_id);
                    }}
                    className="text-xs font-semibold text-spring-600 hover:text-spring-800 flex items-center space-x-1"
                  >
                    <Calendar className="h-3.5 w-3.5" />
                    <span>Assign Field Visit For This Spring →</span>
                  </button>

                  <button
                    disabled={isSaving}
                    onClick={handleSaveVerification}
                    className="px-5 py-2.5 bg-spring-600 hover:bg-spring-700 text-white rounded-xl font-bold text-xs shadow transition flex items-center space-x-1.5"
                  >
                    {isSaving && <RefreshCw className="h-3.5 w-3.5 animate-spin" />}
                    <span>Confirm Verification</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
};
