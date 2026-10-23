import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Activity,
  PlusCircle,
  CheckCircle2,
  Clock,
  Thermometer,
  Droplets,
  FileText,
  XCircle,
  ExternalLink
} from 'lucide-react';
import { api } from '../services/api';
import { FieldVisit, Spring } from '../types';
import { useAuth } from '../context/AuthContext';

interface InspectionsViewProps {
  initialSpringId?: string;
  onNavigate: (view: string, param?: any) => void;
}

export const InspectionsView: React.FC<InspectionsViewProps> = ({ initialSpringId, onNavigate }) => {
  const { isPrivileged } = useAuth();
  const [inspections, setInspections] = useState<FieldVisit[]>([]);
  const [springs, setSprings] = useState<Spring[]>([]);
  const [loading, setLoading] = useState(true);

  // Schedule Modal
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [selectedSpringId, setSelectedSpringId] = useState(initialSpringId || '');
  const [assignedOfficer, setAssignedOfficer] = useState('Vikram Bisht (Field Unit)');
  const [scheduledDate, setScheduledDate] = useState(new Date().toISOString().slice(0, 10));
  const [scheduleNotes, setScheduleNotes] = useState('');

  // Complete Visit Modal
  const [selectedVisit, setSelectedVisit] = useState<FieldVisit | null>(null);
  const [measuredDischargeLpm, setMeasuredDischargeLpm] = useState('4.2');
  const [measurementMethod, setMeasurementMethod] = useState('Bucket & Stopwatch');
  const [waterPh, setWaterPh] = useState('7.2');
  const [waterTempC, setWaterTempC] = useState('12.5');
  const [labSampleId, setLabSampleId] = useState('');
  const [fieldNotes, setFieldNotes] = useState('');
  const [potabilityTested, setPotabilityTested] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchInspections = async () => {
    setLoading(true);
    try {
      const [inspRes, springRes] = await Promise.all([
        api.getInspections(),
        api.getSprings()
      ]);
      setInspections(inspRes.inspections);
      setSprings(springRes.springs);
    } catch (err) {
      console.error('Failed to load inspections:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInspections();
  }, []);

  const handleScheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSpringId || !assignedOfficer || !scheduledDate) return;
    setIsSubmitting(true);
    try {
      await api.scheduleInspection({
        springId: selectedSpringId,
        assignedOfficer,
        scheduledDate,
        notes: scheduleNotes
      });
      setIsSubmitting(false);
      setScheduleModalOpen(false);
      fetchInspections();
    } catch (err: any) {
      setIsSubmitting(false);
      alert(err.message || 'Failed to schedule');
    }
  };

  const handleCompleteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVisit) return;
    setIsSubmitting(true);
    try {
      await api.completeInspection(selectedVisit.id, {
        status: 'Completed',
        measured_discharge_lpm: parseFloat(measuredDischargeLpm),
        measurement_method: measurementMethod,
        water_ph: parseFloat(waterPh),
        water_temperature_c: parseFloat(waterTempC),
        lab_sample_id: labSampleId || null,
        field_notes: fieldNotes,
        potability_tested: potabilityTested
      });
      setIsSubmitting(false);
      setSelectedVisit(null);
      fetchInspections();
    } catch (err: any) {
      setIsSubmitting(false);
      alert(err.message || 'Failed to complete visit');
    }
  };

  return (
    <div className="space-y-6 pb-20 animate-in fade-in">
      
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Field Inspection & Flow Verification
          </h1>
          <p className="text-xs text-slate-500">
            Schedule on-site visits, record measured discharge (L/min), and log laboratory sampling.
          </p>
        </div>

        <button
          onClick={() => setScheduleModalOpen(true)}
          className="flex items-center justify-center space-x-1.5 px-4 py-2.5 bg-spring-600 hover:bg-spring-700 text-white rounded-xl text-xs font-bold shadow transition"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Schedule Field Visit</span>
        </button>
      </div>

      {/* Inspections Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-500 uppercase font-bold text-[10px] border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Inspection ID</th>
                <th className="py-3 px-4">Target Spring</th>
                <th className="py-3 px-4">Assigned Officer</th>
                <th className="py-3 px-4">Scheduled Date</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Measured Flow (L/min)</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">Loading field visits...</td>
                </tr>
              ) : inspections.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">No field visits scheduled yet.</td>
                </tr>
              ) : (
                inspections.map((visit) => (
                  <tr key={visit.id} className="hover:bg-slate-50 transition">
                    <td className="py-3 px-4 font-mono font-bold text-slate-800">{visit.id}</td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900">{visit.spring_name || visit.spring_id}</div>
                      <div className="text-[11px] text-slate-500">{visit.village}, {visit.district}</div>
                    </td>
                    <td className="py-3 px-4 text-slate-700">{visit.assigned_officer}</td>
                    <td className="py-3 px-4 text-slate-500">
                      {new Date(visit.scheduled_date).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        visit.status === 'Completed' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {visit.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-spring-700">
                      {visit.measured_discharge_lpm !== null && visit.measured_discharge_lpm !== undefined
                        ? `${visit.measured_discharge_lpm} L/min`
                        : '—'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {visit.status === 'Scheduled' ? (
                        <button
                          onClick={() => setSelectedVisit(visit)}
                          className="px-3 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-bold text-[11px] transition"
                        >
                          Record Flow →
                        </button>
                      ) : (
                        <button
                          onClick={() => onNavigate('spring_detail', visit.spring_id)}
                          className="text-spring-600 hover:underline font-semibold text-[11px]"
                        >
                          View Spring
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Schedule Modal */}
      {scheduleModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleScheduleSubmit}
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in zoom-in-95"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-slate-900 text-base">Schedule Field Visit</h3>
              <button
                type="button"
                onClick={() => setScheduleModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <XCircle className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Target Spring *</label>
                <select
                  required
                  value={selectedSpringId}
                  onChange={(e) => setSelectedSpringId(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 bg-white"
                >
                  <option value="">-- Choose spring --</option>
                  {springs.map(s => (
                    <option key={s.id} value={s.id}>{s.name} ({s.village}, {s.district})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Assigned Field Officer *</label>
                <input
                  type="text"
                  required
                  value={assignedOfficer}
                  onChange={(e) => setAssignedOfficer(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Scheduled Visit Date *</label>
                <input
                  type="date"
                  required
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Visit Directives & Notes</label>
                <textarea
                  rows={2}
                  value={scheduleNotes}
                  onChange={(e) => setScheduleNotes(e.target.value)}
                  placeholder="e.g. Conduct bucket calibration and take pH readings..."
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setScheduleModalOpen(false)}
                className="px-4 py-2 border border-slate-300 rounded-xl font-bold text-xs text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2 bg-spring-600 hover:bg-spring-700 text-white rounded-xl font-bold text-xs shadow"
              >
                Schedule Visit
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Complete Inspection Modal */}
      {selectedVisit && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCompleteSubmit}
            className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in zoom-in-95"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-extrabold text-slate-900 text-base">Record Field Inspection Results</h3>
                <p className="text-xs text-slate-500">{selectedVisit.spring_name} ({selectedVisit.id})</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedVisit(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <XCircle className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Measured Discharge (L/min) *</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={measuredDischargeLpm}
                    onChange={(e) => setMeasuredDischargeLpm(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Measurement Method *</label>
                  <select
                    value={measurementMethod}
                    onChange={(e) => setMeasurementMethod(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-300 bg-white"
                  >
                    <option value="Bucket & Stopwatch">Bucket & Stopwatch</option>
                    <option value="V-Notch Weir">V-Notch Weir</option>
                    <option value="Current Meter">Current Meter</option>
                    <option value="Visual Estimate">Visual Estimate</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Water pH</label>
                  <input
                    type="number"
                    step="0.1"
                    value={waterPh}
                    onChange={(e) => setWaterPh(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-mono"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Water Temperature (°C)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={waterTempC}
                    onChange={(e) => setWaterTempC(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Lab Sample ID / Reference</label>
                <input
                  type="text"
                  placeholder="e.g. LAB-UK-2026-8841"
                  value={labSampleId}
                  onChange={(e) => setLabSampleId(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Field Observation Notes</label>
                <textarea
                  rows={2}
                  value={fieldNotes}
                  onChange={(e) => setFieldNotes(e.target.value)}
                  placeholder="Detailed hydrological observations..."
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                />
              </div>

              <label className="flex items-center space-x-2 p-2.5 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer">
                <input
                  type="checkbox"
                  checked={potabilityTested}
                  onChange={(e) => setPotabilityTested(e.target.checked)}
                  className="h-4 w-4 text-spring-600 rounded"
                />
                <span className="font-semibold text-slate-800">Water sample sent for coliform bacteriological lab test</span>
              </label>
            </div>

            <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedVisit(null)}
                className="px-4 py-2 border border-slate-300 rounded-xl font-bold text-xs text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs shadow"
              >
                Save Inspection Record
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
};
