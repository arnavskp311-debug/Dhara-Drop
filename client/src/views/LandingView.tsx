import React, { useEffect, useState } from 'react';
import {
  Droplets,
  PlusCircle,
  MapPin,
  BarChart3,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  Layers,
  Compass,
  CheckCircle2,
  CalendarCheck,
  Shovel,
  Sparkles,
  Search
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../services/api';
import { LeafletMap } from '../components/LeafletMap';
import { Spring } from '../types';

interface LandingViewProps {
  onNavigate: (view: string, param?: any) => void;
}

export const LandingView: React.FC<LandingViewProps> = ({ onNavigate }) => {
  const { t, language } = useLanguage();
  const [metrics, setMetrics] = useState<any>(null);
  const [springs, setSprings] = useState<Spring[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [dashRes, springsRes] = await Promise.all([
          api.getDashboardAnalytics(),
          api.getSprings()
        ]);
        setMetrics(dashRes.metrics);
        setSprings(springsRes.springs.slice(0, 10));
      } catch (err) {
        console.error('Failed to load landing data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  return (
    <div className="space-y-10 pb-16">
      
      {/* Editorial Authority Hero */}
      <section className="relative bg-slate-900 text-white rounded-2xl p-6 sm:p-10 border border-slate-800 shadow-sm overflow-hidden">
        {/* Subtle geometric contour accent lines */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px]" />
        
        <div className="relative z-10 max-w-3xl space-y-5">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-xs font-medium text-slate-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>{language === 'hi' ? 'उत्तराखंड पर्वतीय जल स्रोत पुनर्जीवन मिशन • संयुक्त राष्ट्र SDG 6' : 'Uttarakhand Mountain Springs Revival Mission • UN SDG 6'}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-tight">
            {t('heroTitle')}
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal max-w-2xl">
            {t('heroDesc')}
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              onClick={() => onNavigate('report')}
              className="inline-flex items-center space-x-2 px-5 py-3 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs sm:text-sm shadow-xs transition-all active:scale-[0.98]"
            >
              <PlusCircle className="h-4 w-4" />
              <span>{t('btnReportSpring')}</span>
            </button>

            <button
              onClick={() => onNavigate('map')}
              className="inline-flex items-center space-x-2 px-4 py-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 font-medium text-xs sm:text-sm border border-slate-700 shadow-xs transition-all"
            >
              <MapPin className="h-4 w-4 text-sky-400" />
              <span>{t('btnExploreMap')}</span>
            </button>

            <button
              onClick={() => onNavigate('dashboard')}
              className="inline-flex items-center space-x-2 px-4 py-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 font-medium text-xs sm:text-sm border border-slate-700 shadow-xs transition-all"
            >
              <BarChart3 className="h-4 w-4 text-emerald-400" />
              <span>{t('btnViewDashboard')}</span>
            </button>

            <button
              onClick={() => onNavigate('track')}
              className="inline-flex items-center space-x-2 px-4 py-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 font-medium text-xs sm:text-sm border border-slate-700 shadow-xs transition-all"
            >
              <Search className="h-4 w-4 text-amber-400" />
              <span>{t('navTrackReport')}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Live Verified Impact Telemetry */}
      <section aria-label="Spring Health Telemetry" className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200/90 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase tracking-wider">
            <span>{language === 'hi' ? 'पंजीकृत स्रोत' : 'REGISTERED SPRINGS'}</span>
            <Droplets className="h-4 w-4 text-sky-700" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold tabular-nums text-slate-900 mt-2">
            {loading ? '...' : (metrics ? metrics.totalSprings : '—')}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            {language === 'hi' ? 'जनगणना में धारा व नौले' : 'Dharas & Naulas in census'}
          </div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200/90 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-emerald-800 text-xs font-semibold uppercase tracking-wider">
            <span>{language === 'hi' ? 'सत्यापित सामान्य' : 'VERIFIED NORMAL'}</span>
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold tabular-nums text-emerald-700 mt-2">
            {loading ? '...' : (metrics ? metrics.verifiedNormal : '—')}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            {language === 'hi' ? 'पर्याप्त स्थिर प्रवाह' : 'Sustained baseline discharge'}
          </div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200/90 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-rose-800 text-xs font-semibold uppercase tracking-wider">
            <span>{language === 'hi' ? 'सूखे / संकटग्रस्त' : 'DRIED / AT RISK'}</span>
            <AlertTriangle className="h-4 w-4 text-rose-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold tabular-nums text-rose-700 mt-2">
            {loading ? '...' : (metrics ? metrics.urgentReview : '—')}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            {language === 'hi' ? 'त्वरित स्थलीय सहायता' : 'Urgent field triage needed'}
          </div>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200/90 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-sky-800 text-xs font-semibold uppercase tracking-wider">
            <span>{language === 'hi' ? 'पुनर्जीवन कार्य' : 'RESTORATION PROJECTS'}</span>
            <Layers className="h-4 w-4 text-sky-700" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold tabular-nums text-sky-700 mt-2">
            {loading ? '...' : (metrics ? (metrics.activeRestorations + metrics.completedRestorations) : '—')}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            {language === 'hi' ? 'खाल, ट्रेंच व ओक वृक्षारोपण' : 'Contour trenches & native oak'}
          </div>
        </div>
      </section>

      {/* Indigenous Hydrogeology: Dhara vs Naula */}
      <section className="space-y-4">
        <div className="border-b border-slate-200/80 pb-3 flex items-end justify-between">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
              {language === 'hi' ? 'पारंपरिक पर्वतीय जल संरचनाएं' : 'Indigenous Hydrogeological Architectures'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {language === 'hi' ? 'उत्तराखंड के पर्वतीय समाज द्वारा विशिष्ट भूगर्भीय संस्तरों के अनुसार विकसित संरचनाएं।' : 'Uttarakhand hill communities designed distinct stone catchment structures suited to specific geologic strata.'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Card 1: Dhara */}
          <div className="bg-white p-5 sm:p-6 rounded-xl border border-slate-200/90 shadow-xs space-y-3">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-sky-800 bg-sky-50 px-2 py-0.5 rounded border border-sky-200">
                  {language === 'hi' ? 'गुरुत्वीय जल प्रवाह' : 'GRAVITY-FLOW SPOUT'}
                </span>
                <h3 className="font-bold text-base text-slate-900 mt-1">{t('dharaTitle')}</h3>
              </div>
              <div className="w-10 h-10 rounded-lg bg-sky-50 border border-sky-100 text-sky-700 flex items-center justify-center font-bold text-sm">
                🌊
              </div>
            </div>
            
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {t('dharaDesc')}
            </p>

            <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                  {language === 'hi' ? 'कैचमेंट भूविज्ञान' : 'Catchment Geology'}
                </span>
                <span className="font-medium text-slate-800">
                  {language === 'hi' ? 'चट्टानी दरारें व भ्रंश' : 'Bedrock fracture fissures'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                  {language === 'hi' ? 'प्रवाह प्रणाली' : 'Flow Mechanism'}
                </span>
                <span className="font-medium text-sky-700">
                  {language === 'hi' ? 'निरंतर गुरुत्वीय बहाव' : 'Continuous gravity discharge'}
                </span>
              </div>
            </div>
          </div>

          {/* Card 2: Naula */}
          <div className="bg-white p-5 sm:p-6 rounded-xl border border-slate-200/90 shadow-xs space-y-3">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-forest-800 bg-forest-50 px-2 py-0.5 rounded border border-forest-200">
                  {language === 'hi' ? 'पारंपरिक जल मंदिर बावड़ी' : 'STEP-WELL TEMPLE AQUIFER'}
                </span>
                <h3 className="font-bold text-base text-slate-900 mt-1">{t('naulaTitle')}</h3>
              </div>
              <div className="w-10 h-10 rounded-lg bg-forest-50 border border-forest-100 text-forest-700 flex items-center justify-center font-bold text-sm">
                🏛️
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {t('naulaDesc')}
            </p>

            <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                  {language === 'hi' ? 'कैचमेंट भूविज्ञान' : 'Catchment Geology'}
                </span>
                <span className="font-medium text-slate-800">
                  {language === 'hi' ? 'उथला असंपीड़ित एक्विफर' : 'Colluvial soil & regolith'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                  {language === 'hi' ? 'जल संचयन प्रणाली' : 'Harvest Mechanism'}
                </span>
                <span className="font-medium text-forest-700">
                  {language === 'hi' ? 'प्राकृतिक रिसाव व निस्पंदन' : 'Slow percolation storage'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Map Section */}
      <section className="bg-white p-5 sm:p-6 rounded-xl border border-slate-200/90 shadow-xs space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
              {language === 'hi' ? 'उत्तराखंड पर्वतीय जल स्रोत स्वास्थ्य मानचित्र' : 'Statewide Spring Health Geospatial Overview'}
            </h2>
            <p className="text-xs text-slate-500">
              {language === 'hi' ? 'गोपनीयता सुरक्षा के साथ सामुदायिक जल अवलोकन (~0.01° फुज़िंग)।' : 'Pins show crowd-observed conditions with privacy protection (~0.01° fuzzing for public viewers).'}
            </p>
          </div>
          <button
            onClick={() => onNavigate('map')}
            className="inline-flex items-center space-x-1.5 text-xs font-semibold text-sky-700 hover:text-sky-900"
          >
            <span>{t('mapOpenFullMap')}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <LeafletMap
          springs={springs}
          height="400px"
          zoom={8}
          onSelectSpring={(spring) => onNavigate('spring_detail', spring.id)}
        />
      </section>

      {/* 4-Stage Revival Lifecycle */}
      <section className="bg-white p-5 sm:p-7 rounded-xl border border-slate-200/90 shadow-xs space-y-5">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
            {language === 'hi' ? 'वैज्ञानिक जल स्रोत पुनर्जीवन चक्र' : 'Scientific Spring-Shed Revival Lifecycle'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {language === 'hi' ? 'सामुदायिक प्रेक्षणों को पेशेवर जलवैज्ञानिक पुनरुद्धार से जोड़ना।' : 'Connecting village ground observations to professional hydrogeological remediation.'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200/70 space-y-2">
            <div className="w-7 h-7 rounded-md bg-sky-100 text-sky-800 flex items-center justify-center font-bold text-xs">
              1
            </div>
            <p className="font-semibold text-xs text-slate-900">
              {language === 'hi' ? 'सामुदायिक अवलोकन' : 'Crowd Observation'}
            </p>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              {language === 'hi' ? 'ग्रामीण सुरक्षित स्थान से फोटो, जीपीएस लोकेशन और पानी का बहाव दर्ज करते हैं।' : 'Community members capture safe ground photos, GPS coordinates, and water flow status.'}
            </p>
          </div>

          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200/70 space-y-2">
            <div className="w-7 h-7 rounded-md bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-xs">
              2
            </div>
            <p className="font-semibold text-xs text-slate-900">
              {language === 'hi' ? 'समीक्षा व वर्गीकरण' : 'Official Review & Triage'}
            </p>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              {language === 'hi' ? 'जल संस्थान व हाइड्रोलॉजी अधिकारी राजस्व रिकॉर्ड से मिलान कर जोखिम का वर्गीकरण करते हैं।' : 'District hydrology officers cross-verify entries against census records and triage dry risks.'}
            </p>
          </div>

          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200/70 space-y-2">
            <div className="w-7 h-7 rounded-md bg-purple-100 text-purple-800 flex items-center justify-center font-bold text-xs">
              3
            </div>
            <p className="font-semibold text-xs text-slate-900">
              {language === 'hi' ? 'स्थलीय प्रवाह माप व परीक्षण' : 'Field Discharge Survey'}
            </p>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              {language === 'hi' ? 'हाइड्रोलॉजिस्ट सटीक प्रवाह (लीटर/मिनट) मापते हैं और पेयजल शुद्धता लैब सैंपल लेते हैं।' : 'Certified hydrogeologists measure numerical discharge (L/min) and collect lab potability samples.'}
            </p>
          </div>

          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200/70 space-y-2">
            <div className="w-7 h-7 rounded-md bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs">
              4
            </div>
            <p className="font-semibold text-xs text-slate-900">
              {language === 'hi' ? 'कैचमेंट रिचार्ज इंजीनियरिंग' : 'Catchment Engineering'}
            </p>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              {language === 'hi' ? 'रिचार्ज क्षेत्र में कंटूर ट्रेंच (खाल), चेकडैम और बांज (ओक) वृक्षारोपण द्वारा पुनर्जीवन।' : 'Panchayats construct dry-stone contour trenches and plant native broadleaf oak in recharge zones.'}
            </p>
          </div>
        </div>
      </section>

    </div>
  );
};
