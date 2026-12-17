import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  Mic,
  MicOff,
  Trash2,
} from 'lucide-react';
import { downloadBlobUnlimited } from '../../utils/canvasHelpers';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike extends Event {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike extends Event {
  error: string;
}

interface SpeechRecognitionInstance extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  }
}

const SPEECH_LANGUAGES = [
  { code: 'en-US', label: 'English (US / Global)' },
  { code: 'bn-BD', label: 'Bengali (বাংলা)' },
  { code: 'hi-IN', label: 'Hindi (हिन्दी)' },
  { code: 'es-ES', label: 'Spanish (Español)' },
  { code: 'ar-SA', label: 'Arabic (العربية)' },
];

export const VoiceNotepad: React.FC = () => {
  const [speechLang, setSpeechLang] = useState<string>('en-US');
  const [text, setText] = useState<string>('');
  const [interimText, setInterimText] = useState<string>('');
  const [isListening, setIsListening] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const keepAliveRef = useRef<boolean>(false);

  const SpeechCtor =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : undefined;
  const isSupported = Boolean(SpeechCtor);

  useEffect(() => {
    return () => {
      keepAliveRef.current = false;
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore cleanup error
        }
      }
    };
  }, []);

  const startRecognition = (langCode: string) => {
    if (!SpeechCtor) return;
    setErrorMsg('');

    try {
      const recognition = new SpeechCtor();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = langCode;

      recognition.onresult = (event) => {
        let finalChunk = '';
        let interimChunk = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          const transcript = result[0]?.transcript ?? '';
          if (result.isFinal) {
            finalChunk += transcript;
          } else {
            interimChunk += transcript;
          }
        }

        if (finalChunk.trim()) {
          setText((prev) => {
            const cleanFinal = finalChunk.trim();
            if (!prev) return cleanFinal;
            const needsSpace = !/[\s\n]$/.test(prev);
            return `${prev}${needsSpace ? ' ' : ''}${cleanFinal}`;
          });
        }
        setInterimText(interimChunk.trim());
      };

      recognition.onerror = (event) => {
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          keepAliveRef.current = false;
          setIsListening(false);
          setErrorMsg(
            'Microphone access was denied. Please allow microphone permissions in your browser settings and try again.'
          );
        } else if (event.error === 'audio-capture') {
          keepAliveRef.current = false;
          setIsListening(false);
          setErrorMsg('No microphone hardware was detected on this device.');
        } else if (event.error === 'network') {
          setErrorMsg('Speech recognition encountered a network issue. Keep speaking or restart.');
        }
      };

      recognition.onend = () => {
        setInterimText('');
        if (keepAliveRef.current) {
          try {
            recognition.start();
          } catch {
            keepAliveRef.current = false;
            setIsListening(false);
          }
        } else {
          setIsListening(false);
        }
      };

      recognitionRef.current = recognition;
      keepAliveRef.current = true;
      recognition.start();
      setIsListening(true);
    } catch (err) {
      keepAliveRef.current = false;
      setIsListening(false);
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to start speech recognition.'
      );
    }
  };

  const stopRecognition = () => {
    keepAliveRef.current = false;
    setIsListening(false);
    setInterimText('');
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore stop errors
      }
      recognitionRef.current = null;
    }
  };

  const handleToggleListening = () => {
    if (isListening) {
      stopRecognition();
    } else {
      startRecognition(speechLang);
    }
  };

  const handleLanguageChange = (newLang: string) => {
    setSpeechLang(newLang);
    if (isListening) {
      stopRecognition();
      setTimeout(() => startRecognition(newLang), 150);
    }
  };

  const appendToken = (token: string) => {
    setText((prev) => `${prev}${token}`);
  };

  const stats = useMemo(() => {
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    return {
      words,
      chars: text.length,
    };
  }, [text]);

  const handleCopy = async () => {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleDownloadTxt = () => {
    if (!text) return;
    downloadBlobUnlimited(
      new Blob([text], { type: 'text/plain;charset=utf-8' }),
      'omnitoolz-voice-notes.txt'
    );
  };

  return (
    <div className="space-y-5">
      {!isSupported && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/30 p-4 text-xs text-amber-800 dark:text-amber-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Live Web Speech API dictation is not supported in this browser. Try Google Chrome,
            Microsoft Edge, or Safari to dictate hands-free, or use the notepad below directly.
          </span>
        </div>
      )}

      {/* Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label htmlFor="voice-lang" className="sr-only">
              Dictation Language
            </label>
            <select
              id="voice-lang"
              value={speechLang}
              onChange={(e) => handleLanguageChange(e.target.value)}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-xs font-semibold text-slate-800 dark:text-slate-100 focus:border-indigo-500 focus:outline-none"
            >
              {SPEECH_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleToggleListening}
            disabled={!isSupported}
            className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition disabled:opacity-40 ${
              isListening
                ? 'bg-rose-600 hover:bg-rose-700'
                : 'bg-indigo-600 hover:bg-indigo-700'
            }`}
          >
            {isListening ? (
              <>
                <MicOff className="h-4 w-4" />
                Stop Dictation
              </>
            ) : (
              <>
                <Mic className="h-4 w-4" />
                Start Dictation
              </>
            )}
          </button>

          {isListening && (
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-rose-600 dark:text-rose-400">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-500 animate-pulse" />
              Listening live...
            </span>
          )}
        </div>

        {/* Live Word & Character Count */}
        <div className="flex items-center gap-4 font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums">
          <span>
            <strong className="text-slate-900 dark:text-white">{stats.words}</strong> words
          </span>
          <span>
            <strong className="text-slate-900 dark:text-white">{stats.chars}</strong> chars
          </span>
        </div>
      </div>

      {errorMsg && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-200 dark:border-rose-900/50 bg-rose-50 dark:bg-rose-950/30 p-3.5 text-xs text-rose-700 dark:text-rose-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Live Interim Transcript Stream */}
      {isListening && (
        <div className="rounded-xl border border-indigo-200 dark:border-indigo-900/50 bg-indigo-50/60 dark:bg-indigo-950/30 px-4 py-3 text-xs text-indigo-800 dark:text-indigo-200">
          <span className="font-semibold">Live hearing: </span>
          <span className="italic opacity-90">
            {interimText || 'Speak into your microphone...'}
          </span>
        </div>
      )}

      {/* Editable Dictation Notepad */}
      <div className="space-y-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            Quick Punctuation
          </span>
          <div className="flex flex-wrap gap-1.5">
            {[
              { label: 'Period (.)', token: '. ' },
              { label: 'Comma (,)', token: ', ' },
              { label: 'Question (?)', token: '? ' },
              { label: 'New Line', token: '\n' },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => appendToken(p.token)}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-indigo-500"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <textarea
          rows={11}
          dir={speechLang.startsWith('ar') ? 'rtl' : 'ltr'}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder='Click "Start Dictation" and speak into your microphone, or type directly here...'
          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-950 p-4 text-sm leading-relaxed text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setText('')}
            disabled={!text}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 disabled:opacity-40"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear Notepad
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadTxt}
              disabled={!text}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" />
              Download .TXT
            </button>
            <button
              type="button"
              onClick={handleCopy}
              disabled={!text}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-40"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied Text' : 'Copy Text'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
