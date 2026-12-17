import React from 'react';
import {
  ShieldAlert,
  Lock,
  Phone,
  BookOpen
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const PrivacyHelpView: React.FC = () => {
  const { language } = useLanguage();
  const isHi = language === 'hi';

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20 animate-in fade-in text-xs sm:text-sm">
      
      {/* Header */}
      <div className="bg-white p-6 sm:p-8 rounded-xl border border-slate-200/90 shadow-xs space-y-2">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
          {isHi ? 'हिमालयी पर्वतीय सुरक्षा, जल स्रोत धरोहर व गोपनीयता नीति' : 'Himalayan Mountain Safety, Spring Heritage & Privacy Policy'}
        </h1>
        <p className="text-slate-500 text-xs sm:text-sm">
          {isHi 
            ? 'उत्तराखंड के सामुदायिक स्वयंसेवकों, विद्यार्थियों और पंचायत सदस्यों हेतु स्थलीय दिशानिर्देश।'
            : 'Field guidance for community volunteers, students, and Panchayat members in Uttarakhand.'}
        </p>
      </div>

      {/* Mountain Terrain Safety Protocol */}
      <section className="bg-amber-50/80 border border-amber-300 rounded-xl p-6 sm:p-8 space-y-4">
        <div className="flex items-center space-x-3 text-amber-900 font-bold text-base">
          <ShieldAlert className="h-6 w-6 text-amber-600 flex-shrink-0" />
          <span>{isHi ? 'पर्वतीय सुरक्षा प्रोटोकॉल व आपदा निवारण' : 'Mountain Safety Protocol & Hazard Avoidance'}</span>
        </div>
        <p className="text-amber-950 leading-relaxed font-medium">
          {isHi 
            ? 'उत्तराखंड का दुर्गम पर्वतीय भूगोल अत्यधिक सावधानी की मांग करता है। जल स्रोत का फोटो या अवलोकन दर्ज करते समय:'
            : 'The rugged geography of Uttarakhand requires extreme caution. When observing or photographing a spring:'}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
          <div className="p-4 bg-white rounded-xl border border-amber-200 space-y-1">
            <h4 className="font-bold text-slate-900">
              {isHi ? '1. ढलान स्थिरता व भूस्खलन मलबा' : '1. Slope Stability & Scree'}
            </h4>
            <p className="text-slate-600 text-xs leading-relaxed">
              {isHi 
                ? 'सक्रिय भूस्खलन क्षेत्रों, पत्थरों के गिरने वाले मार्गों या नई कटी सड़कों की ढलानों के नीचे कभी न खड़े हों।'
                : 'Never stand below active rockfall zones or freshly bulldozed hillside road-cuts. Unstable shale and loose boulders can slide without warning.'}
            </p>
          </div>

          <div className="p-4 bg-white rounded-xl border border-amber-200 space-y-1">
            <h4 className="font-bold text-slate-900">
              {isHi ? '2. बादल फटने व बाढ़ से बचाव' : '2. Cloudburst & Flash Flood Avoidance'}
            </h4>
            <p className="text-slate-600 text-xs leading-relaxed">
              {isHi 
                ? 'भारी बारिश, बादल फटने या बाढ़ की चेतावनी के दौरान बरसाती गधेरों या घाटियों में न जाएं।'
                : 'Never visit mountain ravines (*gadheras*) during heavy cloudburst conditions or intense monsoon precipitation. Mountain run-off rises in minutes.'}
            </p>
          </div>

          <div className="p-4 bg-white rounded-xl border border-amber-200 space-y-1">
            <h4 className="font-bold text-slate-900">
              {isHi ? '3. नौले की बावड़ी में सावधानी' : '3. Naula Cistern Caution'}
            </h4>
            <p className="text-slate-600 text-xs leading-relaxed">
              {isHi 
                ? 'प्राचीन नौलों के काई लगे व फिसलन भरे पत्थर के कुंड में पैर न रखें। बाहरी दहलीज से ही फोटो लें।'
                : 'Do not step onto slippery algae-covered submerged stone steps inside ancient Naulas. Photograph from the outer threshold.'}
            </p>
          </div>

          <div className="p-4 bg-white rounded-xl border border-amber-200 space-y-1">
            <h4 className="font-bold text-slate-900">
              {isHi ? '4. स्वतः जल शुद्धता का अनुमान न लगाएं' : '4. Do Not Infer Potability'}
            </h4>
            <p className="text-slate-600 text-xs leading-relaxed">
              {isHi 
                ? 'पानी का साफ दिखना रासायनिक या जीवाणु मुक्त होने का प्रमाण नहीं है। पेयजल सुरक्षा हेतु प्रयोगशाला परीक्षण आवश्यक है।'
                : 'Crystal clarity does not guarantee microbiological or mineral safety. Water safety requires certified district laboratory testing.'}
            </p>
          </div>
        </div>
      </section>

      {/* Dhara & Naula Cultural Heritage Field Guide */}
      <section className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center space-x-2 text-slate-900 font-bold text-base">
          <BookOpen className="h-5 w-5 text-spring-600" />
          <span>{isHi ? 'पारंपरिक पर्वतीय जल स्रोत वर्गीकरण मार्गदर्शिका' : 'Traditional Mountain Springs Field Classification Guide'}</span>
        </div>

        <div className="space-y-4 text-slate-700 leading-relaxed">
          <div className="p-4 bg-sky-50/50 rounded-2xl border border-sky-100 space-y-2">
            <h3 className="font-bold text-slate-900 text-sm flex items-center space-x-2">
              <span>{isHi ? 'धारा (Dhara) क्या है?' : 'What is a Dhara (धारा)?'}</span>
            </h3>
            <p>
              {isHi 
                ? 'धारा एक गुरुत्वीय पर्वतीय जल स्रोत है जहाँ भूजल चट्टानों की दरारों और स्तरों से स्वतः बाहर निकलता है। पारंपरिक रूप से पहाड़ी समाज ने इस प्रवाह को नक्काशीदार सिंह-मुख, गाय या हाथी के मुख वाले पत्थरों के मुहाने से गांव के उपयोग हेतु प्रवाहित किया।'
                : 'A Dhara is a gravity-fed hillside spring where groundwater emerges under natural hydraulic gradient through fractures, joints, or bedding planes in the bedrock. Traditionally, villagers directed this flow through stone or wood conduits carved with lion (*Singh-Mukh*), cow, or elephant faces into stone drainage chutes.'}
            </p>
          </div>

          <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100 space-y-2">
            <h3 className="font-bold text-slate-900 text-sm flex items-center space-x-2">
              <span>{isHi ? 'नौला (Naula) क्या है?' : 'What is a Naula (नौला)?'}</span>
            </h3>
            <p>
              {isHi 
                ? 'नौला उथले एक्विफर से प्राकृतिक रिसाव संचयन हेतु पत्थरों से निर्मित एक अद्वितीय प्राचीन जल मंदिर है। कत्यूरी और चंद राजवंशों (7वीं से 16वीं शताब्दी) के समय से निर्मित नौलों में वाष्पीकरण रोकने और पानी को शीतल रखने हेतु सीढ़ीदार वर्गाकार कुंड और छत्रनुमा मंदिर वास्तुकला होती है।'
                : 'A Naula is an architectural stone step-well built over a subterranean seepage aquifer. Dating back to the Katyuri and Chand dynasties (7th to 16th century), Naulas feature square masonry tanks beneath miniature temple pavilions designed to maintain cool temperatures and prevent evaporation. Inflow occurs purely through unconfined aquifer percolation from the base.'}
            </p>
          </div>
        </div>
      </section>

      {/* Privacy Policy & Coordinate Protection */}
      <section className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center space-x-2 text-slate-900 font-bold text-base">
          <Lock className="h-5 w-5 text-emerald-600" />
          <span>{isHi ? 'डेटा गोपनीयता व पारिस्थितिक संरक्षण नीति' : 'Data Privacy & Ecological Protection Policy'}</span>
        </div>

        <div className="space-y-3 text-slate-600 leading-relaxed">
          <p>
            {isHi 
              ? 'धारा-ड्रॉप डिजिटल व्यक्तिगत डेटा संरक्षण (DPDP) अधिनियम और संवेदनशील पर्यावरण संरक्षण मानकों का पूर्ण पालन करता है:'
              : 'Dhara-Drop adheres to the principles of the Digital Personal Data Protection (DPDP) Act and strict environmental conservation ethics:'}
          </p>
          <ul className="list-disc list-inside space-y-1.5 pl-2">
            <li>
              <strong>{isHi ? 'निर्देशांक सुरक्षा (Coordinate Fuzzing): ' : 'Coordinate Fuzzing: '}</strong>
              {isHi 
                ? 'अवैध व्यावसायिक जल दोहन रोकने और दूरस्थ पवित्र स्रोतों की रक्षा के लिए, सार्वजनिक मानचित्र पर निर्देशांक ~0.01° (~1.1 किमी) अस्पष्ट किए जाते हैं।'
                : 'To prevent illegal commercial water extraction and protect sacred, remote water sources, public dashboard coordinates are automatically rounded to ~0.01° (~1.1 km precision). Exact coordinates are restricted to authorized reviewers and field officers.'}
            </li>
            <li>
              <strong>{isHi ? 'ऐच्छिक संपर्क विवरण: ' : 'Voluntary Contact Details: '}</strong>
              {isHi 
                ? 'फोन नंबर या ईमेल पूरी तरह से स्वैच्छिक हैं और कभी भी सार्वजनिक पन्नों या डाउनलोड की जाने वाली फाइलों पर प्रदर्शित नहीं किए जाते।'
                : 'Phone numbers and email addresses are entirely optional. If provided, they are stored securely and never displayed on public pages or exports.'}
            </li>
            <li>
              <strong>{isHi ? 'CSV इंजेक्शन सुरक्षा: ' : 'CSV Injection Defense: '}</strong>
              {isHi 
                ? 'सभी स्प्रेडशीट निर्यात मैक्रो ऑपरेटरों (=, +, -, @) को निष्प्रभावी करते हैं ताकि स्प्रेडशीट उपयोगकर्ताओं को कोई सुरक्षा खतरा न हो।'
                : 'All spreadsheet exports sanitize formula triggers (=, +, -, @) to prevent spreadsheet exploit attacks.'}
            </li>
          </ul>
        </div>
      </section>

      {/* Emergency Hotlines */}
      <section className="p-6 bg-slate-900 text-white rounded-3xl space-y-3">
        <div className="flex items-center space-x-2 font-bold text-sm">
          <Phone className="h-4 w-4 text-emerald-400" />
          <span>{isHi ? 'उत्तराखंड आपातकालीन हेल्पलाइन संपर्क' : 'Emergency Assistance Contacts (Uttarakhand)'}</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-1">
          <div className="p-3 bg-white/10 rounded-xl">
            <span className="text-slate-400 block text-[10px]">{isHi ? 'राज्य आपदा नियंत्रण कक्ष' : 'State Disaster Control'}</span>
            <span className="font-bold text-white text-sm">1070 / 112</span>
          </div>
          <div className="p-3 bg-white/10 rounded-xl">
            <span className="text-slate-400 block text-[10px]">{isHi ? 'उत्तराखंड जल संस्थान' : 'Uttarakhand Jal Sansthan'}</span>
            <span className="font-bold text-white text-sm">1800-180-4100</span>
          </div>
          <div className="p-3 bg-white/10 rounded-xl">
            <span className="text-slate-400 block text-[10px]">{isHi ? 'हिमालयन स्प्रिंग नेटवर्क सहायता' : 'Himalayan Spring Network'}</span>
            <span className="font-bold text-white text-sm">support@dharadrop.uk.gov.in</span>
          </div>
        </div>
      </section>

    </div>
  );
};
