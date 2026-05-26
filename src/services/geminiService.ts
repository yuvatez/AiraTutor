import { GoogleGenerativeAI } from '@google/generative-ai';

export interface GrammarCorrection {
  original: string;
  corrected: string;
  explanation: string;
}

export interface VocabularySuggestion {
  original: string;
  improved: string;
  explanation: string;
}

export interface PronunciationFeedback {
  word: string;
  tip: string;
}

export interface FeedbackData {
  overallScore: number;
  relevanceScore: number;
  fluencyScore: number;
  grammarScore: number;
  pronunciationScore: number;
  vocabularyScore: number;
  confidenceScore: number;
  wpm: number;
  fillerWordsCount: {
    umm: number;
    like: number;
    so: number;
    youKnow: number;
    basically: number;
  };
  grammarCorrections: GrammarCorrection[];
  vocabularySuggestions: VocabularySuggestion[];
  pronunciationFeedback: PronunciationFeedback[];
  improvedVersion: string;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
}

// Counts filler words in transcript
export function analyzeFillerWords(text: string) {
  const normalized = text.toLowerCase();
  const countWord = (regex: RegExp) => (normalized.match(regex) || []).length;
  
  return {
    umm: countWord(/\b(um|umm|uh|uhh)\b/g),
    like: countWord(/\blike\b/g),
    so: countWord(/\bso\b/g),
    youKnow: countWord(/\byou know\b/g),
    basically: countWord(/\bbasically\b/g)
  };
}

// Generate high-quality mockup data when offline/no key
export function generateMockFeedback(text: string, topic: string, durationSeconds: number): FeedbackData {
  const fillers = analyzeFillerWords(text);
  const wordCount = text.split(/\s+/).filter(Boolean).length;
  const mins = durationSeconds / 60 || 1;
  const wpm = Math.round(wordCount / mins) || 110;
  
  // Custom heuristics based on filler counts and lengths
  const fillerTotal = Object.values(fillers).reduce((a, b) => a + b, 0);
  const fluencyScore = Math.max(50, Math.min(95, 90 - fillerTotal * 2.5 + (wpm > 100 && wpm < 150 ? 5 : 0)));
  const confidenceScore = Math.max(55, Math.min(96, 92 - fillers.umm * 4 - fillers.like * 2));
  const vocabularyScore = Math.max(60, Math.min(94, 70 + (wordCount > 150 ? 15 : wordCount > 80 ? 8 : 0)));
  const relevanceScore = text.length > 30 ? 85 : 40;
  const grammarScore = Math.max(65, Math.min(95, 82 - fillers.basically * 2));
  const pronunciationScore = 80; // Placeholder native limit
  const overallScore = Math.round((relevanceScore + fluencyScore + grammarScore + pronunciationScore + vocabularyScore) / 5);

  const defaultImproved = text.length > 10 
    ? `Certainly, to discuss the topic of "${topic}" more effectively, you could structure your thoughts with a clear introduction, support them with specific illustrations, and conclude with a summarizing thought. For instance: "${text.replace(/\b(um|umm|uh|uhh|like|so|basically|you know)\b/gi, '').replace(/\s+/g, ' ').trim()} - this is an area of profound interest because of its long-term benefits..."`
    : `In discussing the topic "${topic}", a structured response would begin by defining the core concept, followed by personal experiences or objective data. For example, one could say: 'When considering this subject, the most prominent aspect is...'`;

  return {
    overallScore,
    relevanceScore,
    fluencyScore,
    grammarScore,
    pronunciationScore,
    vocabularyScore,
    confidenceScore,
    wpm,
    fillerWordsCount: fillers,
    grammarCorrections: text.length > 20 ? [
      {
        original: text.slice(0, Math.min(text.length, 40)) + "...",
        corrected: text.slice(0, Math.min(text.length, 40)).replace(/\b(um|umm|uh|uhh|basically)\b/gi, '') + "...",
        explanation: "Removed speech pauses, fillers, and minor hesitations to maintain structured flow."
      }
    ] : [],
    vocabularySuggestions: [
      {
        original: "very good",
        improved: "exceptional",
        explanation: "Enhances vocabulary richness by using descriptive, academic adjectives."
      },
      {
        original: "make it better",
        improved: "optimize / refine",
        explanation: "Increases structural precision when describing improvement actions."
      }
    ],
    pronunciationFeedback: [
      {
        word: "specifically",
        tip: "Practice the hard 'sp' sound and articulate each syllable: spe-ci-fi-ca-lly."
      },
      {
        word: "literature",
        tip: "Watch the trailing 'ture' sound; it sounds like 'cher' (lit-ra-cher)."
      }
    ],
    improvedVersion: defaultImproved,
    strengths: [
      "Steady pace of speech with clear phrasing.",
      "Good comprehension and direct relevance to the practicing prompt."
    ],
    weaknesses: [
      "Frequent usage of pause words (e.g., 'like', 'so') to gather thoughts.",
      "Slight structural repetition when initiating points."
    ],
    suggestions: [
      "Try to pause silently instead of vocalizing filler words like 'umm' or 'uh'.",
      "Incorporate signposting phrases such as 'First and foremost', 'In contrast', and 'Ultimately' to link ideas."
    ]
  };
}

export async function evaluateSpeech(text: string, topic: string, durationSeconds: number): Promise<FeedbackData> {
  const apiKey = localStorage.getItem('gemini_api_key');
  
  if (!apiKey) {
    // Return simulated premium feedback if no key is entered
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(generateMockFeedback(text, topic, durationSeconds));
      }, 1500); // Simulate network latency beautifully
    });
  }

  try {
    const ai = new GoogleGenerativeAI(apiKey);
    // Use gemini-1.5-flash which is perfect for structured text analysis and extremely fast
    const model = ai.getGenerativeModel({ model: 'gemini-1.5-flash' });
    
    const wordCount = text.split(/\s+/).filter(Boolean).length;
    const fillers = analyzeFillerWords(text);
    const mins = durationSeconds / 60 || 1;
    const rawWpm = Math.round(wordCount / mins) || 110;

    const prompt = `
You are an expert AI English Language Tutor and IELTS speaking examiner.
Evaluate the user's speech transcript for the topic "${topic}".
User's raw speech transcript:
"${text}"

Evaluate and output details STRICTLY in JSON format matching the following type definition:
interface FeedbackData {
  overallScore: number; // 0-100
  relevanceScore: number; // 0-100, how closely they stuck to "${topic}"
  fluencyScore: number; // 0-100, based on flow and speed
  grammarScore: number; // 0-100, based on grammar accuracy
  pronunciationScore: number; // 0-100, estimate based on transcript readability and sound matches
  vocabularyScore: number; // 0-100, based on vocabulary richness
  confidenceScore: number; // 0-100
  wpm: number; // calculate speaking speed (suggested count: ${rawWpm})
  fillerWordsCount: {
    umm: number; // count instances of umm/uh/uhh (suggested count: ${fillers.umm})
    like: number; // count instances of redundant 'like' (suggested count: ${fillers.like})
    so: number; // count instances of redundant 'so' (suggested count: ${fillers.so})
    youKnow: number; // count instances of 'you know' (suggested count: ${fillers.youKnow})
    basically: number; // count instances of 'basically' (suggested count: ${fillers.basically})
  };
  grammarCorrections: Array<{
    original: string; // the sentence with grammatical errors or structural issues
    corrected: string; // the corrected and grammatically perfect sentence
    explanation: string; // brief explanation of what was fixed
  }>;
  vocabularySuggestions: Array<{
    original: string; // weak or repetitive word/phrase the user used
    improved: string; // advanced synonym or idiomatic expression to replace it
    explanation: string; // why it's better
  }>;
  pronunciationFeedback: Array<{
    word: string; // word that is typically mispronounced or needs articulation focus
    tip: string; // phonetic advice or practice tip
  }>;
  improvedVersion: string; // A beautifully rephrased, professional, and natural-sounding IELTS band 9 version of the user's entire response. Maintain their key points but elevate the vocabulary and flow.
  strengths: string[]; // List of 2-3 specific speaking strengths shown
  weaknesses: string[]; // List of 2-3 specific areas needing work
  suggestions: string[]; // List of 3 actionable, personalized recommendations for improvement
}

Your output must be ONLY the JSON string. Do not wrap it in markdown code blocks. Ensure it is valid, parseable JSON.
`;

    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: "application/json"
      }
    });

    const responseText = result.response.text();
    const parsedData = JSON.parse(responseText.trim());
    return parsedData as FeedbackData;
    
  } catch (error) {
    console.error("Gemini evaluation error, falling back to mock feedback:", error);
    return generateMockFeedback(text, topic, durationSeconds);
  }
}
