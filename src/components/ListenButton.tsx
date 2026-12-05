import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { COPY } from '../i18n/translations';
import { useAgriLink } from '../store/AgriLinkContext';
import { speakText, stopSpeaking, subscribeSpeechSubtitle } from '../utils/speech';

interface ListenButtonProps {
  text: string;
  className?: string;
}

export const ListenButton: React.FC<ListenButtonProps> = ({ text, className = '' }) => {
  const { lang } = useAgriLink();
  const t = COPY[lang];
  const [isPlaying, setIsPlaying] = useState(false);
  const [subtitle, setSubtitle] = useState<string | null>(null);

  useEffect(() => {
    const unsub = subscribeSpeechSubtitle((sub) => {
      if (sub === text) {
        setIsPlaying(true);
        setSubtitle(sub);
      } else if (sub === null) {
        setIsPlaying(false);
        setSubtitle(null);
      }
    });
    return unsub;
  }, [text]);

  const handleToggle = () => {
    if (isPlaying) {
      stopSpeaking();
      setIsPlaying(false);
      setSubtitle(null);
    } else {
      speakText(text, lang);
    }
  };

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <button
        type="button"
        onClick={handleToggle}
        className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl font-semibold text-base transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          isPlaying
            ? 'bg-[#0F1B3D] text-white'
            : 'bg-[#1F7A7A]/10 text-[#1F7A7A] hover:bg-[#1F7A7A]/20 border border-[#1F7A7A]/25'
        }`}
      >
        {isPlaying ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        <span>{isPlaying ? t.stopBtn : t.listenBtn}</span>
      </button>

      {subtitle && (
        <div
          role="status"
          aria-live="polite"
          className="text-sm leading-relaxed text-[#0F1B3D] bg-white border border-[#1F7A7A]/30 rounded-xl px-4 py-2.5 shadow-sm"
        >
          {subtitle}
        </div>
      )}
    </div>
  );
};
