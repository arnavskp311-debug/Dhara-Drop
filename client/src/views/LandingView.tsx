import React, { useEffect, useState } from 'react';
import {
  Droplets,
  PlusCircle,
  MapPin,
  BarChart3,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  Layers
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../services/api';
import { LeafletMap } from '../components/LeafletMap';
import { Spring } from '../types';

interface LandingViewProps {
  onNavigate: (view: string, param?: any) => void;
}

export const LandingView: React.FC<LandingViewProps> = ({ onNavigate }) => {
  const { t } = useLanguage();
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
    <div className="space-y-12 pb-16">
      
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-sky-950 to-emerald-950 text-white rounded-3xl p-6 sm:p-12 shadow-xl border border-sky-900/50">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-spring-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -mb-12 -ml-12 w-96 h-96 bg-forest-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-6">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-semibold text-spring-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Uttarakhand Mountain Hydrology Initiative • SDG 6</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight text-white">
            {t('heroTitle')}
          </h1>

          <p className="text-base sm:text-lg text-slate-300 leading-relaxed font-normal">
            {t('heroDesc')}
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              onClick={() => onNavigate('report')}
              className="flex items-center space-x-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-spring-500 to-forest-500 hover:from-spring-600 hover:to-forest-600 text-white font-bold text-sm sm:text-base shadow-lg shadow-spring-900/40 transition hover:scale-[1.02] active:scale-[0.98]"
            >
              <PlusCircle className="h-5 w-5" />
              <span>{t('btnReportSpring')}</span>
            </button>

            <button
              onClick={() => onNavigate('map')}
              className="flex items-center space-x-2 px-5 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm sm:text-base backdrop-blur-sm border border-white/20 transition hover:scale-[1.02]"
            >
              <MapPin className="h-5 w-5 text-spring-400" />
              <span>{t('btnExploreMap')}</span>
            </button>

            <button
              onClick={() => onNavigate('dashboard')}
              className="flex items-center space-x-2 px-5 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm sm:text-base backdrop-blur-sm border border-white/20 transition hover:scale-[1.02]"
            >
              <BarChart3 className="h-5 w-5 text-emerald-400" />
              <span>{t('btnViewDashboard')}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Live Impact Counters (Real Data) */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>REGISTERED SPRINGS</span>
            <Droplets className="h-4 w-4 text-spring-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
            {loading ? '...' : (metrics ? metrics.totalSprings : '—')}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Dharas & Naulas mapped</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-emerald-700 text-xs font-semibold">
            <span>VERIFIED NORMAL</span>
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-emerald-600 mt-2">
            {loading ? '...' : (metrics ? metrics.verifiedNormal : '—')}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Confirmed steady flow</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-red-700 text-xs font-semibold">
            <span>DRIED / CRITICAL</span>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-red-600 mt-2">
            {loading ? '...' : (metrics ? metrics.urgentReview : '—')}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Urgent revival needed</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-sky-700 text-xs font-semibold">
            <span>RESTORATIONS ACTIVE</span>
            <Layers className="h-4 w-4 text-sky-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-sky-700 mt-2">
            {loading ? '...' : (metrics ? (metrics.activeRestorations + metrics.completedRestorations) : '—')}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Spring-shed trenching & trees</div>
        </div>
      </section>

      {/* Heritage Context: Dhara vs Naula */}
      <section className="space-y-4">
        <div className="text-center max-w-2xl mx-auto space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            Centuries of Himalayan Water Heritage
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Uttarakhand’s hill communities developed two distinctive indigenous hydrogeological architectures.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Card 1: Dhara */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:border-spring-300 transition space-y-3">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-spring-100 text-spring-700 flex items-center justify-center font-bold">
                🌊
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900">{t('dharaTitle')}</h3>
                <span className="text-xs font-medium text-spring-600">Gravity Flow Spout</span>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {t('dharaDesc')}
            </p>
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>Catchment: Fractured bedrock fracture</span>
              <span className="font-semibold text-spring-700">Gravity discharge</span>
            </div>
          </div>

          {/* Card 2: Naula */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:border-forest-300 transition space-y-3">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-forest-100 text-forest-700 flex items-center justify-center font-bold">
                🏛️
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900">{t('naulaTitle')}</h3>
                <span className="text-xs font-medium text-forest-600">Step-Well Temple Aquifer</span>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {t('naulaDesc')}
            </p>
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>Catchment: Shallow unconfined aquifer</span>
              <span className="font-semibold text-forest-700">Percolation storage</span>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Map Teaser */}
      <section className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">
              Uttarakhand Spring Health Overview
            </h2>
            <p className="text-xs text-slate-500">
              Real-time crowdsourced observations with verified status across Garhwal & Kumaon.
            </p>
          </div>
          <button
            onClick={() => onNavigate('map')}
            className="flex items-center space-x-1.5 text-xs font-bold text-spring-600 hover:text-spring-800"
          >
            <span>Open Full Interactive Map</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <LeafletMap
          springs={springs}
          height="420px"
          zoom={8}
          onSelectSpring={(spring) => onNavigate('spring_detail', spring.id)}
        />
      </section>

      {/* 12-Step Community Workflow */}
      <section className="bg-slate-50 p-6 sm:p-8 rounded-3xl border border-slate-200 space-y-6">
        <div className="text-center max-w-xl mx-auto space-y-1">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900">
            How Dhara-Drop Protects Mountain Springs
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            A continuous loop from community reporting to scientific hydrogeological revival.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-2">
            <div className="w-7 h-7 rounded-lg bg-sky-100 text-sky-700 flex items-center justify-center font-bold">1</div>
            <div className="font-bold text-slate-900">Crowd Observation</div>
            <p className="text-slate-500 leading-relaxed">
              Villagers or students capture a safe ground photo, flow condition, and GPS coordinates.
            </p>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-2">
            <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center font-bold">2</div>
            <div className="font-bold text-slate-900">Official Verification</div>
            <p className="text-slate-500 leading-relaxed">
              Authorized reviewers triage submissions, cross-reference spring census, and flag risks.
            </p>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-2">
            <div className="w-7 h-7 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center font-bold">3</div>
            <div className="font-bold text-slate-900">Field Inspection</div>
            <p className="text-slate-500 leading-relaxed">
              Hydrogeologists measure numerical discharge (L/min) and collect samples for laboratory testing.
            </p>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-2">
            <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">4</div>
            <div className="font-bold text-slate-900">Catchment Revival</div>
            <p className="text-slate-500 leading-relaxed">
              Panchayats construct contour trenches and plant native oak saplings in the mapped spring-shed.
            </p>
          </div>
        </div>
      </section>

    </div>
  );
};
