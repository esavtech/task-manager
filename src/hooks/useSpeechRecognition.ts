import { useCallback, useEffect, useRef, useState } from "react";

interface SpeechRecognitionResultLike {
  0: { transcript: string };
}
interface SpeechRecognitionEventLike extends Event {
  results: ArrayLike<SpeechRecognitionResultLike>;
}
interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: Event) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}
type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  }
}

export function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  return window.SpeechRecognition ?? window.webkitSpeechRecognition ?? null;
}

export const isSpeechSupported = (): boolean => getSpeechRecognitionCtor() !== null;

export function useSpeechRecognition(options?: {
  lang?: string;
  onResult?: (text: string) => void;
  onError?: (message: string) => void;
}): {
  listening: boolean;
  supported: boolean;
  start: () => void;
  stop: () => void;
} {
  const [listening, setListening] = useState(false);
  const recogRef = useRef<SpeechRecognitionLike | null>(null);

  const lang = options?.lang ?? "ru-RU";
  const onResultRef = useRef(options?.onResult);
  const onErrorRef = useRef(options?.onError);
  useEffect(() => {
    onResultRef.current = options?.onResult;
    onErrorRef.current = options?.onError;
  }, [options?.onResult, options?.onError]);

  const supported = isSpeechSupported();

  const stop = useCallback(() => {
    recogRef.current?.stop();
    setListening(false);
  }, []);

  const start = useCallback(() => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      onErrorRef.current?.("Голосовой ввод не поддерживается этим браузером");
      return;
    }
    const recog = new Ctor();
    recog.lang = lang;
    recog.interimResults = false;
    recog.onresult = (e) => {
      const text = e.results[0]?.[0]?.transcript ?? "";
      if (text) onResultRef.current?.(text);
      setListening(false);
    };
    recog.onerror = (e) => {
      onErrorRef.current?.((e as Event).type || "Speech recognition error");
      setListening(false);
    };
    recog.onend = () => setListening(false);
    recogRef.current = recog;
    try {
      recog.start();
      setListening(true);
    } catch (err) {
      onErrorRef.current?.(err instanceof Error ? err.message : String(err));
      setListening(false);
    }
  }, [lang]);

  useEffect(() => () => recogRef.current?.stop(), []);

  return { listening, supported, start, stop };
}
