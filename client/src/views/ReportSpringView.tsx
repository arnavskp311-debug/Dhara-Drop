import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Camera,
  MapPin,
  Droplets,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  ArrowRight,
  ArrowLeft,
  Upload,
  Info,
  X,
  Eye,
  Crosshair
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../services/api';
import { Spring, SourceType, FlowStatus } from '../types';
import { LeafletMap } from '../components/LeafletMap';

const UTTARAKHAND_DISTRICTS = [
  'Almora', 'Bageshwar', 'Chamoli', 'Champawat', 'Dehradun',
  'Haridwar', 'Nainital', 'Pauri Garhwal', 'Pithoragarh',
  'Rudraprayag', 'Tehri Garhwal', 'Udham Singh Nagar', 'Uttarkashi'
];

interface ReportSpringViewProps {
  onSuccess: (reportData: any) => void;
  onCancel: () => void;
}

export const ReportSpringView: React.FC<ReportSpringViewProps> = ({ onSuccess, onCancel }) => {
  const { t } = useLanguage();

  // Wizard Step (1 to 7)
  const [currentStep, setCurrentStep] = useState(1);

  // Existing Springs List
  const [existingSprings, setExistingSprings] = useState<Spring[]>([]);
  const [isProposingNew, setIsProposingNew] = useState(true);
  const [selectedExistingId, setSelectedExistingId] = useState('');

  // Form Fields
  const [springName, setSpringName] = useState('');
  const [village, setVillage] = useState('');
  const [district, setDistrict] = useState('Almora');
  const [sourceType, setSourceType] = useState<SourceType>('Dhara');

  // Photo state
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  // Flow Condition
  const [flowStatus, setFlowStatus] = useState<FlowStatus>('Normal');

  // Coordinates
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [gpsAccuracy, setGpsAccuracy] = useState<number | null>(null);
  const [locationSource, setLocationSource] = useState<'GPS' | 'Manual Pin'>('GPS');
  const [isLocating, setIsLocating] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [manualPickerActive, setManualPickerActive] = useState(false);

  // Optional Observations
  const [visibleErosion, setVisibleErosion] = useState(false);
  const [constructionNearby, setConstructionNearby] = useState(false);
  const [discolorationDebris, setDiscolorationDebris] = useState(false);
  const [recentRainfall, setRecentRainfall] = useState(false);
  const [userNotes, setUserNotes] = useState('');
  const [reporterContact, setReporterContact] = useState('');

  // Safety & Consent
  const [safetyConfirmed, setSafetyConfirmed] = useState(false);
  const [consentConfirmed, setConsentConfirmed] = useState(false);

  // Submission & Duplicates
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [duplicateWarning, setDuplicateWarning] = useState<any[]>([]);
  const [checkingDuplicates, setCheckingDuplicates] = useState(false);

  // Load existing springs for selection
  useEffect(() => {
    api.getSprings().then(res => setExistingSprings(res.springs)).catch(() => {});
  }, []);

  // Duplicate check when name or village changes
  useEffect(() => {
    if (isProposingNew && springName.trim().length > 3 && district) {
      const timer = setTimeout(async () => {
        setCheckingDuplicates(true);
        try {
          const res = await api.checkDuplicateSpring({
            name: springName,
            village,
            district,
            latitude: latitude || undefined,
            longitude: longitude || undefined
          });
          if (res.hasDuplicates) {
            setDuplicateWarning(res.potentialDuplicates);
          } else {
            setDuplicateWarning([]);
          }
        } catch {
          // ignore
        } finally {
          setCheckingDuplicates(false);
        }
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [springName, village, district, latitude, longitude, isProposingNew]);

  // Handle HTML5 Geolocation
  const requestGpsLocation = () => {
    if (!navigator.geolocation) {
      setGpsError('Geolocation is not supported by your browser. Please use manual map pin.');
      setLocationSource('Manual Pin');
      setManualPickerActive(true);
      return;
    }

    setIsLocating(true);
    setGpsError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const acc = pos.coords.accuracy;

        setLatitude(lat);
        setLongitude(lng);
        setGpsAccuracy(Math.round(acc));
        setLocationSource('GPS');
        setIsLocating(false);
        setManualPickerActive(false);
      },
      (err) => {
        setIsLocating(false);
        let msg = 'Unable to retrieve GPS coordinates.';
        if (err.code === err.PERMISSION_DENIED) {
          msg = 'Location permission was denied. Please use the manual map pin below.';
        } else if (err.code === err.TIMEOUT) {
          msg = 'GPS request timed out. Please retry or pin manually.';
        }
        setGpsError(msg);
        setLocationSource('Manual Pin');
        setManualPickerActive(true);
        // Fallback default coordinates inside Uttarakhand (Almora)
        if (!latitude || !longitude) {
          setLatitude(29.6214);
          setLongitude(79.5482);
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 10000
      }
    );
  };

  // Handle Photo input
  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setPhotoFile(file);
      const url = URL.createObjectURL(file);
      setPhotoPreview(url);
    }
  };

  // Handle Existing Spring selection
  const handleSelectExisting = (id: string) => {
    setSelectedExistingId(id);
    const existing = existingSprings.find(s => s.id === id);
    if (existing) {
      setSpringName(existing.name);
      setVillage(existing.village);
      setDistrict(existing.district);
      setSourceType(existing.source_type);
      setLatitude(existing.latitude);
      setLongitude(existing.longitude);
      setLocationSource('GPS');
      setGpsAccuracy(5);
    }
  };

  // Final Submit to Backend
  const handleSubmitReport = async () => {
    if (!consentConfirmed) {
      setSubmitError('Please review and check the consent box before submitting.');
      return;
    }

    if (!photoFile) {
      setSubmitError('A clear ground photograph of the spring is mandatory.');
      return;
    }

    if (!latitude || !longitude) {
      setSubmitError('GPS or manual map pin coordinates must be provided.');
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    const formData = new FormData();
    formData.append('photo', photoFile);
    formData.append('springName', springName);
    formData.append('village', village);
    formData.append('district', district);
    formData.append('sourceType', sourceType);
    formData.append('flowStatus', flowStatus);
    formData.append('latitude', String(latitude));
    formData.append('longitude', String(longitude));
    formData.append('locationSource', locationSource);
    if (gpsAccuracy) formData.append('gpsAccuracy', String(gpsAccuracy));
    formData.append('observationTimestamp', new Date().toISOString());
    formData.append('visibleErosion', String(visibleErosion));
    formData.append('constructionNearby', String(constructionNearby));
    formData.append('discolorationDebris', String(discolorationDebris));
    formData.append('recentRainfall', String(recentRainfall));
    if (userNotes) formData.append('userNotes', userNotes);
    if (reporterContact) formData.append('reporterContact', reporterContact);
    if (!isProposingNew && selectedExistingId) formData.append('springId', selectedExistingId);
    formData.append('idempotencyKey', `rpt-client-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`);
    formData.append('isDemo', 'true'); // Clearly marked demo

    try {
      const response = await api.submitReport(formData);
      setIsSubmitting(false);
      onSuccess(response);
    } catch (err: any) {
      setIsSubmitting(false);
      setSubmitError(err.message || 'Submission failed. Please check network and try again.');
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-20">
      
      {/* Header with Progress Steps */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="w-8 h-8 rounded-lg bg-spring-100 text-spring-700 font-bold flex items-center justify-center text-sm">
              {currentStep}/7
            </span>
            <div>
              <h1 className="font-bold text-base sm:text-lg text-slate-900">
                {currentStep === 1 && 'Step 1: Mountain Safety Checklist'}
                {currentStep === 2 && 'Step 2: Identify the Mountain Spring'}
                {currentStep === 3 && 'Step 3: Capture Ground Photograph'}
                {currentStep === 4 && 'Step 4: Record Water-Flow Condition'}
                {currentStep === 5 && 'Step 5: Capture GPS Coordinates'}
                {currentStep === 6 && 'Step 6: Optional Field Observations'}
                {currentStep === 7 && 'Step 7: Final Review & Consent'}
              </h1>
              <p className="text-xs text-slate-500">
                Dhara-Drop Himalayan Community Monitoring Workflow
              </p>
            </div>
          </div>
          <button
            onClick={onCancel}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
            title="Cancel and Exit"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
          <div
            className="bg-gradient-to-r from-spring-500 to-forest-500 h-full transition-all duration-300"
            style={{ width: `${(currentStep / 7) * 100}%` }}
          />
        </div>
      </div>

      {/* Error Message Alert */}
      {submitError && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm flex items-start space-x-2.5">
          <AlertTriangle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <div className="font-bold">Submission Error</div>
            <div>{submitError}</div>
          </div>
        </div>
      )}

      {/* ================= STEP 1: SAFETY ================= */}
      {currentStep === 1 && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 space-y-2">
            <div className="flex items-center space-x-2 text-amber-800 font-bold text-sm">
              <ShieldAlert className="h-5 w-5 text-amber-600" />
              <span>{t('safetyAlertTitle')}</span>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed text-amber-900">
              {t('safetyAlertBody')}
            </p>
          </div>

          <div className="space-y-3 pt-2">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Mandatory Safety Rules for Mountain Observers:
            </div>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
              <li className="flex items-start space-x-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                <span>Never stand directly below steep crumbly scree or fresh road-cut excavation slopes.</span>
              </li>
              <li className="flex items-start space-x-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                <span>Do not attempt to record springs during active torrential downpours, cloudbursts, or flood warnings.</span>
              </li>
              <li className="flex items-start space-x-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                <span>Do not climb into deep stone cistern tanks or slippery Naula chambers.</span>
              </li>
            </ul>
          </div>

          <label className="flex items-start space-x-3 p-4 rounded-xl border-2 border-amber-300 bg-amber-50/50 cursor-pointer hover:bg-amber-100/50 transition">
            <input
              type="checkbox"
              checked={safetyConfirmed}
              onChange={(e) => setSafetyConfirmed(e.target.checked)}
              className="mt-1 h-4 w-4 text-spring-600 rounded border-slate-300 focus:ring-spring-500"
            />
            <span className="text-xs sm:text-sm font-semibold text-slate-800 leading-snug">
              {t('safetyAcknowledge')}
            </span>
          </label>

          <div className="flex justify-end pt-4">
            <button
              disabled={!safetyConfirmed}
              onClick={() => setCurrentStep(2)}
              className="flex items-center space-x-2 px-6 py-3 rounded-xl bg-spring-600 hover:bg-spring-700 disabled:opacity-50 text-white font-bold text-sm shadow transition"
            >
              <span>Continue to Spring Identity</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* ================= STEP 2: SPRING IDENTITY ================= */}
      {currentStep === 2 && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
          {/* Propose vs Existing Switcher */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl text-xs font-semibold">
            <button
              onClick={() => setIsProposingNew(true)}
              className={`py-2.5 rounded-lg transition ${
                isProposingNew ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t('proposeNew')}
            </button>
            <button
              onClick={() => setIsProposingNew(false)}
              className={`py-2.5 rounded-lg transition ${
                !isProposingNew ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t('selectExisting')}
            </button>
          </div>

          {/* Existing Spring Selector */}
          {!isProposingNew ? (
            <div className="space-y-3">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Select from Known Springs ({existingSprings.length})
              </label>
              <select
                value={selectedExistingId}
                onChange={(e) => handleSelectExisting(e.target.value)}
                className="w-full p-3 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-spring-500 bg-white"
              >
                <option value="">-- Choose a registered spring --</option>
                {existingSprings.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.village}, {s.district}) - {s.source_type}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  {t('springName')} *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Syahi Devi Dhara, Binsar Gaon Naula"
                  value={springName}
                  onChange={(e) => setSpringName(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-spring-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    {t('village')} *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sheetlakhet, Chanoda"
                    value={village}
                    onChange={(e) => setVillage(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-spring-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    {t('district')} *
                  </label>
                  <select
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-spring-500 bg-white"
                  >
                    {UTTARAKHAND_DISTRICTS.map(d => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  {t('sourceType')} *
                </label>
                <select
                  value={sourceType}
                  onChange={(e) => setSourceType(e.target.value as SourceType)}
                  className="w-full p-3 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-spring-500 bg-white"
                >
                  <option value="Dhara">{t('sourceTypeDhara')}</option>
                  <option value="Naula">{t('sourceTypeNaula')}</option>
                  <option value="Other Spring">{t('sourceTypeOther')}</option>
                  <option value="Unknown">{t('sourceTypeUnknown')}</option>
                </select>
              </div>

              {/* Duplicate Detection Warning Modal/Box */}
              {duplicateWarning.length > 0 && (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 space-y-2 text-xs">
                  <div className="flex items-center space-x-1.5 font-bold text-amber-800">
                    <Info className="h-4 w-4" />
                    <span>Potential Duplicate Springs Detected</span>
                  </div>
                  <p>A similar spring already exists nearby. You can select it instead of creating a duplicate:</p>
                  <div className="space-y-1.5 pt-1">
                    {duplicateWarning.map(dup => (
                      <div key={dup.id} className="p-2 bg-white rounded-lg border border-amber-200 flex items-center justify-between">
                        <div>
                          <div className="font-bold text-slate-800">{dup.name} ({dup.village})</div>
                          <div className="text-[11px] text-amber-700">{dup.matchReason}</div>
                        </div>
                        <button
                          onClick={() => {
                            setIsProposingNew(false);
                            handleSelectExisting(dup.id);
                          }}
                          className="px-2.5 py-1 text-xs bg-spring-600 text-white rounded font-medium hover:bg-spring-700"
                        >
                          Use This Spring
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="flex justify-between pt-4 border-t border-slate-100">
            <button
              onClick={() => setCurrentStep(1)}
              className="flex items-center space-x-1.5 px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-semibold"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back</span>
            </button>
            <button
              disabled={isProposingNew ? !springName.trim() || !village.trim() : !selectedExistingId}
              onClick={() => setCurrentStep(3)}
              className="flex items-center space-x-1.5 px-6 py-2.5 rounded-xl bg-spring-600 hover:bg-spring-700 disabled:opacity-50 text-white font-bold text-xs sm:text-sm shadow transition"
            >
              <span>Continue to Photo</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* ================= STEP 3: GROUND PHOTOGRAPH ================= */}
      {currentStep === 3 && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
          <div className="space-y-1">
            <h2 className="font-bold text-slate-900 text-base">{t('photoPrompt')}</h2>
            <p className="text-xs text-slate-500">{t('photoHelp')}</p>
          </div>

          {photoPreview ? (
            <div className="space-y-3">
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 aspect-video max-h-80 bg-slate-900 flex items-center justify-center">
                <img
                  src={photoPreview}
                  alt="Spring outlet preview"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="flex space-x-3">
                <label className="flex-1 py-2.5 px-4 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold text-center cursor-pointer transition">
                  <span>{t('retakePhoto')}</span>
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    className="hidden"
                    onChange={handlePhotoSelect}
                  />
                </label>
                <button
                  onClick={() => { setPhotoFile(null); setPhotoPreview(null); }}
                  className="py-2.5 px-4 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold transition"
                >
                  {t('removePhoto')}
                </button>
              </div>
            </div>
          ) : (
            <div className="border-2 border-dashed border-slate-300 rounded-2xl p-8 text-center space-y-4 hover:border-spring-400 transition bg-slate-50/50">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-spring-100 text-spring-600 flex items-center justify-center">
                <Camera className="h-7 w-7" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800">
                  Take a photo of the spring spout or water pool
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Supports live camera capture or gallery selection (JPEG, PNG, WebP up to 10MB)
                </p>
              </div>

              <label className="inline-flex items-center space-x-2 px-5 py-3 rounded-xl bg-spring-600 hover:bg-spring-700 text-white font-bold text-xs sm:text-sm cursor-pointer shadow transition hover:scale-105">
                <Camera className="h-4 w-4" />
                <span>{t('chooseFromGallery')}</span>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={handlePhotoSelect}
                />
              </label>
            </div>
          )}

          <div className="flex justify-between pt-4 border-t border-slate-100">
            <button
              onClick={() => setCurrentStep(2)}
              className="flex items-center space-x-1.5 px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-semibold"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back</span>
            </button>
            <button
              disabled={!photoFile}
              onClick={() => setCurrentStep(4)}
              className="flex items-center space-x-1.5 px-6 py-2.5 rounded-xl bg-spring-600 hover:bg-spring-700 disabled:opacity-50 text-white font-bold text-xs sm:text-sm shadow transition"
            >
              <span>Continue to Water Flow</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* ================= STEP 4: WATER-FLOW CONDITION ================= */}
      {currentStep === 4 && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
          <div className="space-y-1">
            <h2 className="font-bold text-slate-900 text-base">{t('flowStatusLabel')}</h2>
            <p className="text-xs text-slate-500">
              Select the current visual state of water discharge observed at the spring outlet.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { status: 'Normal' as FlowStatus, label: t('flowNormal'), color: 'emerald', icon: '💧' },
              { status: 'Trickling' as FlowStatus, label: t('flowTrickling'), color: 'amber', icon: '💧' },
              { status: 'Completely Dried' as FlowStatus, label: t('flowDry'), color: 'red', icon: '🏜️' },
              { status: 'Unable to determine' as FlowStatus, label: t('flowUndetermined'), color: 'slate', icon: '❓' },
            ].map(item => (
              <label
                key={item.status}
                className={`p-4 rounded-xl border-2 flex items-start space-x-3 cursor-pointer transition ${
                  flowStatus === item.status
                    ? `border-${item.color}-500 bg-${item.color}-50/60 ring-2 ring-${item.color}-400/20`
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <input
                  type="radio"
                  name="flowStatus"
                  value={item.status}
                  checked={flowStatus === item.status}
                  onChange={() => setFlowStatus(item.status)}
                  className="mt-1 h-4 w-4 text-spring-600"
                />
                <div>
                  <div className="font-bold text-slate-900 text-xs sm:text-sm flex items-center space-x-1.5">
                    <span>{item.icon}</span>
                    <span>{item.status}</span>
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5 leading-snug">
                    {item.label}
                  </div>
                </div>
              </label>
            ))}
          </div>

          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600 flex items-start space-x-2">
            <Info className="h-4 w-4 text-slate-500 flex-shrink-0 mt-0.5" />
            <p>{t('flowCategoricalNotice')}</p>
          </div>

          <div className="flex justify-between pt-4 border-t border-slate-100">
            <button
              onClick={() => setCurrentStep(3)}
              className="flex items-center space-x-1.5 px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-semibold"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back</span>
            </button>
            <button
              onClick={() => {
                setCurrentStep(5);
                if (!latitude || !longitude) requestGpsLocation();
              }}
              className="flex items-center space-x-1.5 px-6 py-2.5 rounded-xl bg-spring-600 hover:bg-spring-700 text-white font-bold text-xs sm:text-sm shadow transition"
            >
              <span>Continue to GPS Location</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* ================= STEP 5: GPS & MAP LOCATION ================= */}
      {currentStep === 5 && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h2 className="font-bold text-slate-900 text-base">{t('gpsTitle')}</h2>
              <p className="text-xs text-slate-500">{t('gpsNotice')}</p>
            </div>
            <button
              onClick={requestGpsLocation}
              disabled={isLocating}
              className="flex items-center space-x-1.5 px-3 py-1.5 bg-spring-50 hover:bg-spring-100 text-spring-700 border border-spring-200 rounded-lg text-xs font-bold transition"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLocating ? 'animate-spin' : ''}`} />
              <span>{isLocating ? t('gpsLocating') : t('gpsRetry')}</span>
            </button>
          </div>

          {/* Coordinate Summary Card */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold uppercase tracking-wider text-slate-400">Captured Coordinates</span>
              <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                locationSource === 'GPS' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
              }`}>
                Source: {locationSource}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1 font-mono text-xs sm:text-sm">
              <div className="bg-white p-2 rounded-lg border border-slate-200">
                <span className="text-[10px] text-slate-400 block font-sans">Latitude</span>
                <span className="font-bold text-slate-800">{latitude ? latitude.toFixed(5) : 'Detecting...'}</span>
              </div>
              <div className="bg-white p-2 rounded-lg border border-slate-200">
                <span className="text-[10px] text-slate-400 block font-sans">Longitude</span>
                <span className="font-bold text-slate-800">{longitude ? longitude.toFixed(5) : 'Detecting...'}</span>
              </div>
              <div className="bg-white p-2 rounded-lg border border-slate-200 col-span-2 sm:col-span-1">
                <span className="text-[10px] text-slate-400 block font-sans">Accuracy</span>
                <span className="font-bold text-slate-800">{gpsAccuracy ? `±${gpsAccuracy}m` : (locationSource === 'Manual Pin' ? 'Manual Pin' : '—')}</span>
              </div>
            </div>
          </div>

          {gpsError && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center space-x-2">
              <AlertTriangle className="h-4 w-4 text-amber-600 flex-shrink-0" />
              <span>{gpsError}</span>
            </div>
          )}

          {/* Interactive Leaflet Map for Pin Placement / Verification */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <span>Interactive Map Verification:</span>
              <button
                onClick={() => {
                  setManualPickerActive(!manualPickerActive);
                  setLocationSource('Manual Pin');
                }}
                className="text-spring-600 hover:text-spring-800 flex items-center space-x-1"
              >
                <Crosshair className="h-3.5 w-3.5" />
                <span>{manualPickerActive ? 'Click on map to place pin' : 'Reposition pin manually'}</span>
              </button>
            </div>

            <LeafletMap
              pickerMode={true}
              pickerLat={latitude || 29.6214}
              pickerLng={longitude || 79.5482}
              onPickCoordinates={(lat, lng) => {
                setLatitude(lat);
                setLongitude(lng);
                setLocationSource('Manual Pin');
                setGpsAccuracy(null);
              }}
              height="280px"
              zoom={11}
            />
          </div>

          <div className="flex justify-between pt-4 border-t border-slate-100">
            <button
              onClick={() => setCurrentStep(4)}
              className="flex items-center space-x-1.5 px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-semibold"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back</span>
            </button>
            <button
              disabled={!latitude || !longitude}
              onClick={() => setCurrentStep(6)}
              className="flex items-center space-x-1.5 px-6 py-2.5 rounded-xl bg-spring-600 hover:bg-spring-700 disabled:opacity-50 text-white font-bold text-xs sm:text-sm shadow transition"
            >
              <span>Continue to Observations</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* ================= STEP 6: OPTIONAL OBSERVATIONS ================= */}
      {currentStep === 6 && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
          <div className="space-y-1">
            <h2 className="font-bold text-slate-900 text-base">{t('obsTitle')}</h2>
            <p className="text-xs text-slate-500">{t('obsSubtitle')}</p>
          </div>

          <div className="space-y-3">
            {[
              {
                id: 'erosion',
                label: t('obsErosion'),
                desc: 'Loose scree, soil sliding, or gullies developing above spring',
                checked: visibleErosion,
                setter: setVisibleErosion
              },
              {
                id: 'construction',
                label: t('obsConstruction'),
                desc: 'JCB excavation, road cutting, blasted rock, or new concrete structures uphill',
                checked: constructionNearby,
                setter: setConstructionNearby
              },
              {
                id: 'debris',
                label: t('obsDiscoloration'),
                desc: 'Turbid silt, floating film, leaf decay, animal dung, or plastic waste in tank',
                checked: discolorationDebris,
                setter: setDiscolorationDebris
              },
              {
                id: 'rainfall',
                label: t('obsRainfall'),
                desc: 'Recent monsoon storm or excessive precipitation in the local catchment',
                checked: recentRainfall,
                setter: setRecentRainfall
              },
            ].map(item => (
              <label
                key={item.id}
                className={`p-3.5 rounded-xl border flex items-start space-x-3 cursor-pointer transition ${
                  item.checked ? 'border-spring-500 bg-spring-50/50' : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={(e) => item.setter(e.target.checked)}
                  className="mt-1 h-4 w-4 text-spring-600 rounded border-slate-300"
                />
                <div>
                  <div className="font-semibold text-xs sm:text-sm text-slate-800">{item.label}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{item.desc}</div>
                </div>
              </label>
            ))}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {t('obsNotes')}
            </label>
            <textarea
              rows={3}
              placeholder={t('obsNotesPlaceholder')}
              value={userNotes}
              onChange={(e) => setUserNotes(e.target.value)}
              className="w-full p-3 rounded-xl border border-slate-300 text-xs sm:text-sm focus:ring-2 focus:ring-spring-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {t('reporterContact')}
            </label>
            <input
              type="text"
              placeholder="e.g. 98XXXXXXXX or email@domain.com (Strictly confidential)"
              value={reporterContact}
              onChange={(e) => setReporterContact(e.target.value)}
              className="w-full p-3 rounded-xl border border-slate-300 text-xs sm:text-sm focus:ring-2 focus:ring-spring-500"
            />
          </div>

          <div className="flex justify-between pt-4 border-t border-slate-100">
            <button
              onClick={() => setCurrentStep(5)}
              className="flex items-center space-x-1.5 px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-semibold"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back</span>
            </button>
            <button
              onClick={() => setCurrentStep(7)}
              className="flex items-center space-x-1.5 px-6 py-2.5 rounded-xl bg-spring-600 hover:bg-spring-700 text-white font-bold text-xs sm:text-sm shadow transition"
            >
              <span>Review Report</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* ================= STEP 7: REVIEW & CONSENT ================= */}
      {currentStep === 7 && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
          <div className="space-y-1">
            <h2 className="font-bold text-slate-900 text-base">{t('reviewTitle')}</h2>
            <p className="text-xs text-slate-500">
              Verify your field submission before storing in the canonical database.
            </p>
          </div>

          {/* Photo & Metadata Preview Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
            {photoPreview && (
              <div className="rounded-xl overflow-hidden aspect-video md:aspect-square bg-slate-900 flex items-center justify-center">
                <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
              </div>
            )}
            <div className="md:col-span-2 space-y-2 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-slate-400 block">Spring Name</span>
                  <span className="font-bold text-slate-800 text-sm">{springName}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Source Type</span>
                  <span className="font-bold text-slate-800">{sourceType}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Location</span>
                  <span className="font-bold text-slate-800">{village}, {district}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Flow Condition</span>
                  <span className={`font-bold px-1.5 py-0.5 rounded text-[11px] inline-block ${
                    flowStatus === 'Normal' ? 'bg-emerald-100 text-emerald-800' : flowStatus === 'Trickling' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {flowStatus}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Coordinates</span>
                  <span className="font-mono text-slate-700">{latitude?.toFixed(4)}, {longitude?.toFixed(4)} ({locationSource})</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Initial Status</span>
                  <span className="font-semibold text-spring-700">Awaiting Verification</span>
                </div>
              </div>

              {userNotes && (
                <div className="pt-2 border-t border-slate-200">
                  <span className="text-slate-400 block">Observer Notes</span>
                  <p className="italic text-slate-700">{userNotes}</p>
                </div>
              )}
            </div>
          </div>

          {/* Consent Checkbox */}
          <label className="flex items-start space-x-3 p-4 rounded-xl border border-slate-200 bg-white cursor-pointer hover:bg-slate-50 transition">
            <input
              type="checkbox"
              checked={consentConfirmed}
              onChange={(e) => setConsentConfirmed(e.target.checked)}
              className="mt-1 h-4 w-4 text-spring-600 rounded border-slate-300"
            />
            <span className="text-xs text-slate-700 leading-relaxed font-medium">
              {t('consentNotice')}
            </span>
          </label>

          <div className="flex justify-between pt-4 border-t border-slate-100">
            <button
              disabled={isSubmitting}
              onClick={() => setCurrentStep(6)}
              className="flex items-center space-x-1.5 px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-semibold"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back</span>
            </button>

            <button
              disabled={!consentConfirmed || isSubmitting}
              onClick={handleSubmitReport}
              className="flex items-center space-x-2 px-8 py-3 rounded-xl bg-gradient-to-r from-spring-600 to-forest-600 hover:from-spring-700 hover:to-forest-700 disabled:opacity-50 text-white font-bold text-sm shadow-md transition hover:scale-[1.02]"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  <span>{t('submitting')}</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-5 w-5" />
                  <span>{t('btnSubmit')}</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
