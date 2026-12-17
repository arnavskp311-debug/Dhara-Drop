import React from 'react';
import {
  GraduationCap,
  Award,
  ShieldCheck,
  PhoneCall,
  Sparkles
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const Footer: React.FC<{ onNavigate: (view: string) => void }> = ({ onNavigate }) => {
  const { language } = useLanguage();
  const isHi = language === 'hi';

  return (
    <footer className="bg-[#F0EDE6] text-[#46545D] border-t border-[#DCD6CC] mt-20 text-xs">
      <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8 space-y-10">
        
        {/* Main 4-Column Institutional Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          
          {/* Col 1: Brand & Purpose */}
          <div className="space-y-3.5">
            <div className="flex items-center space-x-3">
              <img
                src="/logo.jpg"
                alt="Dhara-Drop Logo"
                className="w-11 h-11 rounded-full object-cover border border-[#DCD6CC] bg-[#FAF8F5] shadow-xs flex-shrink-0"
              />
              <div>
                <span className="font-bold text-base text-[#14222B] tracking-tight block">
                  Dhara&#8209;Drop
                </span>
                <span className="text-[10px] text-[#166534] font-bold tracking-wider uppercase block">
                  {isHi ? 'उत्तराखंड जल स्रोत पुनर्जीवन' : 'Uttarakhand Springs Revival'}
                </span>
              </div>
            </div>
            <p className="text-[#46545D] leading-relaxed text-xs">
              {isHi
                ? 'उत्तराखंड के पारंपरिक पर्वतीय जल स्रोतों (धारा व नौला) के संरक्षण व पुनर्जीवन हेतु जन-सहभागिता आधारित स्वास्थ्य मानचित्रण प्रणाली।'
                : 'Crowd-Sourced Health Mapping & Revival Archive for Traditional Mountain Springs (Dharas and Naulas) in Uttarakhand, India.'}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-white text-[#166534] border border-[#DCD6CC]">
                <Sparkles className="h-3 w-3 text-[#166534]" />
                <span>UN SDG 6: Clean Water</span>
              </span>
              <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-white text-[#0369A1] border border-[#DCD6CC]">
                <ShieldCheck className="h-3 w-3 text-[#0369A1]" />
                <span>DPDP 2023 Compliant</span>
              </span>
            </div>
          </div>

          {/* Col 2: Navigation Links */}
          <div>
            <h4 className="font-bold text-[#14222B] uppercase tracking-wider text-[11px] mb-3.5">
              {isHi ? 'मुख्य नेविगेशन' : 'Platform Navigation'}
            </h4>
            <ul className="space-y-2 text-[#46545D]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('landing')}
                  className="hover:text-[#14222B] hover:underline transition-colors text-left"
                >
                  {isHi ? 'होम व अवलोकन' : 'Home & Overview'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('map')}
                  className="hover:text-[#14222B] hover:underline transition-colors text-left"
                >
                  {isHi ? 'इंटरैक्टिव स्वास्थ्य मानचित्र' : 'Interactive Health Map'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('report')}
                  className="text-[#166534] font-semibold hover:underline transition-colors text-left"
                >
                  + {isHi ? 'पर्वतीय जल स्रोत रिपोर्ट करें' : 'Report a Mountain Spring'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('dashboard')}
                  className="hover:text-[#14222B] hover:underline transition-colors text-left"
                >
                  {isHi ? 'विश्लेषण व रुझान' : 'Analytics & Trends'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('track')}
                  className="hover:text-[#14222B] hover:underline transition-colors text-left"
                >
                  {isHi ? 'रिपोर्ट स्थिति ट्रैक करें' : 'Track Report Status'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('review_queue')}
                  className="hover:text-[#14222B] hover:underline transition-colors text-left"
                >
                  {isHi ? 'समीक्षा व सत्यापन कतार' : 'Reviewer Triage Queue'}
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Mountain Conservation & Hydrology */}
          <div>
            <h4 className="font-bold text-[#14222B] uppercase tracking-wider text-[11px] mb-3.5">
              {isHi ? 'पर्वतीय जल संरक्षण' : 'Mountain Conservation'}
            </h4>
            <ul className="space-y-2 text-[#46545D] text-xs">
              <li>{isHi ? 'स्प्रिंग-शेड हाइड्रोलॉजिकल मैपिंग' : 'Spring-Shed Hydrological Mapping'}</li>
              <li>{isHi ? 'बांज (चौड़ी पत्ती) वृक्षारोपण' : 'Broadleaf Banj Oak Catchment Revival'}</li>
              <li>{isHi ? 'कंटूर ट्रेंच व खाल-चाल पुनर्भरण' : 'Contour Trenching & Recharge Ponds'}</li>
              <li>{isHi ? 'ऐतिहासिक नौला स्थापत्य संरक्षण' : 'Heritage Stone Naula Architecture'}</li>
              <li className="pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('privacy_help')}
                  className="text-[#0369A1] font-semibold hover:underline"
                >
                  {isHi ? 'धारा बनाम नौला मार्गदर्शिका' : 'Dhara vs Naula Field Guide'}
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Safety & Emergency Protocol */}
          <div className="space-y-3">
            <h4 className="font-bold text-[#14222B] uppercase tracking-wider text-[11px] mb-3.5">
              {isHi ? 'सुरक्षा व आपातकालीन सेवा' : 'Safety & Emergency'}
            </h4>
            <p className="text-[#46545D] leading-relaxed text-xs">
              {isHi
                ? 'भूस्खलन संभावित ढलानों या भारी बारिश के समय स्रोतों के समीप न जाएं। फील्ड पर्यवेक्षक स्थिर पगडंडी पर रहकर ही प्रेक्षण दर्ज करें।'
                : 'Never record near active scree slopes, flood channels, or loose rubble. Field observers must prioritize personal safety.'}
            </p>
            <div className="p-3 rounded-lg bg-[#FEF6E4] border border-[#F0DFB8] space-y-1">
              <div className="text-[11px] font-bold text-[#854D0E] flex items-center space-x-1.5">
                <PhoneCall className="h-3.5 w-3.5 text-[#A16207]" />
                <span>{isHi ? 'उत्तराखंड राज्य आपदा हेल्पलाइन' : 'State Disaster Helpline'}</span>
              </div>
              <div className="text-sm font-mono font-bold text-[#14222B] tracking-wide">
                1070 / 112
              </div>
            </div>
          </div>

        </div>

        {/* Institutional Project Attribution Card */}
        <div className="rounded-xl bg-white p-5 sm:p-6 border border-[#DCD6CC] shadow-xs">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            
            {/* Student & School Info */}
            <div className="flex items-start space-x-4">
              <div className="w-11 h-11 rounded-lg bg-[#EEF6F0] border border-[#C6E0CE] text-[#166534] flex items-center justify-center flex-shrink-0">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div className="space-y-0.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#166534] block">
                  {isHi ? 'परियोजना निर्माता' : 'Project Creator & Developer'}
                </span>
                <h3 className="text-base sm:text-lg font-bold text-[#14222B] tracking-tight">
                  Arnav Sharma
                </h3>
                <p className="text-[#14222B] font-medium text-xs sm:text-sm">
                  Class XI • S.R. DAV Public School, Dayanand Vihar
                </p>
                <p className="text-[11px] text-[#5E6B73]">
                  {isHi
                    ? 'पारंपरिक जल स्रोतों के संरक्षण व सतत विकास लक्ष्य (SDG 6) हेतु तकनीकी नवाचार'
                    : 'Designed & Built for Uttarakhand Mountain Springs Conservation & UN SDG 6'}
                </p>
              </div>
            </div>

            {/* Divider */}
            <div className="w-full lg:w-px h-px lg:h-14 bg-[#E5E0D8]" aria-hidden="true" />

            {/* Mentor Info */}
            <div className="flex items-start space-x-4">
              <div className="w-11 h-11 rounded-lg bg-[#FEF6E4] border border-[#F0DFB8] text-[#92400E] flex items-center justify-center flex-shrink-0">
                <Award className="h-5 w-5" />
              </div>
              <div className="space-y-0.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#92400E] block">
                  {isHi ? 'मार्गदर्शक शिक्षिका' : 'Project Mentor & Guide'}
                </span>
                <h3 className="text-base sm:text-lg font-bold text-[#14222B] tracking-tight">
                  Ms. Vineeta Garg
                </h3>
                <p className="text-[#14222B] font-medium text-xs sm:text-sm">
                  S.R. DAV Public School, Dayanand Vihar
                </p>
                <p className="text-[11px] text-[#5E6B73]">
                  {isHi
                    ? 'अनुसंधान, तकनीकी संरचना एवं सामाजिक प्रभाव हेतु अकादमिक मार्गदर्शन'
                    : 'Academic Mentorship, Technical Architecture & Social Impact Guidance'}
                </p>
              </div>
            </div>

          </div>
        </div>

        {/* Bottom Legal & Copyright Bar */}
        <div className="pt-5 border-t border-[#DCD6CC] flex flex-col sm:flex-row items-center justify-between text-[#5E6B73] text-[11px] gap-3">
          <p className="text-center sm:text-left">
            © 2026 Dhara-Drop Initiative • Developed by <strong className="text-[#14222B]">Arnav Sharma</strong> (Class XI, S.R. DAV Public School, Dayanand Vihar)
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('privacy_help')}
              className="hover:text-[#14222B] transition"
            >
              {isHi ? 'गोपनीयता नीति' : 'Privacy Policy'}
            </button>
            <span className="text-[#CFC8BC]">•</span>
            <button
              type="button"
              onClick={() => onNavigate('integrations')}
              className="hover:text-[#14222B] transition"
            >
              {isHi ? 'एकीकरण स्वास्थ्य' : 'Integration Health'}
            </button>
            <span className="text-[#CFC8BC]">•</span>
            <button
              type="button"
              onClick={() => onNavigate('audit')}
              className="hover:text-[#14222B] transition"
            >
              {isHi ? 'सिस्टम ऑडिट' : 'Audit Logs'}
            </button>
          </div>
        </div>

      </div>
    </footer>
  );
};
