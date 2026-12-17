import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  Droplets,
  Calendar,
  Layers,
  AlertTriangle,
  ShieldCheck,
  Info,
  Clock
} from 'lucide-react';
import { api } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { AnimatedNumber } from '../components/common/useAnimatedNumber';

const UTTARAKHAND_DISTRICTS = [
  'ALL',
  'Almora', 'Bageshwar', 'Chamoli', 'Champawat', 'Dehradun',
  'Haridwar', 'Nainital', 'Pauri Garhwal', 'Pithoragarh',
  'Rudraprayag', 'Tehri Garhwal', 'Udham Singh Nagar', 'Uttarkashi'
];

interface DashboardViewProps {
  onNavigate: (view: string, param?: any) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onNavigate }) => {
  const { t, language } = useLanguage();
  const isHi = language === 'hi';
  const [district, setDistrict] = useState('ALL');
  const [includeDemo, setIncludeDemo] = useState(true);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadMetrics() {
      setLoading(true);
      try {
        const res = await api.getDashboardAnalytics(district, includeDemo);
        setData(res);
      } catch (err) {
        console.error('Failed to load dashboard metrics:', err);
      } finally {
        setLoading(false);
      }
    }
    loadMetrics();
  }, [district, includeDemo]);

  if (loading || !data) {
    return (
      <div className="py-24 text-center text-slate-400 space-y-3">
        <Droplets className="h-8 w-8 mx-auto animate-bounce text-spring-500" />
        <p className="text-sm font-semibold">Calculating spring health metrics from database...</p>
      </div>
    );
  }

  const { metrics, districtDistribution, flowDistribution, sourceTypeDistribution, measuredFlowTrends, dataCoverageNotice } = data;

  return (
    <div className="space-y-6 pb-20 animate-in fade-in">
      
      {/* Header & Controls */}
      <div className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {isHi ? 'उत्तराखंड जल स्रोत स्वास्थ्य विश्लेषण' : 'Uttarakhand Spring Health Analytics'}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {isHi ? 'गढ़वाल व कुमाऊं क्षेत्र के प्रामाणिक डेटाबेस अभिलेखों का सांख्यिकीय संकलन।' : 'Quantitative aggregation from canonical database records across Garhwal & Kumaon.'}
          </p>
        </div>

        <div className="flex items-center space-x-2 text-xs">
          <select
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            aria-label="Filter by Uttarakhand District"
            className="p-2 rounded-lg border border-slate-300 bg-white font-medium text-slate-700 text-xs focus:ring-1 focus:ring-sky-600 focus:border-sky-600"
          >
            <option value="ALL">{isHi ? 'सभी उत्तराखंड जनपद' : 'All Uttarakhand Districts'}</option>
            {UTTARAKHAND_DISTRICTS.filter(d => d !== 'ALL').map(d => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>

          <label className="flex items-center space-x-1.5 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg cursor-pointer text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              checked={includeDemo}
              onChange={(e) => setIncludeDemo(e.target.checked)}
              className="h-3.5 w-3.5 text-sky-600 rounded border-slate-300"
            />
            <span className="text-[11px] font-semibold text-slate-600">
              {isHi ? 'डेमो रिकॉर्ड्स' : 'Demo Records'}
            </span>
          </label>
        </div>
      </div>

      {/* Honest Data Coverage Notice */}
      <div className="p-4 bg-amber-50/80 border border-amber-200 rounded-xl text-xs text-amber-950 flex items-start space-x-2.5">
        <Info className="h-4 w-4 text-amber-700 flex-shrink-0 mt-0.5" />
        <div>
          <span className="font-bold">{isHi ? 'सामुदायिक डेटा कवरेज सूचना: ' : 'Crowdsourced Data Coverage Notice: '}</span>
          <span>{dataCoverageNotice.disclaimer}</span>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-1.5 card-lift relative overflow-hidden before:absolute before:top-0 before:left-0 before:right-0 before:h-1 before:bg-sky-600">
          <div className="text-slate-500 text-xs font-semibold uppercase tracking-wider flex items-center justify-between">
            <span>{t('totalSprings')}</span>
            <Droplets className="h-4 w-4 text-sky-700" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold tabular-nums text-slate-900">
            <AnimatedNumber value={metrics.totalSprings} />
          </div>
          <p className="text-[11px] text-slate-500">
            {isHi ? 'कुल पंजीकृत पर्वतीय जल स्रोत' : 'Total registered mountain springs'}
          </p>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-1.5 card-lift relative overflow-hidden before:absolute before:top-0 before:left-0 before:right-0 before:h-1 before:bg-slate-500">
          <div className="text-slate-500 text-xs font-semibold uppercase tracking-wider flex items-center justify-between">
            <span>{t('totalReports')}</span>
            <BarChart3 className="h-4 w-4 text-slate-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold tabular-nums text-slate-900">
            <AnimatedNumber value={metrics.totalReports} />
          </div>
          <p className="text-[11px] text-slate-500">
            {isHi ? 'जमीनी अवलोकन रिपोर्टें' : 'Field observations submitted'}
          </p>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-1.5 card-lift relative overflow-hidden before:absolute before:top-0 before:left-0 before:right-0 before:h-1 before:bg-emerald-600">
          <div className="text-emerald-800 text-xs font-semibold uppercase tracking-wider flex items-center justify-between">
            <span>{t('verifiedNormalFlow')}</span>
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold tabular-nums text-emerald-700">
            <AnimatedNumber value={metrics.verifiedNormal} />
          </div>
          <p className="text-[11px] text-slate-500">
            {isHi ? 'पर्याप्त स्थिर प्रवाह पुष्ट' : 'Confirmed healthy flow'}
          </p>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-1.5 card-lift relative overflow-hidden before:absolute before:top-0 before:left-0 before:right-0 before:h-1 before:bg-rose-600">
          <div className="text-rose-800 text-xs font-semibold uppercase tracking-wider flex items-center justify-between">
            <span>{t('verifiedDriedSprings')}</span>
            <AlertTriangle className="h-4 w-4 text-rose-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold tabular-nums text-rose-700">
            <AnimatedNumber value={metrics.verifiedDry} />
          </div>
          <p className="text-[11px] text-slate-500">
            {isHi ? 'सूखे / आपातकालीन हस्तक्षेप आवश्यक' : 'Dried / critical intervention needed'}
          </p>
        </div>
      </div>

      {/* Secondary Operational Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <button
          onClick={() => onNavigate('review_queue')}
          className="bg-white p-4 rounded-xl border border-slate-200 flex items-center justify-between text-left hover:border-amber-400 hover:shadow-xs transition card-lift btn-arcade"
        >
          <div>
            <span className="text-slate-400 block text-[10px] font-bold uppercase">
              {isHi ? 'समीक्षा प्रतीक्षित' : 'Awaiting Review'}
            </span>
            <span className="text-lg font-bold text-amber-600">
              <AnimatedNumber value={metrics.awaitingVerification} />
            </span>
          </div>
          <Clock className="h-5 w-5 text-amber-500" />
        </button>

        <button
          onClick={() => onNavigate('map')}
          className="bg-white p-4 rounded-xl border border-slate-200 flex items-center justify-between text-left hover:border-sky-300 hover:shadow-xs transition card-lift btn-arcade"
        >
          <div>
            <span className="text-slate-400 block text-[10px] font-bold uppercase">
              {isHi ? 'पुराने (>60 दिन)' : 'Stale (>60 Days)'}
            </span>
            <span className="text-lg font-bold text-slate-600">
              <AnimatedNumber value={metrics.staleObservations} />
            </span>
          </div>
          <Clock className="h-5 w-5 text-slate-400" />
        </button>

        <button
          onClick={() => onNavigate('inspections')}
          className="bg-white p-4 rounded-xl border border-slate-200 flex items-center justify-between text-left hover:border-sky-400 hover:shadow-xs transition card-lift btn-arcade"
        >
          <div>
            <span className="text-slate-400 block text-[10px] font-bold uppercase">
              {isHi ? 'क्षेत्रीय निरीक्षण' : 'Field Visits'}
            </span>
            <span className="text-lg font-bold text-sky-700">
              {isHi ? `${metrics.completedInspections} पूर्ण / ${metrics.pendingInspections} नियत` : `${metrics.completedInspections} done / ${metrics.pendingInspections} sched`}
            </span>
          </div>
          <Calendar className="h-5 w-5 text-sky-500" />
        </button>

        <button
          onClick={() => onNavigate('restorations')}
          className="bg-white p-4 rounded-xl border border-slate-200 flex items-center justify-between text-left hover:border-emerald-400 hover:shadow-xs transition card-lift btn-arcade"
        >
          <div>
            <span className="text-slate-400 block text-[10px] font-bold uppercase">
              {isHi ? 'पुनर्जीवन कार्य' : 'Restoration Actions'}
            </span>
            <span className="text-lg font-bold text-emerald-700">
              {isHi ? `${metrics.activeRestorations} सक्रिय` : `${metrics.activeRestorations} active`}
            </span>
          </div>
          <Layers className="h-5 w-5 text-emerald-500" />
        </button>
      </div>

      {/* Breakdown Charts Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* District Distribution Bar Chart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-900 text-sm">
              {isHi ? 'जनपद अनुसार रिपोर्टें' : 'Reports by District'}
            </h2>
            <span className="text-xs text-slate-400">{isHi ? 'संख्या' : 'Count'}</span>
          </div>

          <div className="space-y-2.5">
            {districtDistribution.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                {isHi ? 'इस फिल्टर में कोई रिपोर्ट नहीं मिली' : 'No reports recorded in this filter'}
              </div>
            ) : (
              districtDistribution.map((d: any) => {
                const max = Math.max(...districtDistribution.map((x: any) => x.count), 1);
                const pct = Math.round((d.count / max) * 100);
                return (
                  <div key={d.district} className="space-y-1 text-xs">
                    <div className="flex justify-between font-medium">
                      <span className="text-slate-700">{d.district}</span>
                      <span className="font-bold text-slate-900">{d.count}</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                      <div
                        className="bg-sky-600 h-full rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Source Type & Flow Condition Distributions */}
        <div className="space-y-6">
          {/* Source Type Breakdown */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-slate-900 text-sm">
                {isHi ? 'पारंपरिक जल स्रोत प्रकार' : 'Traditional Spring Typology'}
              </h2>
              <span className="text-xs text-slate-400">{isHi ? 'इन्वेंट्री' : 'Inventory'}</span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              {sourceTypeDistribution.map((st: any) => (
                <div key={st.source_type} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                  <span className="text-slate-500 block text-[11px] font-semibold">
                    {isHi ? (st.source_type === 'Dhara' ? 'धारा (Dhara)' : st.source_type === 'Naula' ? 'नौला (Naula)' : st.source_type) : st.source_type}
                  </span>
                  <span className="text-lg font-extrabold text-slate-900">{st.count}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Flow Condition Distribution */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-slate-900 text-sm">
                {isHi ? 'प्रवाह स्थिति वर्गीकरण अनुपात' : 'Reported Flow Status Breakdown'}
              </h2>
              <span className="text-xs text-slate-400">{isHi ? 'अनुपात' : 'Ratio'}</span>
            </div>

            <div className="space-y-3">
              {flowDistribution.map((f: any) => {
                let bg = 'bg-slate-500';
                if (f.flow_status === 'Normal') bg = 'bg-emerald-500';
                else if (f.flow_status === 'Trickling') bg = 'bg-amber-500';
                else if (f.flow_status === 'Completely Dried') bg = 'bg-red-500';

                const total = metrics.totalReports || 1;
                const pct = Math.round((f.count / total) * 100);

                const flowLabel = isHi
                  ? (f.flow_status === 'Normal' ? 'सामान्य प्रवाह' : f.flow_status === 'Trickling' ? 'कम / बूंद-बूंद बहाव' : f.flow_status === 'Completely Dried' ? 'पूरी तरह सूखा' : 'अनिर्धारित')
                  : f.flow_status;

                return (
                  <div key={f.flow_status} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                    <div className="flex justify-between font-bold">
                      <span className="text-slate-800">{flowLabel}</span>
                      <span className="text-slate-600">{f.count} ({pct}%)</span>
                    </div>
                    <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                      <div className={`${bg} h-full rounded-full`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

      </div>

      {/* Historical Measured Flow Trends */}
      {measuredFlowTrends && measuredFlowTrends.length > 0 && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold text-slate-900 text-sm">
                {isHi ? 'ऐतिहासिक मापा गया प्रवाह (क्षेत्र निरीक्षण)' : 'Historical Measured Discharge Trends (Field Visits)'}
              </h2>
              <p className="text-xs text-slate-500">
                {isHi ? 'क्षेत्रीय निरीक्षण इकाइयों द्वारा सत्यापित प्रवाह दर (लीटर प्रति मिनट)।' : 'Comparable numerical flow measurements (Litres per Minute) verified by field inspection units.'}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-500 uppercase font-bold text-[10px] border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">{isHi ? 'स्रोत का नाम' : 'Spring Name'}</th>
                  <th className="py-2.5 px-3">{isHi ? 'जनपद' : 'District'}</th>
                  <th className="py-2.5 px-3">{isHi ? 'दिनांक' : 'Date'}</th>
                  <th className="py-2.5 px-3">{isHi ? 'मापा गया प्रवाह' : 'Measured Discharge'}</th>
                  <th className="py-2.5 px-3">{isHi ? 'मापन विधि' : 'Measurement Method'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {measuredFlowTrends.map((t: any, idx: number) => (
                  <tr key={idx} className="hover:bg-slate-50 transition">
                    <td className="py-2.5 px-3 font-semibold text-slate-900">{t.spring_name}</td>
                    <td className="py-2.5 px-3 text-slate-600">{t.district}</td>
                    <td className="py-2.5 px-3 text-slate-500">{new Date(t.visit_date).toLocaleDateString()}</td>
                    <td className="py-2.5 px-3 font-mono font-bold text-sky-700">{t.measured_discharge_lpm} L/min</td>
                    <td className="py-2.5 px-3 text-slate-600">{t.measurement_method}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};
