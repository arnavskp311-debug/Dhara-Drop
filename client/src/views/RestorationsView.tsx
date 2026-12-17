import React, { useState, useEffect } from 'react';
import {
  PlusCircle,
  XCircle,
  ExternalLink,
  Info
} from 'lucide-react';
import { api } from '../services/api';
import { RestorationAction, Spring } from '../types';
import { useLanguage } from '../context/LanguageContext';

const INTERVENTION_TYPES = [
  'Catchment Protection',
  'Native Vegetation Afforestation',
  'Erosion Control & Check Dams',
  'Recharge Area Contour Trenches',
  'Spring-Shed Management',
  'Masonry Heritage Repair'
];

interface RestorationsViewProps {
  onNavigate: (view: string, param?: any) => void;
}

export const RestorationsView: React.FC<RestorationsViewProps> = ({ onNavigate }) => {
  const { language } = useLanguage();
  const isHi = language === 'hi';

  const [restorations, setRestorations] = useState<RestorationAction[]>([]);
  const [springs, setSprings] = useState<Spring[]>([]);
  const [loading, setLoading] = useState(true);

  // Propose Modal
  const [proposeModalOpen, setProposeModalOpen] = useState(false);
  const [springId, setSpringId] = useState('');
  const [title, setTitle] = useState('');
  const [interventionType, setInterventionType] = useState('Recharge Area Contour Trenches');
  const [description, setDescription] = useState('');
  const [assignedOrganization, setAssignedOrganization] = useState('');
  const [preFlowLpm, setPreFlowLpm] = useState('0.8');

  // Update Status Modal
  const [selectedAction, setSelectedAction] = useState<RestorationAction | null>(null);
  const [newStatus, setNewStatus] = useState<string>('Completed');
  const [postFlowLpm, setPostFlowLpm] = useState('');
  const [followUpNotes, setFollowUpNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchRestorations = async () => {
    setLoading(true);
    try {
      const [resRes, sprRes] = await Promise.all([
        api.getRestorations(),
        api.getSprings()
      ]);
      setRestorations(resRes.restorations);
      setSprings(sprRes.springs);
    } catch (err) {
      console.error('Failed to load restorations:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRestorations();
  }, []);

  const handleProposeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!springId || !title || !assignedOrganization) return;
    setIsSubmitting(true);
    try {
      await api.proposeRestoration({
        spring_id: springId,
        title,
        intervention_type: interventionType,
        description,
        assigned_organization: assignedOrganization,
        pre_intervention_flow_lpm: parseFloat(preFlowLpm)
      });
      setIsSubmitting(false);
      setProposeModalOpen(false);
      fetchRestorations();
    } catch (err: any) {
      setIsSubmitting(false);
      alert(err.message || 'Failed to propose action');
    }
  };

  const handleUpdateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAction) return;
    setIsSubmitting(true);
    try {
      await api.updateRestoration(selectedAction.id, {
        status: newStatus as any,
        completion_date: newStatus === 'Completed' ? new Date().toISOString() : undefined,
        post_intervention_flow_lpm: postFlowLpm ? parseFloat(postFlowLpm) : null,
        follow_up_notes: followUpNotes
      });
      setIsSubmitting(false);
      setSelectedAction(null);
      fetchRestorations();
    } catch (err: any) {
      setIsSubmitting(false);
      alert(err.message || 'Failed to update');
    }
  };

  const getInterventionLabel = (type: string) => {
    if (!isHi) return type;
    switch (type) {
      case 'Catchment Protection': return 'जलग्रहण क्षेत्र संरक्षण (Catchment Protection)';
      case 'Native Vegetation Afforestation': return 'स्थानीय बांज/ओक वृक्षारोपण (Afforestation)';
      case 'Erosion Control & Check Dams': return 'कटाव रोकथाम व चेक डैम (Check Dams)';
      case 'Recharge Area Contour Trenches': return 'कंटूर ट्रेंच/खाल-चाल निर्माण (Contour Trenches)';
      case 'Spring-Shed Management': return 'स्प्रिंग-शेड प्रबंधन (Spring-Shed Management)';
      case 'Masonry Heritage Repair': return 'नौला/धारा पारंपरिक चिनाई मरम्मत (Heritage Repair)';
      default: return type;
    }
  };

  const getStatusLabel = (status: string) => {
    if (!isHi) return status;
    switch (status) {
      case 'Completed': return 'पूर्ण';
      case 'In Progress': return 'प्रगति पर';
      case 'Proposed': return 'प्रस्तावित';
      case 'Under Monitoring': return 'निगरानी में';
      default: return status;
    }
  };

  return (
    <div className="space-y-6 pb-20 animate-in fade-in">
      
      {/* Header */}
      <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {isHi ? 'जलग्रहण क्षेत्र पुनर्जीवन व स्प्रिंग-शेड कार्य' : 'Catchment Revival & Spring-Shed Restoration'}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {isHi 
              ? 'पारिस्थितिक हस्तक्षेप, बांज (ओक) वृक्षारोपण और सत्यापित प्रवाह परिणामों की निगरानी करें।'
              : 'Track ecological interventions, native broadleaf afforestation, and verified discharge outcomes.'}
          </p>
        </div>

        <button
          onClick={() => setProposeModalOpen(true)}
          className="inline-flex items-center justify-center space-x-1.5 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold shadow-xs transition-all active:scale-[0.98]"
        >
          <PlusCircle className="h-4 w-4" />
          <span>{isHi ? 'पुनर्जीवन कार्य प्रस्तावित करें' : 'Propose Restoration Action'}</span>
        </button>
      </div>

      {/* Hydrogeological Advisory Banner */}
      <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-xl text-xs text-emerald-950 flex items-start space-x-2.5">
        <Info className="h-4 w-4 text-emerald-700 flex-shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <span className="font-bold">{isHi ? 'वैज्ञानिक पुनर्जीवन प्रोटोकॉल: ' : 'Scientific Revival Protocol: '}</span>
          <span>
            {isHi 
              ? 'पुनर्जीवन सिफारिशें संरचनात्मक भूविज्ञान, दरारों और जल संभरण मानचित्रण पर आधारित होनी चाहिए। भूजल पुनर्भरण सुनिश्चित करने के लिए केवल अनुमान के बजाय निरंतर स्थलीय प्रवाह माप आवश्यक हैं।'
              : 'Restoration recommendations must be grounded in structural geology, dip-slope fractures, and recharge mapping. Recharging aquifers requires verified follow-up measurements rather than assuming automatic intervention success.'}
          </span>
        </div>
      </div>

      {/* Restorations List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {loading ? (
          <div className="col-span-2 py-16 text-center text-slate-400 text-xs">
            {isHi ? 'पुनर्जीवन कार्य लोड हो रहे हैं...' : 'Loading restoration programs...'}
          </div>
        ) : restorations.length === 0 ? (
          <div className="col-span-2 py-16 text-center bg-white rounded-2xl border border-slate-200 text-slate-400 text-xs">
            {isHi ? 'वर्तमान में कोई पुनर्जीवन कार्य दर्ज नहीं है।' : 'No restoration interventions logged yet.'}
          </div>
        ) : (
          restorations.map(action => (
            <div
              key={action.id}
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-forest-300 transition space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono text-slate-400 font-bold">{action.id}</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                    action.status === 'Completed'
                      ? 'bg-emerald-100 text-emerald-800'
                      : action.status === 'In Progress'
                      ? 'bg-sky-100 text-sky-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}>
                    {getStatusLabel(action.status)}
                  </span>
                </div>

                <h3 className="font-bold text-sm text-slate-900">{action.title}</h3>
                <p className="text-xs text-slate-500">
                  {isHi ? 'लक्षित स्रोत:' : 'Target:'} <strong className="text-slate-800">{action.spring_name || action.spring_id}</strong> ({action.village}, {action.district})
                </p>

                <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  {action.description}
                </p>

                <div className="grid grid-cols-2 gap-2 text-xs pt-1 font-mono">
                  <div className="bg-slate-50 p-2 rounded-lg border border-slate-200">
                    <span className="text-[10px] text-slate-400 block font-sans">
                      {isHi ? 'कार्य पूर्व प्रवाह' : 'Pre-Flow'}
                    </span>
                    <span className="font-bold text-slate-800">
                      {action.pre_intervention_flow_lpm !== null ? `${action.pre_intervention_flow_lpm} ${isHi ? 'ली/मिनट' : 'L/min'}` : 'N/A'}
                    </span>
                  </div>
                  <div className="bg-slate-50 p-2 rounded-lg border border-slate-200">
                    <span className="text-[10px] text-slate-400 block font-sans">
                      {isHi ? 'कार्य पश्चात परिणाम' : 'Post-Flow Outcome'}
                    </span>
                    <span className="font-bold text-emerald-700">
                      {action.post_intervention_flow_lpm !== null 
                        ? `${action.post_intervention_flow_lpm} ${isHi ? 'ली/मिनट' : 'L/min'}` 
                        : (isHi ? 'निगरानी जारी' : 'Monitoring')}
                    </span>
                  </div>
                </div>

                <div className="text-[11px] text-slate-500 pt-1">
                  {isHi ? 'नियुक्त टीम / संस्था:' : 'Assigned Team:'} <strong className="text-slate-700">{action.assigned_organization}</strong>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <button
                  onClick={() => onNavigate('spring_detail', action.spring_id)}
                  className="text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center space-x-1"
                >
                  <span>{isHi ? 'स्रोत प्रोफाइल' : 'Spring Profile'}</span>
                  <ExternalLink className="h-3 w-3" />
                </button>

                <button
                  onClick={() => {
                    setSelectedAction(action);
                    setNewStatus(action.status);
                    setPostFlowLpm(action.post_intervention_flow_lpm ? String(action.post_intervention_flow_lpm) : '');
                    setFollowUpNotes(action.follow_up_notes || '');
                  }}
                  className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold transition"
                >
                  {isHi ? 'प्रगति अपडेट करें →' : 'Update Progress →'}
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Propose Modal */}
      {proposeModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleProposeSubmit}
            className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in zoom-in-95"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-slate-900 text-base">
                {isHi ? 'जलग्रहण क्षेत्र पुनर्जीवन कार्य प्रस्तावित करें' : 'Propose Catchment Revival Action'}
              </h3>
              <button
                type="button"
                onClick={() => setProposeModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <XCircle className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">
                  {isHi ? 'लक्षित जल स्रोत *' : 'Target Spring *'}
                </label>
                <select
                  required
                  value={springId}
                  onChange={(e) => setSpringId(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 bg-white"
                >
                  <option value="">{isHi ? '-- स्रोत का चयन करें --' : '-- Choose spring --'}</option>
                  {springs.map(s => (
                    <option key={s.id} value={s.id}>{s.name} ({s.village}, {s.district})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">
                  {isHi ? 'पुनर्जीवन कार्यक्रम का शीर्षक *' : 'Intervention Program Title *'}
                </label>
                <input
                  type="text"
                  required
                  placeholder={isHi ? 'उदा. रिचार्ज क्षेत्र में कंटूर ट्रेंचिंग व बांज (ओक) रोपण' : 'e.g. Recharge-Shed Contour Trenching & Oak Planting'}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">
                  {isHi ? 'हस्तक्षेप का प्रकार *' : 'Intervention Type *'}
                </label>
                <select
                  value={interventionType}
                  onChange={(e) => setInterventionType(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 bg-white"
                >
                  {INTERVENTION_TYPES.map(t => (
                    <option key={t} value={t}>{getInterventionLabel(t)}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">
                  {isHi ? 'नियुक्त संस्था / वन पंचायत *' : 'Assigned Organization / Panchayat *'}
                </label>
                <input
                  type="text"
                  required
                  placeholder={isHi ? 'उदा. ग्राम वन पंचायत एवं केंद्रीय हिमालयी पर्यावरण संघ' : 'e.g. Van Panchayat & Central Himalayan Environment Assoc'}
                  value={assignedOrganization}
                  onChange={(e) => setAssignedOrganization(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">
                    {isHi ? 'कार्य पूर्व आधारभूत प्रवाह (लीटर/मिनट)' : 'Pre-Flow Baseline (L/min)'}
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={preFlowLpm}
                    onChange={(e) => setPreFlowLpm(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">
                  {isHi ? 'तकनीकी योजना व विस्तृत विवरण' : 'Technical Plan & Description'}
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={isHi ? 'ट्रेंचों की संख्या, स्थानीय वृक्ष प्रजातियां (बांज ओक, उतीस), चेक डैम की रूपरेखा...' : 'Outline numbers of trenches, indigenous tree species (Banjh Oak, Utis), check dams...'}
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setProposeModalOpen(false)}
                className="px-4 py-2 border border-slate-300 rounded-xl font-bold text-xs text-slate-700"
              >
                {isHi ? 'रद्द करें' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2 bg-forest-600 hover:bg-forest-700 text-white rounded-xl font-bold text-xs shadow"
              >
                {isHi ? 'कार्य योजना बनाएं' : 'Create Action Plan'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Update Progress Modal */}
      {selectedAction && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleUpdateSubmit}
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in zoom-in-95"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-extrabold text-slate-900 text-base">
                  {isHi ? 'पुनर्जीवन कार्य प्रगति अपडेट करें' : 'Update Restoration Progress'}
                </h3>
                <p className="text-xs text-slate-500">{selectedAction.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAction(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <XCircle className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">
                  {isHi ? 'स्थिति' : 'Status'}
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 bg-white"
                >
                  <option value="Proposed">{isHi ? 'प्रस्तावित (Proposed)' : 'Proposed'}</option>
                  <option value="In Progress">{isHi ? 'प्रगति पर (In Progress)' : 'In Progress'}</option>
                  <option value="Completed">{isHi ? 'पूर्ण (Completed)' : 'Completed'}</option>
                  <option value="Under Monitoring">{isHi ? 'निगरानी में (Under Monitoring)' : 'Under Monitoring'}</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">
                  {isHi ? 'कार्य पश्चात मापा गया प्रवाह (लीटर/मिनट)' : 'Measured Post-Intervention Flow (L/min)'}
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={postFlowLpm}
                  onChange={(e) => setPostFlowLpm(e.target.value)}
                  placeholder="e.g. 3.2"
                  className="w-full p-2.5 rounded-xl border border-slate-300 font-mono"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">
                  {isHi ? 'अनुवर्ती निगरानी टिप्पणियां' : 'Follow-Up Monitoring Notes'}
                </label>
                <textarea
                  rows={3}
                  value={followUpNotes}
                  onChange={(e) => setFollowUpNotes(e.target.value)}
                  placeholder={isHi ? 'मानसून बाद प्रवाह में सुधार, पौधों के जीवित रहने की दर आदि...' : 'Record post-monsoon discharge recovery, sapling survival rate...'}
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedAction(null)}
                className="px-4 py-2 border border-slate-300 rounded-xl font-bold text-xs text-slate-700"
              >
                {isHi ? 'रद्द करें' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-xs shadow"
              >
                {isHi ? 'अपडेट सहेजें' : 'Save Updates'}
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
};
