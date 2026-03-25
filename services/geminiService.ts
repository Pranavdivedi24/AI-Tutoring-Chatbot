
import { GoogleGenAI, Type } from "@google/genai";
import { ChatMessage, ProficiencyLevel, SupportedLanguage, Emotion } from "../types";

export type TutorIssue =
  | 'local_mode'
  | 'generation_failed'
  | 'invalid_model_json'
  | 'repeat_or_empty';

export interface TutorResponse {
  text: string;
  sentiment: Emotion;
  feedback: {
    grammarCorrection?: string;
    vocabularyTip?: string;
    pronunciationFeedback?: string;
    score: number;
  };
  meta?: {
    isFallback: boolean;
    issue?: TutorIssue;
  };
}

const getApiKey = (): string => {
  const viteEnv = (import.meta as any)?.env || {};
  return (
    viteEnv.VITE_GEMINI_API_KEY ||
    viteEnv.GEMINI_API_KEY ||
    process.env.GEMINI_API_KEY ||
    process.env.API_KEY ||
    ''
  );
};

const isLikelyGeminiApiKey = (key: string) => /^AIza[A-Za-z0-9_-]{30,}$/.test(key.trim());

const getAiClient = () => {
  const apiKey = getApiKey();
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
};

const normalizeText = (value: string) => value.trim().toLowerCase();

const toSentenceCase = (text: string) => {
  const cleaned = text.trim().replace(/\s+/g, ' ');
  if (!cleaned) return cleaned;
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
};

const containsMathHint = (input: string) => {
  return /(math|addition|subtraction|multiply|division|fraction|equation|\d+\s*[+\-*/]\s*\d+)/i.test(input);
};

const buildLocalTutorResponse = (
  message: string,
  language: SupportedLanguage,
  lessonTopic?: string,
): TutorResponse => {
  const trimmed = message.trim();
  const isMathSession = containsMathHint(`${lessonTopic || ''} ${message}`);

  let text = '';
  if (!trimmed) {
    text = 'Share one sentence, and I will help you improve it step by step.';
  } else if (isMathSession) {
    text = `Great start. Let's practice ${lessonTopic || 'Math'} with one quick question: what is 27 + 15?`; 
  } else if (language === SupportedLanguage.ENGLISH) {
    text = `Nice effort. Try this improved sentence: "${toSentenceCase(trimmed)}." Now add one more detail about place or time.`;
  } else {
    text = `Good effort. Let's continue with this idea: "${trimmed}". Add one extra detail in ${language}.`;
  }

  const hasLowercaseI = /(^|\s)i(\s|$|[.,!?'])/.test(trimmed);
  const grammarCorrection = hasLowercaseI
    ? trimmed.replace(/(^|\s)i(\s|$|[.,!?'])/g, '$1I$2')
    : '';

  const sentiment: Emotion = /(can't|cannot|hard|difficult|confused|stuck|frustrated)/i.test(trimmed)
    ? 'confused'
    : 'neutral';

  return {
    text,
    sentiment,
    feedback: {
      grammarCorrection,
      vocabularyTip: isMathSession ? 'Use words: sum, difference, total.' : 'Try one stronger adjective: good -> excellent',
      pronunciationFeedback: language === SupportedLanguage.ENGLISH ? 'Say each word slowly and clearly once.' : '',
      score: trimmed.length > 20 ? 7 : 6,
    },
    meta: {
      isFallback: true,
      issue: 'local_mode',
    },
  };
};

const parseJsonResponse = (rawText: string): any | null => {
  if (!rawText?.trim()) return null;

  try {
    return JSON.parse(rawText);
  } catch {
    const cleaned = rawText
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```$/i, '')
      .trim();

    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace >= 0 && lastBrace > firstBrace) {
      const jsonSlice = cleaned.slice(firstBrace, lastBrace + 1);
      try {
        return JSON.parse(jsonSlice);
      } catch {
        return null;
      }
    }

    return null;
  }
};

const buildFallbackTutorResponse = (message: string, issue?: TutorIssue): TutorResponse => {
  const safeMessage = message.trim().replace(/\s+/g, ' ').slice(0, 80);
  const genericText = `Let's continue with this sentence: "${safeMessage}". Can you rewrite it using one extra detail?`;
  const issueTextMap: Record<TutorIssue, string> = {
    local_mode: genericText,
    generation_failed: genericText,
    invalid_model_json: genericText,
    repeat_or_empty: genericText,
  };

  return {
    text: issue ? issueTextMap[issue] : genericText,
    sentiment: 'neutral' as Emotion,
    feedback: {
      grammarCorrection: '',
      vocabularyTip: 'Try adding one stronger word: good -> excellent',
      pronunciationFeedback: '',
      score: 5,
    },
    meta: {
      isFallback: true,
      issue,
    },
  };
};

export const getTutorResponse = async (
  message: string, 
  history: ChatMessage[], 
  level: ProficiencyLevel,
  language: SupportedLanguage,
  lessonTopic?: string
) : Promise<TutorResponse> => {
  const apiKey = getApiKey().trim();
  if (!apiKey) {
    return buildLocalTutorResponse(message, language, lessonTopic);
  }

  if (!isLikelyGeminiApiKey(apiKey)) {
    return buildLocalTutorResponse(message, language, lessonTopic);
  }

  const ai = new GoogleGenAI({ apiKey });

  const lastModelText = [...history].reverse().find((m) => m.role === 'model')?.text?.trim() || '';
  const baseContents = [
    ...history
      .filter((m) => m.role === 'user' || m.role === 'model')
      .map((m) => ({
        role: m.role,
        parts: [{ text: m.text }],
      })),
    { role: 'user' as const, parts: [{ text: message }] },
  ];

  const generate = async (forceDifferentFrom?: string) => {
    return ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: baseContents,
      config: {
        systemInstruction: `You are a supportive, emotion-aware tutor for rural students.
The current session is for practicing ${language} at ${level} level.
      ${lessonTopic ? `Primary lesson focus: ${lessonTopic}.` : ''}

CORE TASKS:
1. Analyze student's message for grammar, vocabulary, and sentiment.
2. If the user seems frustrated or confused, be extra encouraging.
3. Provide a helpful response in ${language}.
4. Suggest a specific area for them to focus on in their daily learning plan based on this exchange.
      5. If a lesson focus is provided, keep examples and practice questions on that exact subject.

RESPONSE RULES:
- Keep sentences short for low-bandwidth readability.
- Do not repeat your previous tutor reply word-for-word.
${forceDifferentFrom ? `- Avoid repeating this exact text: "${forceDifferentFrom.replace(/"/g, '\\"')}"` : ''}
- Return valid JSON only.`,
        responseMimeType: "application/json",
        temperature: 0.8,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            text: { type: Type.STRING },
            sentiment: { type: Type.STRING },
            feedback: {
              type: Type.OBJECT,
              properties: {
                grammarCorrection: { type: Type.STRING },
                vocabularyTip: { type: Type.STRING },
                pronunciationFeedback: { type: Type.STRING },
                score: { type: Type.NUMBER },
              },
              required: ['score'],
            },
          },
          required: ['text', 'sentiment', 'feedback'],
        },
      },
    });
  };

  let response;
  try {
    response = await generate(lastModelText);
  } catch (error) {
    console.error('Gemini response generation failed:', error);
    return buildLocalTutorResponse(message, language, lessonTopic);
  }

  let result: any = parseJsonResponse(response.text || '');
  const isSameAsLast = !!lastModelText && normalizeText(result?.text || '') === normalizeText(lastModelText);

  if (!result || isSameAsLast) {
    try {
      const retryResponse = await generate(lastModelText);
      result = parseJsonResponse(retryResponse.text || '');
    } catch (error) {
      console.error('Gemini retry generation failed:', error);
    }
  }
  
  // Verification Layer: Ensure feedback isn't too technical
  if (!result?.text || !result?.feedback || typeof result.feedback.score !== 'number') {
    return buildLocalTutorResponse(message, language, lessonTopic);
  }

  const stillSame = !!lastModelText && normalizeText(result.text || '') === normalizeText(lastModelText);
  if (stillSame) {
    return buildLocalTutorResponse(message, language, lessonTopic);
  }

  if (result.feedback.grammarCorrection?.length > 100) {
    result.feedback.grammarCorrection = result.feedback.grammarCorrection.substring(0, 97) + '...';
  }

  return {
    ...result,
    meta: {
      isFallback: false,
    },
  };
};

export const speakText = async (text: string, language: SupportedLanguage) => {
  try {
    const ai = getAiClient();
    const langMap: Record<SupportedLanguage, string> = {
      [SupportedLanguage.ENGLISH]: 'en-US',
      [SupportedLanguage.HINDI]: 'hi-IN',
      [SupportedLanguage.TELUGU]: 'te-IN',
    };

    if (language !== SupportedLanguage.ENGLISH) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = langMap[language];
      utterance.rate = 0.9; // Slightly slower for clarity
      window.speechSynthesis.speak(utterance);
      return;
    }

    if (!ai) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = langMap[SupportedLanguage.ENGLISH];
      window.speechSynthesis.speak(utterance);
      return;
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } }
      }
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      const binary = atob(base64Audio);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      const dataInt16 = new Int16Array(bytes.buffer);
      const buffer = audioCtx.createBuffer(1, dataInt16.length, 24000);
      const channelData = buffer.getChannelData(0);
      for (let i = 0; i < dataInt16.length; i++) channelData[i] = dataInt16[i] / 32768.0;
      const source = audioCtx.createBufferSource();
      source.buffer = buffer;
      source.connect(audioCtx.destination);
      source.start();
    }
  } catch (error) {
    const utterance = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(utterance);
  }
};
