import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Droplets,
  Calendar,
  MapPin,
  ShieldCheck,
  AlertTriangle,
  PlusCircle,
  Clock,
  Layers,
  Thermometer,
  FileText,
  Activity,
  Sparkles
} from 'lucide-react';
import { api } from '../services/api';
import { Spring, Report, FieldVisit, RestorationAction } from '../types';

interface SpringDetailViewProps {
  springId: string;
  onBack: () => void;
  onReportSpring: () => void;
}

export const SpringDetailView: React.FC<SpringDetailViewProps> = ({
  springId,
  onBack,
  onReportSpring
}) => {
  const [spring, setSpring] = useState<Spring | null>(null);
  const [reports, setReports] = useState<Report[]>([]);
  const [fieldVisits, setFieldVisits] = useState<FieldVisit[]>([]);
  const [restorationActions, setRestorationActions] = useState<RestorationAction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadSpringData() {
      setLoading(true);
      try {
        const data = await api.getSpringById(springId);
        setSpring(data.spring);
        setReports(data.reports);
        setFieldVisits(data.fieldVisits);
        setRestorationActions(data.restorationActions);
      } catch (err) {
        console.error('Failed to load spring:', err);
      } finally {
        setLoading(false);
      }
    }
    loadSpringData();
  }, [springId]);

  if (loading) {
    return (
      <div className="py-24 text-center text-slate-400 space-y-3">
        <Droplets className="h-8 w-8 mx-auto animate-bounce text-spring-500" />
        <p className="text-sm font-semibold">Loading spring historical records...</p>
      </div>
    );
  }

  if (!spring) {
    return (
      <div className="py-20 text-center space-y-4">
        <p className="text-slate-600 font-bold">Spring profile not found.</p>
        <button
          onClick={onBack}
          className="px-4 py-2 bg-slate-200 text-slate-800 rounded-lg text-xs font-semibold"
        >
          Return to Previous Page
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20 animate-in fade-in">
      
      {/* Top Back Navigation */}
      <button
        onClick={onBack}
        className="flex items-center space-x-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Directory</span>
      </button>

      {/* Spring Profile Header */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-spring-100 text-spring-800">
                {spring.source_type}
              </span>
              <span className="text-xs font-mono text-slate-400">{spring.id}</span>
              {spring.is_demo === 1 && (
                <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                  DEMO RECORD
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {spring.name}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 flex items-center space-x-1.5">
              <MapPin className="h-4 w-4 text-slate-400" />
              <span>{spring.village}, {spring.district}, Uttarakhand</span>
              {spring.elevation_m && <span>• Elevation: {spring.elevation_m}m</span>}
            </p>
          </div>

          <button
            onClick={onReportSpring}
            className="flex items-center justify-center space-x-2 px-5 py-3 rounded-xl bg-spring-600 hover:bg-spring-700 text-white font-bold text-xs sm:text-sm shadow transition"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Submit Observation</span>
          </button>
        </div>

        {/* Quick Attributes */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-100 text-xs">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Total Reports</span>
            <span className="text-base font-bold text-slate-800">{reports.length} observations</span>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Field Inspections</span>
            <span className="text-base font-bold text-slate-800">{fieldVisits.length} visits</span>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Revival Actions</span>
            <span className="text-base font-bold text-slate-800">{restorationActions.length} interventions</span>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Current Status</span>
            <span className="text-base font-bold text-emerald-700 capitalize">{spring.status}</span>
          </div>
        </div>
      </div>

      {/* Verified Field Measurements (Discharge L/min) */}
      {fieldVisits.length > 0 && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center space-x-2">
            <Activity className="h-5 w-5 text-spring-600" />
            <h2 className="font-bold text-slate-900 text-base">
              Verified Field Inspections & Measured Discharge
            </h2>
          </div>

          <div className="space-y-3">
            {fieldVisits.map((v) => (
              <div key={v.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-slate-900">{v.assigned_officer}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                      {v.status}
                    </span>
                  </div>
                  <span className="text-slate-400">{new Date(v.scheduled_date).toLocaleDateString()}</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 font-mono">
                  {v.measured_discharge_lpm !== null && (
                    <div className="bg-white p-2 rounded-lg border border-slate-200">
                      <span className="text-[10px] text-slate-400 block font-sans">Discharge Rate</span>
                      <span className="font-bold text-spring-700 text-sm">{v.measured_discharge_lpm} L/min</span>
                    </div>
                  )}
                  {v.measurement_method && (
                    <div className="bg-white p-2 rounded-lg border border-slate-200">
                      <span className="text-[10px] text-slate-400 block font-sans">Method</span>
                      <span className="font-bold text-slate-700">{v.measurement_method}</span>
                    </div>
                  )}
                  {v.water_ph !== null && (
                    <div className="bg-white p-2 rounded-lg border border-slate-200">
                      <span className="text-[10px] text-slate-400 block font-sans">Water pH</span>
                      <span className="font-bold text-slate-700">{v.water_ph}</span>
                    </div>
                  )}
                  {v.lab_sample_id && (
                    <div className="bg-white p-2 rounded-lg border border-slate-200">
                      <span className="text-[10px] text-slate-400 block font-sans">Lab Sample Ref</span>
                      <span className="font-bold text-slate-700">{v.lab_sample_id}</span>
                    </div>
                  )}
                </div>

                {v.field_notes && (
                  <p className="text-slate-600 italic pt-1">{v.field_notes}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Restoration Interventions History */}
      {restorationActions.length > 0 && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center space-x-2">
            <Layers className="h-5 w-5 text-forest-600" />
            <h2 className="font-bold text-slate-900 text-base">
              Catchment Revival & Spring-Shed Restoration Actions
            </h2>
          </div>

          <div className="space-y-3">
            {restorationActions.map(res => (
              <div key={res.id} className="p-4 rounded-xl bg-forest-50/40 border border-forest-200 space-y-2 text-xs">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="font-bold text-sm text-slate-900">{res.title}</div>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-forest-100 text-forest-800">
                    Status: {res.status}
                  </span>
                </div>
                <p className="text-slate-700 leading-relaxed">{res.description}</p>
                <div className="text-[11px] text-slate-500 pt-1 flex items-center justify-between">
                  <span>Assigned Agency: <strong className="text-slate-700">{res.assigned_organization}</strong></span>
                  <span>Type: <strong className="text-slate-700">{res.intervention_type}</strong></span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Historical Observations Timeline */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center space-x-2">
          <Clock className="h-5 w-5 text-slate-600" />
          <h2 className="font-bold text-slate-900 text-base">
            Crowd Observation Timeline ({reports.length})
          </h2>
        </div>

        <div className="space-y-4">
          {reports.map((report) => (
            <div key={report.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3 text-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/60 pb-2">
                <div className="flex items-center space-x-2">
                  <span className="font-bold font-mono text-slate-800">{report.id}</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    report.flow_status === 'Normal' ? 'bg-emerald-100 text-emerald-800' : report.flow_status === 'Completely Dried' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
                  }`}>
                    {report.flow_status}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-200 text-slate-700">
                    {report.review_status}
                  </span>
                </div>
                <span className="text-slate-400">
                  {new Date(report.observation_timestamp).toLocaleString()}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                {report.photo_url && (
                  <div className="sm:col-span-1 rounded-lg overflow-hidden border border-slate-200 bg-slate-900 aspect-video sm:aspect-square flex items-center justify-center">
                    <img src={report.photo_url} alt="Outlet" className="w-full h-full object-cover" />
                  </div>
                )}
                <div className="sm:col-span-3 space-y-2">
                  <p className="text-slate-700 leading-relaxed font-medium">
                    {report.user_notes || 'No observer notes provided.'}
                  </p>

                  <div className="flex flex-wrap gap-2 text-[11px] text-slate-600 pt-1">
                    {report.visible_erosion ? <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800">Erosion observed</span> : null}
                    {report.construction_nearby ? <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800">Nearby construction</span> : null}
                    {report.discoloration_debris ? <span className="px-2 py-0.5 rounded bg-red-100 text-red-800">Debris / sediment</span> : null}
                    {report.recent_rainfall ? <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-800">Recent rainfall</span> : null}
                  </div>

                  {/* AI Advisory Panel */}
                  {report.ai_analysis && (
                    <div className="p-2.5 rounded-lg bg-sky-50 border border-sky-200 text-sky-950 space-y-1 text-[11px]">
                      <div className="flex items-center space-x-1 font-bold text-sky-800">
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>AI Advisory Inspection Notice (Advisory Only)</span>
                      </div>
                      <p className="text-slate-600">
                        Features: {report.ai_analysis.detectedFeatures?.join('; ')}
                      </p>
                      <p className="text-slate-500 italic">
                        {report.ai_analysis.criticalDisclaimers?.[0]}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
