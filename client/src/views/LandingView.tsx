import React, { useEffect, useState } from 'react';
import {
  Droplets,
  PlusCircle,
  MapPin,
  BarChart3,
  ArrowRight,
  Search,
  Landmark,
  Compass
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../services/api';
import { LeafletMap } from '../components/LeafletMap';
import { Spring } from '../types';
import { useAnimatedNumber } from '../components/common/useAnimatedNumber';

interface LandingViewProps {
  onNavigate: (view: string, param?: any) => void;
}

const AnimatedStat: React.FC<{ value: number; fallback?: string }> = ({ value, fallback = '—' }) => {
  const animated = useAnimatedNumber(value || 0, 700);
  if (value === undefined || value === null) return <span>{fallback}</span>;
  return <span className="tabular-nums">{animated.toLocaleString()}</span>;
};

export const LandingView: React.FC<LandingViewProps> = ({ onNavigate }) => {
  const { t, language } = useLanguage();
  const isHi = language === 'hi';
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
        setSprings(springsRes.springs.slice(0, 12));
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
      
      {/* =========================================================================
          EDITORIAL SPLIT HERO: WARM PAPER + LIVE GIS MAP PREVIEW
          ========================================================================= */}
      <section className="pt-2 pb-8 border-b border-[#E5E0D8]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          
          {/* Left Column: Editorial Headline & Primary Actions */}
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center space-x-2 text-[11px] uppercase tracking-[0.12em] font-bold text-[#166534]">
              <span className="w-2 h-2 rounded-full bg-[#166534]" />
              <span>
                {isHi ? 'उत्तराखंड पर्वतीय जल स्रोत पुनर्जीवन • SDG 6' : 'UTTARAKHAND SPRING-SHED HYDROLOGY • SDG 6'}
              </span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-[#14222B] leading-[1.14]">
              {t('heroTitle')}
            </h1>

            <p className="text-sm sm:text-base text-[#46545D] leading-relaxed max-w-xl">
              {t('heroDesc')}
            </p>

            {/* Primary & Secondary Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={() => onNavigate('report')}
                className="inline-flex items-center space-x-2 px-5 py-3 rounded-lg bg-[#166534] hover:bg-[#14532D] text-white font-semibold text-xs sm:text-sm shadow-xs transition-all active:scale-[0.98]"
              >
                <PlusCircle className="h-4 w-4" />
                <span>{t('btnReportSpring')}</span>
              </button>

              <button
                onClick={() => onNavigate('map')}
                className="inline-flex items-center space-x-2 px-5 py-3 rounded-lg bg-white hover:bg-[#F2EFE9] text-[#14222B] font-semibold text-xs sm:text-sm border border-[#DCD6CC] transition-all active:scale-[0.98]"
              >
                <MapPin className="h-4 w-4 text-[#0369A1]" />
                <span>{t('btnExploreMap')}</span>
              </button>
            </div>

            {/* Subtle Utility Links */}
            <div className="flex flex-wrap items-center gap-5 pt-1 text-xs font-semibold text-[#46545D]">
              <button
                onClick={() => onNavigate('dashboard')}
                className="inline-flex items-center space-x-1.5 hover:text-[#14222B] hover:underline transition-colors"
              >
                <BarChart3 className="h-3.5 w-3.5 text-[#166534]" />
                <span>{t('btnViewDashboard')}</span>
              </button>
              <button
                onClick={() => onNavigate('track')}
                className="inline-flex items-center space-x-1.5 hover:text-[#14222B] hover:underline transition-colors"
              >
                <Search className="h-3.5 w-3.5 text-[#0369A1]" />
                <span>{t('navTrackReport')}</span>
              </button>
            </div>
          </div>

          {/* Right Column: Clean Framed Live GIS Map */}
          <div className="lg:col-span-6">
            <div className="bg-white rounded-xl border border-[#DCD6CC] shadow-xs overflow-hidden">
              <div className="px-4 py-3 border-b border-[#EAE5DC] flex items-center justify-between gap-2">
                <div className="flex items-center space-x-2">
                  <Compass className="h-4 w-4 text-[#166534]" />
                  <span className="text-xs font-bold text-[#14222B]">
                    {isHi ? 'उत्तराखंड जल स्रोत मानचित्र (13 जनपद)' : 'Statewide Aquifer Health Map (13 Districts)'}
                  </span>
                </div>
                <button
                  onClick={() => onNavigate('map')}
                  className="inline-flex items-center space-x-1 text-[11px] font-semibold text-[#0369A1] hover:underline"
                >
                  <span>{t('mapOpenFullMap')}</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>

              <div className="p-2 bg-[#FAF8F5]">
                <LeafletMap
                  springs={springs}
                  height="280px"
                  zoom={7}
                  onSelectSpring={(spring) => onNavigate('spring_detail', spring.id)}
                />
              </div>

              <div className="px-4 py-2.5 bg-[#FAF8F5] border-t border-[#EAE5DC] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#46545D]">
                <div className="flex items-center space-x-4">
                  <span className="inline-flex items-center space-x-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#168A4A]" />
                    <span>{isHi ? 'सामान्य प्रवाह' : 'Normal'}</span>
                  </span>
                  <span className="inline-flex items-center space-x-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#D97706]" />
                    <span>{isHi ? 'कम प्रवाह' : 'Reduced'}</span>
                  </span>
                  <span className="inline-flex items-center space-x-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#DC2626]" />
                    <span>{isHi ? 'सूखा / संकटग्रस्त' : 'Dried / At Risk'}</span>
                  </span>
                </div>
                <span className="font-medium text-[#166534]">
                  {isHi ? 'DPDP ~0.01° गोपनीयता सुरक्षा' : 'DPDP ~0.01° Privacy Fuzzing'}
                </span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* =========================================================================
          EDITORIAL LEDGER KPI STRIP
          ========================================================================= */}
      <section aria-label="Spring Health Telemetry">
        <div className="bg-white rounded-xl border border-[#DCD6CC] shadow-xs grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#EAE5DC]">
          
          <div className="p-5 sm:p-6">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#5E6B73] block">
              {isHi ? 'पंजीकृत स्रोत' : 'Registered Springs'}
            </span>
            <div className="text-3xl font-extrabold tabular-nums text-[#14222B] mt-2">
              {loading ? '—' : <AnimatedStat value={metrics?.totalSprings} />}
            </div>
            <p className="text-[11px] text-[#5E6B73] mt-1">
              {isHi ? 'जनगणना में धारा व नौले' : 'Dharas & Naulas in census'}
            </p>
          </div>

          <div className="p-5 sm:p-6">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#5E6B73] block">
              {isHi ? 'सत्यापित सामान्य' : 'Verified Normal'}
            </span>
            <div className="text-3xl font-extrabold tabular-nums text-[#166534] mt-2">
              {loading ? '—' : <AnimatedStat value={metrics?.verifiedNormal} />}
            </div>
            <p className="text-[11px] text-[#5E6B73] mt-1">
              {isHi ? 'पर्याप्त स्थिर प्रवाह' : 'Sustained baseline discharge'}
            </p>
          </div>

          <div className="p-5 sm:p-6">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#5E6B73] block">
              {isHi ? 'सूखे / संकटग्रस्त' : 'Dried / At Risk'}
            </span>
            <div className="text-3xl font-extrabold tabular-nums text-[#B91C1C] mt-2">
              {loading ? '—' : <AnimatedStat value={metrics?.urgentReview} />}
            </div>
            <p className="text-[11px] text-[#5E6B73] mt-1">
              {isHi ? 'त्वरित स्थलीय सहायता' : 'Urgent field triage needed'}
            </p>
          </div>

          <div className="p-5 sm:p-6">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#5E6B73] block">
              {isHi ? 'पुनर्जीवन कार्य' : 'Restoration Works'}
            </span>
            <div className="text-3xl font-extrabold tabular-nums text-[#0369A1] mt-2">
              {loading ? '—' : <AnimatedStat value={(metrics?.activeRestorations || 0) + (metrics?.completedRestorations || 0)} />}
            </div>
            <p className="text-[11px] text-[#5E6B73] mt-1">
              {isHi ? 'खाल, ट्रेंच व ओक वृक्षारोपण' : 'Contour trenches & native oak'}
            </p>
          </div>

        </div>
      </section>

      {/* =========================================================================
          INDIGENOUS HYDROGEOLOGY: DHARA VS NAULA
          ========================================================================= */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-2 border-b border-[#E5E0D8]">
          <div>
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#14222B] tracking-tight">
              {isHi ? 'पारंपरिक पर्वतीय जल संरचनाएं' : 'Indigenous Hydrogeological Architectures'}
            </h2>
            <p className="text-xs text-[#46545D] mt-0.5">
              {isHi
                ? 'उत्तराखंड के पर्वतीय समाज द्वारा विशिष्ट भूगर्भीय संस्तरों के अनुसार विकसित संरचनाएं।'
                : 'Uttarakhand hill communities designed distinct stone catchment structures suited to specific geologic strata.'}
            </p>
          </div>
          <button
            onClick={() => onNavigate('privacy_help')}
            className="text-xs font-semibold text-[#0369A1] hover:underline self-start sm:self-auto"
          >
            {isHi ? 'फील्ड गाइड पढ़ें →' : 'Read Field Guide →'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Card 1: Dhara */}
          <div className="bg-white p-6 rounded-xl border border-[#DCD6CC] shadow-xs flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#0369A1] block">
                    {isHi ? 'गुरुत्वीय जल प्रवाह' : 'Gravity-Flow Spout'}
                  </span>
                  <h3 className="font-serif font-bold text-xl text-[#14222B] mt-1">{t('dharaTitle')}</h3>
                </div>
                <div className="w-10 h-10 rounded-lg bg-[#EFF6FA] border border-[#CFE3EE] text-[#0369A1] flex items-center justify-center flex-shrink-0">
                  <Droplets className="h-5 w-5" />
                </div>
              </div>
              <p className="text-xs sm:text-sm text-[#46545D] leading-relaxed">
                {t('dharaDesc')}
              </p>
            </div>

            <div className="pt-3 border-t border-[#EAE5DC] grid grid-cols-2 gap-3 text-xs">
              <div className="bg-[#FAF8F5] p-2.5 rounded-lg border border-[#EAE5DC]">
                <span className="text-[#5E6B73] block text-[10px] uppercase font-semibold">
                  {isHi ? 'कैचमेंट भूविज्ञान' : 'Catchment Geology'}
                </span>
                <span className="font-semibold text-[#14222B]">
                  {isHi ? 'चट्टानी दरारें व भ्रंश' : 'Bedrock fracture fissures'}
                </span>
              </div>
              <div className="bg-[#FAF8F5] p-2.5 rounded-lg border border-[#EAE5DC]">
                <span className="text-[#5E6B73] block text-[10px] uppercase font-semibold">
                  {isHi ? 'प्रवाह प्रणाली' : 'Flow Mechanism'}
                </span>
                <span className="font-semibold text-[#0369A1]">
                  {isHi ? 'निरंतर गुरुत्वीय बहाव' : 'Continuous gravity discharge'}
                </span>
              </div>
            </div>
          </div>

          {/* Card 2: Naula */}
          <div className="bg-white p-6 rounded-xl border border-[#DCD6CC] shadow-xs flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#166534] block">
                    {isHi ? 'पारंपरिक जल मंदिर बावड़ी' : 'Step-Well Temple Aquifer'}
                  </span>
                  <h3 className="font-serif font-bold text-xl text-[#14222B] mt-1">{t('naulaTitle')}</h3>
                </div>
                <div className="w-10 h-10 rounded-lg bg-[#EEF6F0] border border-[#C6E0CE] text-[#166534] flex items-center justify-center flex-shrink-0">
                  <Landmark className="h-5 w-5" />
                </div>
              </div>
              <p className="text-xs sm:text-sm text-[#46545D] leading-relaxed">
                {t('naulaDesc')}
              </p>
            </div>

            <div className="pt-3 border-t border-[#EAE5DC] grid grid-cols-2 gap-3 text-xs">
              <div className="bg-[#FAF8F5] p-2.5 rounded-lg border border-[#EAE5DC]">
                <span className="text-[#5E6B73] block text-[10px] uppercase font-semibold">
                  {isHi ? 'कैचमेंट भूविज्ञान' : 'Catchment Geology'}
                </span>
                <span className="font-semibold text-[#14222B]">
                  {isHi ? 'उथला असंपीड़ित एक्विफर' : 'Colluvial soil & regolith'}
                </span>
              </div>
              <div className="bg-[#FAF8F5] p-2.5 rounded-lg border border-[#EAE5DC]">
                <span className="text-[#5E6B73] block text-[10px] uppercase font-semibold">
                  {isHi ? 'जल संचयन प्रणाली' : 'Harvest Mechanism'}
                </span>
                <span className="font-semibold text-[#166534]">
                  {isHi ? 'प्राकृतिक रिसाव व निस्पंदन' : 'Slow percolation storage'}
                </span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* =========================================================================
          4-STAGE SCIENTIFIC SPRING REVIVAL LIFECYCLE
          ========================================================================= */}
      <section className="bg-white p-6 sm:p-8 rounded-xl border border-[#DCD6CC] shadow-xs space-y-6">
        <div>
          <h2 className="font-serif text-lg sm:text-xl font-bold text-[#14222B] tracking-tight">
            {isHi ? 'वैज्ञानिक जल स्रोत पुनर्जीवन चक्र' : 'Scientific Spring-Shed Revival Lifecycle'}
          </h2>
          <p className="text-xs text-[#46545D] mt-0.5">
            {isHi ? 'सामुदायिक प्रेक्षणों को पेशेवर जलवैज्ञानिक पुनरुद्धार से जोड़ना।' : 'Connecting village ground observations to professional hydrogeological remediation.'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          <div className="p-4 rounded-lg bg-[#FAF8F5] border border-[#E5E0D8] space-y-2">
            <span className="text-xs font-mono font-bold text-[#0369A1]">01</span>
            <p className="font-bold text-sm text-[#14222B]">
              {isHi ? 'सामुदायिक अवलोकन' : 'Crowd Observation'}
            </p>
            <p className="text-xs text-[#46545D] leading-relaxed">
              {isHi ? 'ग्रामीण सुरक्षित स्थान से फोटो, जीपीएस लोकेशन और पानी का बहाव दर्ज करते हैं।' : 'Community members capture safe ground photos, GPS coordinates, and water flow status.'}
            </p>
          </div>

          <div className="p-4 rounded-lg bg-[#FAF8F5] border border-[#E5E0D8] space-y-2">
            <span className="text-xs font-mono font-bold text-[#92400E]">02</span>
            <p className="font-bold text-sm text-[#14222B]">
              {isHi ? 'समीक्षा व वर्गीकरण' : 'Official Review & Triage'}
            </p>
            <p className="text-xs text-[#46545D] leading-relaxed">
              {isHi ? 'जल संस्थान व हाइड्रोलॉजी अधिकारी राजस्व रिकॉर्ड से मिलान कर जोखिम का वर्गीकरण करते हैं।' : 'District hydrology officers cross-verify entries against census records and triage dry risks.'}
            </p>
          </div>

          <div className="p-4 rounded-lg bg-[#FAF8F5] border border-[#E5E0D8] space-y-2">
            <span className="text-xs font-mono font-bold text-[#0F766E]">03</span>
            <p className="font-bold text-sm text-[#14222B]">
              {isHi ? 'स्थलीय प्रवाह माप व परीक्षण' : 'Field Discharge Survey'}
            </p>
            <p className="text-xs text-[#46545D] leading-relaxed">
              {isHi ? 'हाइड्रोलॉजिस्ट सटीक प्रवाह (लीटर/मिनट) मापते हैं और पेयजल शुद्धता लैब सैंपल लेते हैं।' : 'Certified hydrogeologists measure numerical discharge (L/min) and collect lab potability samples.'}
            </p>
          </div>

          <div className="p-4 rounded-lg bg-[#FAF8F5] border border-[#E5E0D8] space-y-2">
            <span className="text-xs font-mono font-bold text-[#166534]">04</span>
            <p className="font-bold text-sm text-[#14222B]">
              {isHi ? 'कैचमेंट रिचार्ज इंजीनियरिंग' : 'Catchment Engineering'}
            </p>
            <p className="text-xs text-[#46545D] leading-relaxed">
              {isHi ? 'रिचार्ज क्षेत्र में कंटूर ट्रेंच (खाल), चेकडैम और बांज (ओक) वृक्षारोपण द्वारा पुनर्जीवन।' : 'Panchayats construct dry-stone contour trenches and plant native broadleaf oak in recharge zones.'}
            </p>
          </div>

        </div>
      </section>

    </div>
  );
};
