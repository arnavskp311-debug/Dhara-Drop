import React, { useState, useEffect } from 'react';
import {
  Search,
  Droplets,
  X,
  ExternalLink
} from 'lucide-react';
import { api } from '../services/api';
import { Spring } from '../types';
import { LeafletMap } from '../components/LeafletMap';
import { useLanguage } from '../context/LanguageContext';
import { AnimatedNumber } from '../components/common/useAnimatedNumber';

const UTTARAKHAND_DISTRICTS = [
  'ALL',
  'Almora', 'Bageshwar', 'Chamoli', 'Champawat', 'Dehradun',
  'Haridwar', 'Nainital', 'Pauri Garhwal', 'Pithoragarh',
  'Rudraprayag', 'Tehri Garhwal', 'Udham Singh Nagar', 'Uttarkashi'
];

interface InteractiveMapViewProps {
  onNavigate: (view: string, param?: any) => void;
}

export const InteractiveMapView: React.FC<InteractiveMapViewProps> = ({ onNavigate }) => {
  const { t, language } = useLanguage();
  const [springs, setSprings] = useState<Spring[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [district, setDistrict] = useState('ALL');
  const [sourceType, setSourceType] = useState('ALL');
  const [flowStatus, setFlowStatus] = useState('ALL');
  const [freshnessFilter, setFreshnessFilter] = useState('ALL');

  // Selected Spring Drawer
  const [selectedSpring, setSelectedSpring] = useState<Spring | null>(null);

  // Fetch springs with current filters
  useEffect(() => {
    async function fetchFilteredSprings() {
      setLoading(true);
      try {
        const params: Record<string, string> = {};
        if (district !== 'ALL') params.district = district;
        if (sourceType !== 'ALL') params.source_type = sourceType;
        if (search.trim()) params.search = search.trim();

        const res = await api.getSprings(params);
        let list = res.springs;

        if (flowStatus !== 'ALL') {
          list = list.filter(s => s.latest_flow_status === flowStatus);
        }

        if (freshnessFilter !== 'ALL') {
          list = list.filter(s => s.freshness === freshnessFilter);
        }

        setSprings(list);
      } catch (err) {
        console.error('Failed to load map springs:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchFilteredSprings();
  }, [district, sourceType, flowStatus, freshnessFilter, search]);

  const getMarkerBg = (color?: string) => {
    switch (color) {
      case 'green': return 'bg-emerald-500';
      case 'yellow': return 'bg-amber-500';
      case 'red': return 'bg-red-500';
      default: return 'bg-slate-400';
    }
  };

  return (
    <div className="space-y-4 pb-16">
      
      {/* Top Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-xs space-y-3">
        <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
          
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" aria-hidden="true" />
            <input
              type="text"
              aria-label="Search springs by name, village, or ID"
              placeholder={t('mapSearchPlaceholder')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm rounded-lg border border-slate-300 focus:border-sky-600 focus:ring-1 focus:ring-sky-600 bg-white"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                aria-label="Clear search query"
                className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Filter Selects */}
          <div className="flex flex-wrap gap-2 text-xs">
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              aria-label="Filter by District"
              className="p-2 rounded-lg border border-slate-300 bg-white font-medium text-slate-700 text-xs focus:ring-1 focus:ring-sky-600"
            >
              <option value="ALL">{t('mapAllDistricts')} ({UTTARAKHAND_DISTRICTS.length - 1})</option>
              {UTTARAKHAND_DISTRICTS.filter(d => d !== 'ALL').map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>

            <select
              value={sourceType}
              onChange={(e) => setSourceType(e.target.value)}
              aria-label="Filter by Source Type"
              className="p-2 rounded-lg border border-slate-300 bg-white font-medium text-slate-700 text-xs focus:ring-1 focus:ring-sky-600"
            >
              <option value="ALL">{t('mapAllSourceTypes')}</option>
              <option value="Dhara">{t('sourceTypeDhara')}</option>
              <option value="Naula">{t('sourceTypeNaula')}</option>
              <option value="Other Spring">{t('sourceTypeOther')}</option>
            </select>

            <select
              value={flowStatus}
              onChange={(e) => setFlowStatus(e.target.value)}
              aria-label="Filter by Flow Condition"
              className="p-2 rounded-lg border border-slate-300 bg-white font-medium text-slate-700 text-xs focus:ring-1 focus:ring-sky-600"
            >
              <option value="ALL">{t('mapAllFlowConditions')}</option>
              <option value="Normal">{t('colorGreen')}</option>
              <option value="Trickling">{t('colorYellow')}</option>
              <option value="Completely Dried">{t('colorRed')}</option>
            </select>

            <select
              value={freshnessFilter}
              onChange={(e) => setFreshnessFilter(e.target.value)}
              aria-label="Filter by Observation Freshness"
              className="p-2 rounded-lg border border-slate-300 bg-white font-medium text-slate-700 text-xs focus:ring-1 focus:ring-sky-600"
            >
              <option value="ALL">{t('mapAllFreshness')}</option>
              <option value="fresh">{t('mapFreshOption')}</option>
              <option value="aging">{t('mapAgingOption')}</option>
              <option value="stale">{t('mapStaleOption')}</option>
            </select>
          </div>
        </div>

        {/* Active Filters Summary */}
        <div className="flex items-center justify-between text-xs text-slate-500 pt-1 border-t border-slate-100">
          <div>
            {t('mapShowingSprings')} <span className="font-bold text-slate-800 tabular-nums"><AnimatedNumber value={springs.length} /></span> {t('mapMountainSprings')}
            {district !== 'ALL' && (
              language === 'hi' ? <span> (जनपद: <strong className="text-slate-800">{district}</strong>)</span> : <span> in <strong className="text-slate-800">{district}</strong></span>
            )}
          </div>
          <div className="flex items-center space-x-3 text-[11px]">
            <span className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block" />
              <span>{t('mapNormal')}</span>
            </span>
            <span className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
              <span>{t('mapTrickle')}</span>
            </span>
            <span className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 rounded-full bg-red-600 inline-block" />
              <span>{t('mapDried')}</span>
            </span>
            <span className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-500 inline-block" />
              <span>{t('mapStale')}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Main Map & Side Panel Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-[650px]">
        
        {/* Leaflet Map Column */}
        <div className="lg:col-span-2 h-full rounded-xl overflow-hidden border border-slate-200/90 shadow-xs relative">
          <LeafletMap
            springs={springs}
            selectedSpring={selectedSpring}
            onSelectSpring={(s) => setSelectedSpring(s)}
            height="100%"
            zoom={8}
          />
        </div>

        {/* Springs Explorer Sidebar */}
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-4 flex flex-col h-full overflow-hidden">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <span className="font-bold text-sm text-slate-900">
              {selectedSpring ? t('mapSpringInspector') : `${t('mapSpringDirectory')} (${springs.length})`}
            </span>
            {selectedSpring && (
              <button
                onClick={() => setSelectedSpring(null)}
                className="text-xs text-slate-500 hover:text-slate-800 flex items-center space-x-1"
              >
                <span>{t('mapShowList')}</span>
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Selected Spring Detailed Drawer */}
          {selectedSpring ? (
            <div className="flex-1 overflow-y-auto pt-3 space-y-4 text-xs animate-in fade-in slide-in-from-right-4 duration-200">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className={`w-3 h-3 rounded-full ${getMarkerBg(selectedSpring.markerColor)}`} />
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {selectedSpring.source_type} • {selectedSpring.id}
                  </span>
                </div>
                <h3 className="text-base font-extrabold text-slate-900">{selectedSpring.name}</h3>
                <p className="text-slate-500 text-xs">📍 {selectedSpring.village}, {selectedSpring.district}</p>
              </div>

              {/* Status Box */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">{language === 'hi' ? 'दर्ज प्रवाह:' : 'Reported Flow:'}</span>
                  <span className="font-bold text-slate-900">
                    {language === 'hi' 
                      ? (selectedSpring.latest_flow_status === 'Normal' ? 'सामान्य' : selectedSpring.latest_flow_status === 'Trickling' ? 'कम बहाव' : selectedSpring.latest_flow_status === 'Completely Dried' ? 'सूखा' : 'डेटा नहीं')
                      : (selectedSpring.latest_flow_status || 'No data')}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">{language === 'hi' ? 'सत्यापन स्थिति:' : 'Verification:'}</span>
                  <span className="font-semibold text-emerald-700">
                    {language === 'hi'
                      ? (selectedSpring.latest_review_status === 'Verified' ? 'सत्यापित' : selectedSpring.latest_review_status === 'Awaiting Verification' ? 'सत्यापन प्रतीक्षित' : 'अपुष्ट')
                      : (selectedSpring.latest_review_status || 'Unverified')}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">{language === 'hi' ? 'प्रेक्षण अवधि:' : 'Observation Freshness:'}</span>
                  <span className="text-slate-700 capitalize">
                    {selectedSpring.freshness} {selectedSpring.daysSinceLastObservation ? (language === 'hi' ? `(${selectedSpring.daysSinceLastObservation} दिन पूर्व)` : `(${selectedSpring.daysSinceLastObservation}d ago)`) : ''}
                  </span>
                </div>
              </div>

              {/* Status Rationale */}
              <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl space-y-1">
                <div className="font-bold text-amber-900 text-[11px] uppercase tracking-wider">
                  {language === 'hi' ? 'वर्गीकरण का कारण' : 'Classification Reason'}
                </div>
                <p className="text-slate-700 text-xs leading-relaxed">{selectedSpring.markerReason}</p>
              </div>

              {/* Coordinates Privacy Notice */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                <div className="text-slate-400 font-semibold text-[10px] uppercase">
                  {language === 'hi' ? 'सार्वजनिक अनुमानित निर्देशांक' : 'Public Coordinates'}
                </div>
                <div className="font-mono text-slate-800 text-xs">
                  {selectedSpring.latitude.toFixed(2)}° N, {selectedSpring.longitude.toFixed(2)}° E
                </div>
                <div className="text-[10px] text-slate-500 italic">
                  {language === 'hi' 
                    ? 'संवेदनशील जल स्रोतों की सुरक्षा हेतु सटीक निर्देशांक सुरक्षित रखे गए हैं (~1.1 किमी फुज़िंग)।'
                    : 'Exact coordinates protected to prevent ecological damage to vulnerable waterheads.'}
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => onNavigate('spring_detail', selectedSpring.id)}
                  className="w-full py-2.5 px-3 bg-sky-700 hover:bg-sky-800 text-white rounded-xl font-bold text-xs shadow-xs transition flex items-center justify-center space-x-1.5 btn-arcade"
                >
                  <span>{language === 'hi' ? 'पूर्ण स्रोत प्रोफाइल व इतिहास देखें' : 'Full Spring Profile & Timeline'}</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ) : (
            /* Springs Scroll List */
            <div className="flex-1 overflow-y-auto pt-2 divide-y divide-slate-100">
              {loading ? (
                <div className="py-12 text-center text-slate-400 space-y-2">
                  <Droplets className="h-8 w-8 mx-auto text-sky-600 animate-bounce" />
                  <p className="font-semibold text-xs">{language === 'hi' ? 'जल स्रोत डेटाबेस खोजा जा रहा है...' : 'Filtering spring database...'}</p>
                </div>
              ) : springs.length === 0 ? (
                <div className="py-12 text-center text-slate-400 space-y-2">
                  <Droplets className="h-8 w-8 mx-auto text-slate-300" />
                  <p className="font-semibold text-xs">{language === 'hi' ? 'चयनित फिल्टर के अनुसार कोई स्रोत नहीं मिला' : 'No springs match selected filters'}</p>
                  <button
                    onClick={() => { setSearch(''); setDistrict('ALL'); setSourceType('ALL'); setFlowStatus('ALL'); setFreshnessFilter('ALL'); }}
                    className="text-xs text-sky-700 font-bold hover:underline"
                  >
                    {language === 'hi' ? 'सभी फिल्टर रीसेट करें' : 'Reset all filters'}
                  </button>
                </div>
              ) : (
                springs.map((spring) => (
                  <div
                    key={spring.id}
                    onClick={() => setSelectedSpring(spring)}
                    className="py-3 px-1.5 hover:bg-slate-50 cursor-pointer rounded-lg transition flex items-center justify-between"
                  >
                    <div className="space-y-0.5 min-w-0 pr-2">
                      <div className="flex items-center space-x-1.5">
                        <span className={`w-2 h-2 rounded-full flex-shrink-0 ${getMarkerBg(spring.markerColor)}`} />
                        <span className="font-bold text-xs text-slate-900 truncate">{spring.name}</span>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate">
                        {spring.village}, {spring.district} • {spring.source_type}
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                        spring.latest_flow_status === 'Normal' ? 'bg-emerald-100 text-emerald-800' : spring.latest_flow_status === 'Completely Dried' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {spring.latest_flow_status || 'No Obs'}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
