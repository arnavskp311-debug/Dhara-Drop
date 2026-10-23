import fs from 'fs';
import { config } from '../config.js';

export interface AiAnalysisResult {
  status: 'analyzed' | 'unconfigured' | 'demo_advisory' | 'error';
  modelName: string;
  modelVersion: string;
  analysisTimestamp: string;
  confidenceScore?: number;
  detectedFeatures: string[];
  possibleConcerns: string[];
  uncertaintyNotes: string;
  requiresHumanReview: true;
  criticalDisclaimers: string[];
  reviewerCorrectionAllowed: true;
}

export async function analyzeSpringImage(
  imagePath: string,
  observationsContext: {
    reportedFlow: string;
    visibleErosion: boolean;
    constructionNearby: boolean;
    discolorationDebris: boolean;
    isDemo?: boolean;
  }
): Promise<AiAnalysisResult> {
  const timestamp = new Date().toISOString();

  // Mandatory environmental & geotechnical safety disclaimers
  const disclaimers = [
    'ADVISORY ONLY: Photograph analysis cannot determine microbiological, chemical, or heavy metal water potability.',
    'Certified laboratory water testing is mandatory before declaring water safe for human consumption.',
    'Visual surface appearance cannot measure subterranean aquifer recharge, water table depth, or numerical discharge rate.',
    'Ground crack or slope observations cannot predict landslide probability; geotechnical field survey by qualified engineers is required.'
  ];

  // If Gemini API Key is provided, we can run actual multimodal inference
  if (config.geminiApiKey) {
    try {
      const { GoogleGenAI } = await import('@google/genai' as any).catch(() => ({ GoogleGenAI: null }));
      if (GoogleGenAI) {
        const ai = new GoogleGenAI({ apiKey: config.geminiApiKey });
        const imageBytes = fs.readFileSync(imagePath);
        const base64Image = imageBytes.toString('base64');

        const prompt = `
You are an expert hydrological advisor assisting field teams in the Uttarakhand Himalayas.
Analyze this photo of a mountain spring (Dhara or Naula).
Adhere strictly to these principles:
1. Provide cautious, objective descriptions of visible surface features only (e.g., exposed soil, visible water presence, masonry cracks, debris).
2. Detail possible concerns with clear uncertainty statements.
3. NEVER claim water is drinkable or contaminated.
4. NEVER claim to measure exact flow rate, groundwater volume, or landslide probability.
Respond in valid JSON format with keys:
- detectedFeatures (list of strings)
- possibleConcerns (list of strings)
- uncertaintyNotes (string)
- confidenceScore (number between 0.0 and 1.0)
`;

        const response = await ai.models.generateContent({
          model: config.aiModelName || 'gemini-1.5-flash',
          contents: [
            prompt,
            {
              inlineData: {
                mimeType: 'image/jpeg',
                data: base64Image
              }
            }
          ]
        });

        const text = response.text || '';
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          return {
            status: 'analyzed',
            modelName: config.aiModelName || 'gemini-1.5-flash',
            modelVersion: '2026.1',
            analysisTimestamp: timestamp,
            confidenceScore: typeof parsed.confidenceScore === 'number' ? parsed.confidenceScore : 0.85,
            detectedFeatures: Array.isArray(parsed.detectedFeatures) ? parsed.detectedFeatures : ['Visual inspection completed'],
            possibleConcerns: Array.isArray(parsed.possibleConcerns) ? parsed.possibleConcerns : [],
            uncertaintyNotes: parsed.uncertaintyNotes || 'Observations based on single 2D photograph angle.',
            requiresHumanReview: true,
            criticalDisclaimers: disclaimers,
            reviewerCorrectionAllowed: true
          };
        }
      }
    } catch (err: any) {
      console.warn('AI Vision API call failed, falling back gracefully:', err?.message || err);
    }
  }

  // If in demo mode or configured as demo advisory
  if (observationsContext.isDemo) {
    const isDry = observationsContext.reportedFlow === 'Completely Dried';
    const isTrickle = observationsContext.reportedFlow === 'Trickling';

    return {
      status: 'demo_advisory',
      modelName: 'Dhara-Advisory-Heuristics',
      modelVersion: 'v2.1-advisory',
      analysisTimestamp: timestamp,
      confidenceScore: isDry ? 0.94 : isTrickle ? 0.86 : 0.91,
      detectedFeatures: [
        isDry ? 'Dry stone channel with no visible surface water' : isTrickle ? 'Reduced surface trickle in channel' : 'Active surface water discharge observed',
        observationsContext.visibleErosion ? 'Visible loose sediment and soil displacement around outlet' : 'Vegetated soil surface adjacent to spring structure',
        observationsContext.constructionNearby ? 'Man-made ground disturbance or stone debris uphill' : 'Traditional masonry structure',
        observationsContext.discolorationDebris ? 'Visible organic detritus or dry leaves near inlet' : 'Clean surrounding area'
      ],
      possibleConcerns: [
        ...(isDry ? ['Severe surface depletion; potential recharge path disconnection'] : []),
        ...(observationsContext.visibleErosion ? ['Upslope erosion may deposit silt into spring cistern'] : []),
        ...(observationsContext.constructionNearby ? ['Excavation uphill may alter fractured rock percolation pathway'] : [])
      ],
      uncertaintyNotes: 'Observations generated from visual heuristics. Field verification by Panchayat or hydrogeology expert is mandatory.',
      requiresHumanReview: true,
      criticalDisclaimers: disclaimers,
      reviewerCorrectionAllowed: true
    };
  }

  // When AI is not configured and not a demo simulation
  return {
    status: 'unconfigured',
    modelName: 'None',
    modelVersion: 'N/A',
    analysisTimestamp: timestamp,
    detectedFeatures: ['AI analysis service is not configured (GEMINI_API_KEY unset). Human review active.'],
    possibleConcerns: ['Awaiting manual verification by assigned field reviewer.'],
    uncertaintyNotes: 'No automated image analysis performed. Preserving pure crowd report observations.',
    requiresHumanReview: true,
    criticalDisclaimers: disclaimers,
    reviewerCorrectionAllowed: true
  };
}
