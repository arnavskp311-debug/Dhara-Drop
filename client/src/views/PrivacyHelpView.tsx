import React from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  HelpCircle,
  Droplets,
  Lock,
  Phone,
  BookOpen,
  Info
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const PrivacyHelpView: React.FC = () => {
  const { t } = useLanguage();

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20 animate-in fade-in text-xs sm:text-sm">
      
      {/* Header */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-2">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Himalayan Mountain Safety, Spring Heritage & Privacy Policy
        </h1>
        <p className="text-slate-500">
          Field guidance for community volunteers, students, and Panchayat members in Uttarakhand.
        </p>
      </div>

      {/* Mountain Terrain Safety Protocol */}
      <section className="bg-amber-50/80 border border-amber-300 rounded-3xl p-6 sm:p-8 space-y-4">
        <div className="flex items-center space-x-3 text-amber-900 font-bold text-base">
          <ShieldAlert className="h-6 w-6 text-amber-600 flex-shrink-0" />
          <span>Mountain Safety Protocol & Hazard Avoidance</span>
        </div>
        <p className="text-amber-950 leading-relaxed font-medium">
          The rugged geography of Uttarakhand requires extreme caution. When observing or photographing a spring:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
          <div className="p-4 bg-white rounded-xl border border-amber-200 space-y-1">
            <h4 className="font-bold text-slate-900">1. Slope Stability & Scree</h4>
            <p className="text-slate-600 text-xs leading-relaxed">
              Never stand below active rockfall zones or freshly bulldozed hillside road-cuts. Unstable shale and loose boulders can slide without warning.
            </p>
          </div>

          <div className="p-4 bg-white rounded-xl border border-amber-200 space-y-1">
            <h4 className="font-bold text-slate-900">2. Cloudburst & Flash Flood Avoidance</h4>
            <p className="text-slate-600 text-xs leading-relaxed">
              Never visit mountain ravines (*gadheras*) during heavy cloudburst conditions or intense monsoon precipitation. Mountain run-off rises in minutes.
            </p>
          </div>

          <div className="p-4 bg-white rounded-xl border border-amber-200 space-y-1">
            <h4 className="font-bold text-slate-900">3. Naula Cistern Caution</h4>
            <p className="text-slate-600 text-xs leading-relaxed">
              Do not step onto slippery algae-covered submerged stone steps inside ancient Naulas. Photograph from the outer threshold.
            </p>
          </div>

          <div className="p-4 bg-white rounded-xl border border-amber-200 space-y-1">
            <h4 className="font-bold text-slate-900">4. Do Not Infer Potability</h4>
            <p className="text-slate-600 text-xs leading-relaxed">
              Crystal clarity does not guarantee microbiological or mineral safety. Water safety requires certified district laboratory testing.
            </p>
          </div>
        </div>
      </section>

      {/* Dhara & Naula Cultural Heritage Field Guide */}
      <section className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center space-x-2 text-slate-900 font-bold text-base">
          <BookOpen className="h-5 w-5 text-spring-600" />
          <span>Traditional Mountain Springs Field Classification Guide</span>
        </div>

        <div className="space-y-4 text-slate-700 leading-relaxed">
          <div className="p-4 bg-sky-50/50 rounded-2xl border border-sky-100 space-y-2">
            <h3 className="font-bold text-slate-900 text-sm flex items-center space-x-2">
              <span>What is a Dhara (धारा)?</span>
            </h3>
            <p>
              A <strong>Dhara</strong> is a gravity-fed hillside spring where groundwater emerges under natural hydraulic gradient through fractures, joints, or bedding planes in the bedrock. Traditionally, villagers directed this flow through stone or wood conduits carved with lion (*Singh-Mukh*), cow, or elephant faces into stone drainage chutes.
            </p>
          </div>

          <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100 space-y-2">
            <h3 className="font-bold text-slate-900 text-sm flex items-center space-x-2">
              <span>What is a Naula (नौला)?</span>
            </h3>
            <p>
              A <strong>Naula</strong> is an architectural stone step-well built over a subterranean seepage aquifer. Dating back to the Katyuri and Chand dynasties (7th to 16th century), Naulas feature square masonry tanks beneath miniature temple pavilions designed to maintain cool temperatures and prevent evaporation. Inflow occurs purely through unconfined aquifer percolation from the base.
            </p>
          </div>
        </div>
      </section>

      {/* Privacy Policy & Coordinate Protection */}
      <section className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center space-x-2 text-slate-900 font-bold text-base">
          <Lock className="h-5 w-5 text-emerald-600" />
          <span>Data Privacy & Ecological Protection Policy</span>
        </div>

        <div className="space-y-3 text-slate-600 leading-relaxed">
          <p>
            Dhara-Drop adheres to the principles of the <em>Digital Personal Data Protection (DPDP) Act</em> and strict environmental conservation ethics:
          </p>
          <ul className="list-disc list-inside space-y-1.5 pl-2">
            <li>
              <strong>Coordinate Fuzzing:</strong> To prevent illegal commercial water extraction and protect sacred, remote water sources, public dashboard coordinates are automatically rounded to ~0.01° (~1.1 km precision). Exact coordinates are restricted to authorized reviewers and field officers.
            </li>
            <li>
              <strong>Voluntary Contact Details:</strong> Phone numbers and email addresses are entirely optional. If provided, they are stored securely and never displayed on public pages or exports.
            </li>
            <li>
              <strong>CSV Injection Defense:</strong> All spreadsheet exports sanitize formula triggers (<code>=</code>, <code>+</code>, <code>-</code>, <code>@</code>) to prevent spreadsheet exploit attacks.
            </li>
          </ul>
        </div>
      </section>

      {/* Emergency Hotlines */}
      <section className="p-6 bg-slate-900 text-white rounded-3xl space-y-3">
        <div className="flex items-center space-x-2 font-bold text-sm">
          <Phone className="h-4 w-4 text-emerald-400" />
          <span>Emergency Assistance Contacts (Uttarakhand)</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-1">
          <div className="p-3 bg-white/10 rounded-xl">
            <span className="text-slate-400 block text-[10px]">State Disaster Control</span>
            <span className="font-bold text-white text-sm">1070 / 112</span>
          </div>
          <div className="p-3 bg-white/10 rounded-xl">
            <span className="text-slate-400 block text-[10px]">Uttarakhand Jal Sansthan</span>
            <span className="font-bold text-white text-sm">1800-180-4100</span>
          </div>
          <div className="p-3 bg-white/10 rounded-xl">
            <span className="text-slate-400 block text-[10px]">Himalayan Spring Network</span>
            <span className="font-bold text-white text-sm">support@dharadrop.uk.gov.in</span>
          </div>
        </div>
      </section>

    </div>
  );
};
