import { useState, useEffect, useRef, useCallback } from "react";

export interface SpeechRecognitionOptions {
  lang?: string;
  continuous?: boolean;
  interimResults?: boolean;
  onResult?: (finalTranscript: string, interimTranscript: string) => void;
  onEnd?: (finalTranscript: string) => void;
  onError?: (error: any) => void;
}

export function useSpeechRecognition(options: SpeechRecognitionOptions = {}) {
  const {
    lang = "bn-BD",
    continuous = false,
    interimResults = true,
    onResult,
    onEnd,
    onError,
  } = options;

  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [volumeLevels, setVolumeLevels] = useState<number[]>(new Array(16).fill(10));
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSupported, setIsSupported] = useState(true);

  // Use refs to avoid stale closures in event listeners
  const recognitionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const finalTranscriptRef = useRef("");
  const isListeningRef = useRef(false);

  // Trigger tactile vibration feedback if supported
  const triggerHaptic = useCallback((pattern: number[] = [15, 25, 15]) => {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      try {
        navigator.vibrate(pattern);
      } catch {
        // Haptic blocked or unsupported
      }
    }
  }, []);

  // Check SpeechRecognition support on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition =
        (window as any).SpeechRecognition ||
        (window as any).webkitSpeechRecognition ||
        (window as any).mozSpeechRecognition ||
        (window as any).msSpeechRecognition;
      setIsSupported(!!SpeechRecognition);
    }
  }, []);

  // Cleanup audio tracks and context
  const cleanupAudio = useCallback(() => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== "closed") {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    setVolumeLevels(new Array(16).fill(10));
  }, []);

  const stopListening = useCallback(() => {
    isListeningRef.current = false;
    setIsListening(false);
    cleanupAudio();

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (err) {
        // Recognition might already be stopped
      }
      recognitionRef.current = null;
    }
  }, [cleanupAudio]);

  const startListening = useCallback(async () => {
    setErrorMessage(null);
    setInterimTranscript("");
    finalTranscriptRef.current = "";

    const SpeechRecognition =
      typeof window !== "undefined"
        ? (window as any).SpeechRecognition ||
          (window as any).webkitSpeechRecognition ||
          (window as any).mozSpeechRecognition ||
          (window as any).msSpeechRecognition
        : null;

    if (!SpeechRecognition) {
      setErrorMessage("আপনার ব্রাউজারে স্পিচ রিকগনিশন সাপোর্ট নেই। Chrome বা Safari ব্রাউজার ব্যবহার করুন।");
      setIsSupported(false);
      return;
    }

    // Stop existing audio before opening new stream
    cleanupAudio();

    // 1. Initialize Microphone Audio Stream for Visualizer Frequency
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        const audioCtx = new AudioCtx();
        audioContextRef.current = audioCtx;

        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 64;
        analyser.smoothingTimeConstant = 0.8;
        analyserRef.current = analyser;

        const source = audioCtx.createMediaStreamSource(stream);
        source.connect(analyser);

        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);

        const updateAudioBars = () => {
          if (!isListeningRef.current) return;
          analyser.getByteFrequencyData(dataArray);

          const bars: number[] = [];
          for (let i = 0; i < 16; i++) {
            const rawVal = dataArray[i * 2] || 0;
            // Normalize to percentage between 14% and 96%
            const height = Math.max(14, Math.min(96, (rawVal / 255) * 100));
            bars.push(height);
          }
          setVolumeLevels(bars);
          animFrameRef.current = requestAnimationFrame(updateAudioBars);
        };
        isListeningRef.current = true;
        updateAudioBars();
      }
    } catch (micErr: any) {
      console.warn("Microphone access notification:", micErr);
      setErrorMessage("মাইক্রোফোন ব্যবহারের অনুমতি পাওয়া যায়নি। ব্রাউজারের অনুমতি দিয়ে আবার চেষ্টা করুন।");
      return;
    }

    // 2. Initialize SpeechRecognition Instance
    try {
      const recognition = new SpeechRecognition();
      recognition.lang = lang; // Primary Bangladeshi Bengali: 'bn-BD'
      recognition.interimResults = interimResults;
      recognition.continuous = continuous;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
        isListeningRef.current = true;
        triggerHaptic([20, 20]);
      };

      recognition.onresult = (event: any) => {
        let interimText = "";
        let finalChunk = "";

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const trans = event.results[i][0]?.transcript || "";
          if (event.results[i].isFinal) {
            finalChunk += trans;
          } else {
            interimText += trans;
          }
        }

        if (finalChunk) {
          finalTranscriptRef.current += (finalTranscriptRef.current ? " " : "") + finalChunk.trim();
          setTranscript(finalTranscriptRef.current);
        }
        setInterimTranscript(interimText);

        if (onResult) {
          onResult(finalTranscriptRef.current, interimText);
        }
      };

      recognition.onerror = (event: any) => {
        console.warn("Speech recognition error:", event.error);
        if (event.error === "not-allowed") {
          setErrorMessage("মাইক্রোফোন পারমিশন ব্লক করা আছে। ব্রাউজার সেটিংসে গিয়ে অনুমতি দিন।");
        } else if (event.error === "no-speech") {
          // Normal timeout when silence
        } else {
          setErrorMessage(`স্পিচ রিকগনিশন নোটিশ: ${event.error}`);
        }
        if (onError) onError(event);
      };

      recognition.onend = () => {
        setIsListening(false);
        isListeningRef.current = false;
        cleanupAudio();
        triggerHaptic([15, 30]);

        const captured = finalTranscriptRef.current.trim();
        if (onEnd) {
          onEnd(captured);
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err: any) {
      console.error("Failed to start SpeechRecognition:", err);
      setErrorMessage("স্পিচ রিকগনিশন শুরু করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।");
      setIsListening(false);
      isListeningRef.current = false;
      cleanupAudio();
    }
  }, [lang, continuous, interimResults, onResult, onEnd, onError, cleanupAudio, triggerHaptic]);

  const resetTranscript = useCallback(() => {
    setTranscript("");
    setInterimTranscript("");
    finalTranscriptRef.current = "";
    setErrorMessage(null);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopListening();
    };
  }, [stopListening]);

  return {
    isListening,
    transcript,
    interimTranscript,
    fullTranscript: (transcript + (interimTranscript ? ` ${interimTranscript}` : "")).trim(),
    volumeLevels,
    errorMessage,
    isSupported,
    startListening,
    stopListening,
    resetTranscript,
    triggerHaptic,
  };
}
