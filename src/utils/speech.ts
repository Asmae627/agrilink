import { Language } from '../types';

/**
 * Lightweight Web Speech API wrapper with graceful subtitle fallback
 * for environments without Arabic/French TTS voices.
 */

export type SpeechSubtitleListener = (subtitle: string | null) => void;

const listeners = new Set<SpeechSubtitleListener>();

export function subscribeSpeechSubtitle(listener: SpeechSubtitleListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function notifySubtitle(text: string | null) {
  listeners.forEach((fn) => fn(text));
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopSpeaking(): void {
  if (isSpeechSupported()) {
    window.speechSynthesis.cancel();
  }
  notifySubtitle(null);
}

export function speakText(text: string, lang: Language): void {
  notifySubtitle(text);

  if (!isSpeechSupported()) {
    setTimeout(() => notifySubtitle(null), Math.min(7000, Math.max(2500, text.length * 65)));
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();

    if (lang === 'ar') {
      const arVoice =
        voices.find((v) => v.lang.toLowerCase().startsWith('ar-ma')) ||
        voices.find((v) => v.lang.toLowerCase().startsWith('ar'));
      if (arVoice) utterance.voice = arVoice;
      utterance.lang = arVoice?.lang || 'ar-MA';
      utterance.rate = 0.95;
    } else {
      const frVoice =
        voices.find((v) => v.lang.toLowerCase().startsWith('fr-fr')) ||
        voices.find((v) => v.lang.toLowerCase().startsWith('fr'));
      if (frVoice) utterance.voice = frVoice;
      utterance.lang = frVoice?.lang || 'fr-FR';
      utterance.rate = 1.0;
    }

    utterance.onend = () => {
      notifySubtitle(null);
    };
    utterance.onerror = () => {
      // Keep subtitle briefly if browser blocks speech
      setTimeout(() => notifySubtitle(null), 3500);
    };

    window.speechSynthesis.speak(utterance);
  } catch {
    setTimeout(() => notifySubtitle(null), 3500);
  }
}
