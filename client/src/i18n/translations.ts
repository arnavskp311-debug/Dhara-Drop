export type Language = 'en' | 'hi';

export const translations = {
  en: {
    // Navigation & Common
    appTitle: 'Dhara-Drop',
    appSubtitle: 'Mountain Springs Health Mapping & Revival',
    regionTag: 'Uttarakhand, India',
    sdgTag: 'UN SDG 6: Clean Water',
    navHome: 'Home',
    navReport: 'Report Spring',
    navMap: 'Interactive Map',
    navDashboard: 'Dashboard',
    navReviewQueue: 'Review Queue',
    navInspections: 'Field Visits',
    navRestorations: 'Restoration',
    navIntegrations: 'Integrations',
    navAudit: 'Audit Trail',
    navPrivacyHelp: 'Safety & Help',
    login: 'Login',
    logout: 'Logout',
    demoMode: 'Demo Mode Active',
    demoBannerNotice: 'DEMO DATA — NOT A REAL FIELD OBSERVATION. Illustrative samples for demonstration and testing.',
    
    // Safety Alert
    safetyAlertTitle: 'Mountain Safety Checklist & Hazard Advisory',
    safetyAlertBody: 'Never approach unstable slopes, active landslide rubble, slippery steep gullies, or rapid flash floods. Always stand on solid, secure footing when photographing or observing a mountain spring. Your personal safety takes absolute priority.',
    safetyAcknowledge: 'I confirm that I am in a safe position away from hazardous slopes and rushing water.',
    
    // Hero & Landing
    heroTitle: 'Reviving the Lifeline of Uttarakhand’s Mountains',
    heroDesc: 'Traditional mountain springs—Dharas and Naulas—provide over 80% of drinking water in Himalayan villages. Help your community map spring health, detect dry springs early, and mobilize scientific revival action.',
    btnReportSpring: 'Report a Spring Now',
    btnExploreMap: 'Explore Health Map',
    btnViewDashboard: 'View Analytics',
    
    // Heritage Cards
    dharaTitle: 'Dhara (धारा)',
    dharaDesc: 'Flowing natural gravity springs emerging from bedrock fissures, traditionally channeled through carved stone animal or lion spouts into village conduits.',
    naulaTitle: 'Naula (नौला)',
    naulaDesc: 'Sacred architectural subterranean stone aquifers with step-well masonry and temple roofs, engineered centuries ago for low-discharge percolation storage.',
    
    // Reporting Steps
    step1: 'Safety',
    step2: 'Spring ID',
    step3: 'Photo',
    step4: 'Water Flow',
    step5: 'Location',
    step6: 'Observations',
    step7: 'Submit',
    
    // Spring Selection
    selectExisting: 'Select Existing Spring',
    proposeNew: 'Propose New / Unregistered Spring',
    springName: 'Spring Name',
    village: 'Village (गाँव)',
    district: 'District (जनपद)',
    sourceType: 'Source Type',
    sourceTypeDhara: 'Dhara (धारा - Gravity Spout)',
    sourceTypeNaula: 'Naula (नौला - Stone Cistern)',
    sourceTypeOther: 'Other Spring',
    sourceTypeUnknown: 'Unknown',
    
    // Photo Step
    photoPrompt: 'Capture Ground Photograph',
    photoHelp: 'Photograph the water outlet and immediate ground perimeter from a secure, stable vantage point. Do not take risks on steep slopes.',
    retakePhoto: 'Retake Photo',
    removePhoto: 'Remove',
    chooseFromGallery: 'Upload from Gallery or Camera',
    
    // Water Flow Step
    flowStatusLabel: 'Current Water-Flow Condition (Required)',
    flowNormal: 'Normal (Continuous, adequate flow)',
    flowTrickling: 'Trickling (Drastically diminished flow)',
    flowDry: 'Completely Dried (No water flow)',
    flowUndetermined: 'Unable to determine',
    flowCategoricalNotice: 'Note: Categorical crowd observations are recorded as qualitative states and are not converted into numerical discharge measurements.',
    
    // GPS Step
    gpsTitle: 'Capture GPS Coordinates',
    gpsBtn: 'Detect My Location (GPS)',
    gpsLocating: 'Accessing satellite coordinates...',
    gpsAccuracy: 'Accuracy',
    gpsSource: 'Source',
    gpsRetry: 'Retry GPS',
    gpsManualFallback: 'Pin Location Manually on Map',
    gpsNotice: 'Accurate GPS assists field inspection units in locating springs. Manual pin placement is transparently recorded.',
    
    // Observations
    obsTitle: 'Optional Crowd Observations',
    obsSubtitle: 'Visual cues help reviewers assess catchment status (non-scientific crowd reports)',
    obsErosion: 'Visible soil erosion, silt run-off, or bank scouring',
    obsConstruction: 'Nearby road widening, building construction, or uphill excavation',
    obsDiscoloration: 'Discolored water, muddy silt, plastic litter, or animal debris',
    obsRainfall: 'Heavy rain or cloudburst in this catchment within the last 48 hours',
    obsNotes: 'Additional notes or community observations',
    obsNotesPlaceholder: 'e.g. Spout flow has reduced steadily over the last 3 months...',
    reporterContact: 'Phone or Email (Optional, kept strictly confidential)',
    
    // Review & Consent
    reviewTitle: 'Review Report Before Submission',
    consentNotice: 'I consent to submitting this observation for public water conservation and research in Uttarakhand. I understand exact coordinates may be protected for sensitive ecological sites.',
    btnSubmit: 'Submit Spring Report',
    submitting: 'Securely uploading & recording report...',
    
    // Statuses & Markers
    statusAwaiting: 'Awaiting Verification',
    statusVerified: 'Verified',
    statusFlagged: 'Flagged for Check',
    statusRejected: 'Rejected',
    colorGreen: 'Green: Verified Normal Flow',
    colorYellow: 'Yellow: Trickling / Stale / Needs Review',
    colorRed: 'Red: Completely Dried / Urgent Intervention',
    colorGrey: 'Grey: Stale (>60 days) / Insufficient Evidence',
    
    // Dashboard & Stats
    totalSprings: 'Total Registered Springs',
    totalReports: 'Total Health Reports',
    verifiedNormalFlow: 'Verified Normal Flow',
    verifiedTricklingFlow: 'Trickling / Vulnerable',
    verifiedDriedSprings: 'Dried Springs (Urgent)',
    staleReports: 'Stale (>60 Days Old)',
    pendingVisits: 'Scheduled Inspections',
    completedVisits: 'Completed Field Visits',
    activeRestoration: 'Active Restorations',

    // Map View Translations
    mapSearchPlaceholder: 'Search spring name, village, or ID (e.g. Syahi Devi, Kalika)...',
    mapAllDistricts: 'All Districts',
    mapAllSourceTypes: 'All Source Types',
    mapAllFlowConditions: 'All Flow Conditions',
    mapAllFreshness: 'All Freshness',
    mapShowingSprings: 'Showing',
    mapMountainSprings: 'mountain springs',
    mapSpringDirectory: 'Spring Directory',
    mapSpringInspector: 'Spring Inspector',
    mapShowList: 'Show List',
    mapNormal: 'Normal',
    mapTrickle: 'Trickle',
    mapDried: 'Dried',
    mapStale: 'Stale',
    mapOpenFullMap: 'Open Full Interactive Map',
    mapLegendTitle: 'Spring Health Status',
    mapFreshOption: 'Fresh (<30 days)',
    mapAgingOption: 'Aging (30-60 days)',
    mapStaleOption: 'Stale (>60 days - Grey)',
    mapViewDetails: 'View Details & History →',
    navTrackReport: 'Track Report',
    signIn: 'Sign In',
    signOut: 'Sign Out',
    langToggleLabel: 'Language'
  },
  hi: {
    // Navigation & Common
    appTitle: 'धारा-ड्रॉप (Dhara-Drop)',
    appSubtitle: 'पारंपरिक पर्वतीय जल स्रोतों का स्वास्थ्य मानचित्रण व पुनर्जीवन',
    regionTag: 'उत्तराखंड, भारत',
    sdgTag: 'संयुक्त राष्ट्र SDG 6: स्वच्छ जल',
    navHome: 'होम',
    navReport: 'स्रोत रिपोर्ट करें',
    navMap: 'मानचित्र',
    navDashboard: 'डैशबोर्ड',
    navReviewQueue: 'समीक्षा कतार',
    navInspections: 'क्षेत्र निरीक्षण',
    navRestorations: 'पुनर्जीवन कार्य',
    navIntegrations: 'एकीकरण',
    navAudit: 'ऑडिट लॉग',
    navPrivacyHelp: 'सुरक्षा व सहायता',
    login: 'लॉग इन',
    logout: 'लॉग आउट',
    demoMode: 'डेमो मोड सक्रिय',
    demoBannerNotice: 'डेमो डेटा — यह वास्तविक क्षेत्रीय प्रेक्षण नहीं है। केवल परीक्षण और प्रदर्शन हेतु।',
    
    // Safety Alert
    safetyAlertTitle: 'पर्वतीय सुरक्षा चेकलिस्ट व भूस्खलन चेतावनी',
    safetyAlertBody: 'अस्थिर ढलानों, भूस्खलन के मलबे, फिसलन भरी खड्डों या तेज बहाव वाले पानी के करीब कभी न जाएं। पानी के स्रोत का फोटो लेते समय हमेशा सुरक्षित और समतल स्थान पर खड़े रहें। आपकी व्यक्तिगत सुरक्षा सर्वोच्च प्राथमिकता है।',
    safetyAcknowledge: 'मैं पुष्टि करता/करती हूँ कि मैं खतरनाक ढलानों और तेज पानी से दूर सुरक्षित स्थान पर हूँ।',
    
    // Hero & Landing
    heroTitle: 'उत्तराखंड के पर्वतीय जलस्रोतों की जीवनधारा बचाएं',
    heroDesc: 'पारंपरिक धाराएं और नौले हिमालयी गांवों में 80% से अधिक पेयजल प्रदान करते हैं। अपने समुदाय के स्रोतों का स्वास्थ्य मैप करने, सूखते स्रोतों की पहचान करने और वैज्ञानिक पुनर्जीवन में सहयोग दें।',
    btnReportSpring: 'स्रोत की स्थिति दर्ज करें',
    btnExploreMap: 'स्वास्थ्य मानचित्र देखें',
    btnViewDashboard: 'विश्लेषण देखें',
    
    // Heritage Cards
    dharaTitle: 'धारा (Dhara)',
    dharaDesc: 'पहाड़ी चट्टानों से स्वतः निकलने वाले प्राकृतिक जल स्रोत, जिन्हें नक्काशीदार पत्थर के सिंहमुख या गनाल के माध्यम से जलधारा का रूप दिया जाता है।',
    naulaTitle: 'नौला (Naula)',
    naulaDesc: 'भूमिगत रिसाव से जल संचयन हेतु पत्थरों से निर्मित प्राचीन मंदिरनुमा जल मंदिर, जो सदियों से स्वच्छ पेयजल का प्राकृतिक भंडार रहे हैं।',
    
    // Reporting Steps
    step1: 'सुरक्षा',
    step2: 'स्रोत पहचान',
    step3: 'फोटो',
    step4: 'जल प्रवाह',
    step5: 'स्थान (GPS)',
    step6: 'अवलोकन',
    step7: 'जमा करें',
    
    // Spring Selection
    selectExisting: 'सूचीबद्ध स्रोत चुनें',
    proposeNew: 'नया / गैर-पंजीकृत स्रोत जोड़ें',
    springName: 'स्रोत का नाम',
    village: 'गाँव का नाम',
    district: 'जनपद (जिला)',
    sourceType: 'स्रोत का प्रकार',
    sourceTypeDhara: 'धारा (Dhara - गुरुत्वीय प्रवाह)',
    sourceTypeNaula: 'नौला (Naula - पारंपरिक जल मंदिर)',
    sourceTypeOther: 'अन्य जल स्रोत',
    sourceTypeUnknown: 'अज्ञात',
    
    // Photo Step
    photoPrompt: 'स्रोत का धरातलीय फोटो लें',
    photoHelp: 'सुरक्षित स्थान पर खड़े होकर स्रोत के मुहाने और आसपास की जमीन का स्पष्ट फोटो लें। ढलान पर जोखिम न लें।',
    retakePhoto: 'पुनः फोटो लें',
    removePhoto: 'हटाएं',
    chooseFromGallery: 'कैमरे या गैलरी से फोटो चुनें',
    
    // Water Flow Step
    flowStatusLabel: 'वर्तमान जल-प्रवाह की स्थिति (अनिवार्य)',
    flowNormal: 'सामान्य (निरंतर व पर्याप्त प्रवाह)',
    flowTrickling: 'बूंद-बूंद / बहुत कम (घटता हुआ प्रवाह)',
    flowDry: 'पूरी तरह सूखा (जल प्रवाह बंद)',
    flowUndetermined: 'निर्धारित करने में असमर्थ',
    flowCategoricalNotice: 'सूचना: यह सामुदायिक अवलोकन केवल श्रेणीबद्ध स्थिति दर्ज करता है, इसे स्वचालित रूप से संख्यात्मक प्रवाह दर में नहीं बदला जाता।',
    
    // GPS Step
    gpsTitle: 'जीपीएस (GPS) निर्देशांक प्राप्त करें',
    gpsBtn: 'मेरा स्थान प्राप्त करें (GPS)',
    gpsLocating: 'सैटेलाइट से स्थान खोजा जा रहा है...',
    gpsAccuracy: 'सटीकता',
    gpsSource: 'माध्यम',
    gpsRetry: 'पुनः प्रयास करें',
    gpsManualFallback: 'मानचित्र पर स्वयं पिन लगाएं',
    gpsNotice: 'सटीक निर्देशांक अधिकारियों को स्रोत तक पहुंचने में मदद करते हैं।',
    
    // Observations
    obsTitle: 'अतिरिक्त जमीनी अवलोकन (ऐच्छिक)',
    obsSubtitle: 'कैचमेंट क्षेत्र का आकलन करने हेतु सामुदायिक प्रेक्षण (गैर-वैज्ञानिक)',
    obsErosion: 'मिट्टी का कटाव या गाद का जमाव',
    obsConstruction: 'समीप में सड़क निर्माण, भवन या पहाड़ी खुदाई',
    obsDiscoloration: 'पानी का मटमैला होना, कचरा या पत्तियों का जमाव',
    obsRainfall: 'पिछले 48 घंटों में भारी बारिश या बादल फटने की घटना',
    obsNotes: 'अतिरिक्त विवरण या स्थानीय अनुभव',
    obsNotesPlaceholder: 'उदा. पिछले 2-3 महीनों में पानी का बहाव लगातार कम हुआ है...',
    reporterContact: 'फोन नंबर या ईमेल (ऐच्छिक, पूर्णतः गोपनीय)',
    
    // Review & Consent
    reviewTitle: 'रिपोर्ट की समीक्षा करें',
    consentNotice: 'मैं उत्तराखंड के जल संरक्षण और अनुसंधान के लिए यह डेटा प्रस्तुत करने की सहमति देता/देती हूँ।',
    btnSubmit: 'रिपोर्ट जमा करें',
    submitting: 'सुरक्षित रूप से डेटा सहेजा जा रहा है...',
    
    // Statuses & Markers
    statusAwaiting: 'सत्यापन प्रतीक्षित',
    statusVerified: 'सत्यापित',
    statusFlagged: 'जांच हेतु चिह्नित',
    statusRejected: 'अस्वीकृत',
    colorGreen: 'हरा: सत्यापित सामान्य प्रवाह',
    colorYellow: 'पीला: कम प्रवाह / समीक्षा आवश्यक',
    colorRed: 'लाल: सूखा स्रोत / तत्काल हस्तक्षेप',
    colorGrey: 'धूसर: पुराना डेटा (>60 दिन) / अपर्याप्त जानकारी',
    
    // Dashboard & Stats
    totalSprings: 'कुल पंजीकृत स्रोत',
    totalReports: 'कुल स्वास्थ्य रिपोर्टें',
    verifiedNormalFlow: 'सत्यापित सामान्य प्रवाह',
    verifiedTricklingFlow: 'कम प्रवाह (संवेदनशील)',
    verifiedDriedSprings: 'सूखे स्रोत (आपातकालीन)',
    staleReports: 'पुराने प्रेक्षण (>60 दिन)',
    pendingVisits: 'नियत निरीक्षण',
    completedVisits: 'पूर्ण निरीक्षण',
    activeRestoration: 'सक्रिय पुनर्जीवन कार्य',

    // Map View Translations
    mapSearchPlaceholder: 'स्रोत, गाँव या आईडी खोजें (उदा. स्याही देवी, कालिका)...',
    mapAllDistricts: 'सभी जनपद',
    mapAllSourceTypes: 'सभी स्रोत प्रकार',
    mapAllFlowConditions: 'सभी प्रवाह स्थितियां',
    mapAllFreshness: 'सभी स्थिति अवधि',
    mapShowingSprings: 'प्रदर्शित',
    mapMountainSprings: 'पर्वतीय जल स्रोत',
    mapSpringDirectory: 'जल स्रोत सूची',
    mapSpringInspector: 'स्रोत विवरण',
    mapShowList: 'सूची देखें',
    mapNormal: 'सामान्य',
    mapTrickle: 'कम बहाव',
    mapDried: 'सूखा हुआ',
    mapStale: 'पुराना डेटा',
    mapOpenFullMap: 'पूरा मानचित्र खोलें',
    mapLegendTitle: 'जल स्रोत स्वास्थ्य स्थिति',
    mapFreshOption: 'ताज़ा (<30 दिन)',
    mapAgingOption: 'मध्यम (30-60 दिन)',
    mapStaleOption: 'पुराना (>60 दिन - धूसर)',
    mapViewDetails: 'पूर्ण विवरण व इतिहास देखें →',
    navTrackReport: 'रिपोर्ट ट्रैक करें',
    signIn: 'साइन इन करें',
    signOut: 'साइन आउट',
    langToggleLabel: 'भाषा'
  }
};
