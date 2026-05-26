import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, Square, RotateCcw, Volume2, Sparkles, Clock, AlertCircle } from 'lucide-react';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { evaluateSpeech } from '../services/geminiService';
import { usePractice } from '../context/PracticeContext';
import toast from 'react-hot-toast';

export const PracticeRoom: React.FC = () => {
  const { category, topic } = useParams<{ category: string; topic: string }>();
  const decodedCategory = category ? decodeURIComponent(category) : 'General Practice';
  const decodedTopic = topic ? decodeURIComponent(topic) : 'Describe your favorite speaking topic.';
  
  const navigate = useNavigate();
  const { addSession } = usePractice();

  // Navigation states
  const [phase, setPhase] = useState<'PREP' | 'SPEAK' | 'PROCESSING'>('PREP');
  const [prepTimeLeft, setPrepTimeLeft] = useState(60);
  const [speakTimeLeft, setSpeakTimeLeft] = useState(300);
  const [speakingDuration, setSpeakingDuration] = useState(0);

  // Speech Recognition hook
  const {
    isListening,
    transcript,
    startListening,
    stopListening,
    resetTranscript,
    browserSupportsSpeechRecognition,
  } = useSpeechRecognition();

  // Canvas visualizer refs
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const animationFrameIdRef = useRef<number | null>(null);

  // Timer intervals
  const prepTimerRef = useRef<any>(null);
  const speakTimerRef = useRef<any>(null);
  const durationTimerRef = useRef<any>(null);

  // Auto-scroll transcript container ref
  const transcriptEndRef = useRef<HTMLDivElement | null>(null);

  // Active loader messages during processing
  const [loaderMessage, setLoaderMessage] = useState('Initiating AI speech evaluation...');
  const loaderMessages = [
    'Transcribing spoken speech into textual syntax...',
    'Analyzing grammar structure and highlighting errors...',
    'Detecting verbal hesitations and filler words...',
    'Evaluating speaking velocity (words per minute)...',
    'Analyzing vocabulary diversity and lexical richness...',
    'Formulating IELTS-equivalent criteria feedback...',
    'Generating professionally improved sentence structures...'
  ];

  // 1. Preparation Countdown Timer
  useEffect(() => {
    if (phase !== 'PREP') return;
    
    prepTimerRef.current = setInterval(() => {
      setPrepTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(prepTimerRef.current);
          handleStartSpeaking();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(prepTimerRef.current);
  }, [phase]);

  // 2. Speaking Countdown Timer & Speaking Duration Tracker
  useEffect(() => {
    if (phase !== 'SPEAK') return;

    // Countdown timer (5 mins max)
    speakTimerRef.current = setInterval(() => {
      setSpeakTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(speakTimerRef.current);
          handleFinishPractice();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Duration speaker (tracks elapsed seconds)
    durationTimerRef.current = setInterval(() => {
      setSpeakingDuration((prev) => prev + 1);
    }, 1000);

    return () => {
      clearInterval(speakTimerRef.current);
      clearInterval(durationTimerRef.current);
    };
  }, [phase]);

  // 3. Keep transcript scrolled to the bottom
  useEffect(() => {
    if (transcriptEndRef.current) {
      transcriptEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [transcript]);

  // 4. Handle start speaking after prep or skip
  const handleStartSpeaking = () => {
    clearInterval(prepTimerRef.current);
    setPhase('SPEAK');
    resetTranscript();
    startListening();
    initVisualizer();
    toast.success('Practice session started. Start speaking!');
  };

  // 5. Audio wave visualizer setup (Web Audio API + Canvas)
  const initVisualizer = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      
      const source = audioContext.createMediaStreamSource(stream);
      source.connect(analyser);

      audioContextRef.current = audioContext;
      analyserRef.current = analyser;

      drawWaveform();
    } catch (e) {
      console.error('Microphone access denied or failed:', e);
      toast.error('Could not access microphone. Live visualizer disabled.');
    }
  };

  const drawWaveform = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const analyser = analyserRef.current;
    if (!ctx || !analyser) return;

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const renderFrame = () => {
      animationFrameIdRef.current = requestAnimationFrame(renderFrame);
      analyser.getByteFrequencyData(dataArray);

      // Clear canvas with deep transparent base
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Calculate average volume to drive base animations
      let sum = 0;
      for (let i = 0; i < bufferLength; i++) {
        sum += dataArray[i];
      }
      const averageVolume = sum / bufferLength;

      // Draw Siri-like liquid fluid curves
      const width = canvas.width;
      const height = canvas.height;
      const midY = height / 2;

      // Draw 3 layers of glowing bezier curves
      const wavesCount = 4;
      const colors = [
        'rgba(139, 92, 246, 0.45)', // Purple
        'rgba(236, 72, 153, 0.4)',  // Pink
        'rgba(6, 182, 212, 0.45)',  // Cyan
        'rgba(255, 255, 255, 0.15)' // Center white line
      ];

      for (let w = 0; w < wavesCount; w++) {
        ctx.beginPath();
        
        // Multiplier curves based on wave level and volume
        const amp = (averageVolume * 0.95) * (1 - w * 0.22); 
        const speed = Date.now() * 0.004 + w * 1.5;

        ctx.moveTo(0, midY);

        // Draw smooth sinusoidal curve across horizontal span
        for (let x = 0; x < width; x += 10) {
          // Double sine wave combination for elegant modulation
          const sinPart = Math.sin(x * 0.015 - speed) * Math.cos(x * 0.005 + speed * 0.5);
          const y = midY + sinPart * amp * Math.sin((x / width) * Math.PI);
          ctx.lineTo(x, y);
        }

        ctx.lineTo(width, midY);
        ctx.strokeStyle = colors[w];
        ctx.lineWidth = w === wavesCount - 1 ? 1.5 : 3.5 - w * 0.8;
        ctx.shadowBlur = 15;
        ctx.shadowColor = colors[w].replace(/rgba\((.*?),\s*.*?\)/, 'rgba($1, 0.5)');
        ctx.stroke();
      }
    };

    renderFrame();
  };

  const cleanupVisualizer = () => {
    if (animationFrameIdRef.current) {
      cancelAnimationFrame(animationFrameIdRef.current);
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(console.error);
    }
    audioContextRef.current = null;
    analyserRef.current = null;
    mediaStreamRef.current = null;
  };

  useEffect(() => {
    return () => cleanupVisualizer();
  }, []);

  // 6. Pause / Resume Recording
  const handleToggleListening = () => {
    if (isListening) {
      stopListening();
      toast('Practice paused. AI is waiting.', { icon: '⏸️' });
    } else {
      startListening();
      toast.success('Practice resumed.');
    }
  };

  // 7. Restart Practice
  const handleRestartPractice = () => {
    stopListening();
    cleanupVisualizer();
    resetTranscript();
    setPrepTimeLeft(60);
    setSpeakTimeLeft(300);
    setSpeakingDuration(0);
    setPhase('PREP');
    toast('Practice restarted. Re-entering prep room.');
  };

  // 8. Stop / Complete Practice
  const handleFinishPractice = async () => {
    stopListening();
    cleanupVisualizer();
    setPhase('PROCESSING');
    
    // Periodically shift loading message for rich experience
    let msgIndex = 0;
    const msgInterval = setInterval(() => {
      if (msgIndex < loaderMessages.length) {
        setLoaderMessage(loaderMessages[msgIndex]);
        msgIndex++;
      }
    }, 1800);

    try {
      const activeTranscript = transcript || "I started discussing this topic but did not speak long enough. However, I want to learn how to structure this topic properly.";
      const analysis = await evaluateSpeech(activeTranscript, decodedTopic, speakingDuration);
      
      clearInterval(msgInterval);
      
      const newSession = addSession(
        decodedTopic,
        decodedCategory,
        speakingDuration,
        activeTranscript,
        analysis
      );
      
      toast.success('Speech evaluation complete!');
      navigate(`/feedback/${newSession.id}`);
    } catch (e) {
      console.error(e);
      clearInterval(msgInterval);
      toast.error('An error occurred during evaluation.');
      navigate('/topics');
    }
  };

  // Format countdown text e.g. "04:52"
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (!browserSupportsSpeechRecognition) {
    return (
      <div className="max-w-2xl mx-auto py-16 text-center px-4">
        <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold font-display text-white mb-2">Browser Not Supported</h2>
        <p className="text-slate-400 font-sans mb-6">
          Your browser does not support the Web Speech API. For speaking practices, we highly recommend using modern Google Chrome, Safari, or Microsoft Edge.
        </p>
        <button onClick={() => navigate('/topics')} className="px-6 py-2.5 bg-brand-purple rounded-xl text-white font-medium">
          Back to Topics
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-76px)] px-4 py-8 max-w-6xl mx-auto w-full flex flex-col items-center justify-center relative">
      <div className="absolute top-1/4 left-1/3 w-[300px] h-[300px] purple-glow rounded-full -z-10 animate-float" />
      
      <AnimatePresence mode="wait">
        
        {/* PHASE 1: PREPARATION PHASE */}
        {phase === 'PREP' && (
          <motion.div
            key="prep"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="w-full max-w-4xl"
          >
            {/* Header Info */}
            <div className="text-center mb-8">
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-brand-purple/10 border border-brand-purple/20 text-brand-purple tracking-wide">
                {decodedCategory}
              </span>
              <h1 className="text-2xl md:text-4xl font-bold font-display text-white mt-4 max-w-3xl mx-auto leading-normal">
                "{decodedTopic}"
              </h1>
            </div>

            {/* Visual Prep Circle & Grid */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-8 items-center mt-6">
              
              {/* Radial Countdown Card (2/5 cols) */}
              <div className="md:col-span-2 glass-panel p-8 rounded-3xl flex flex-col items-center justify-center relative overflow-hidden h-[340px]">
                <div className="absolute -left-12 -bottom-12 w-28 h-28 bg-brand-pink/15 rounded-full blur-xl" />
                <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-6 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-brand-cyan" />
                  Prep Countdown
                </h3>
                
                {/* Countdown Ring */}
                <div className="relative w-40 h-40 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle
                      cx="80"
                      cy="80"
                      r="70"
                      className="stroke-white/5"
                      strokeWidth="6"
                      fill="transparent"
                    />
                    <circle
                      cx="80"
                      cy="80"
                      r="70"
                      className="stroke-brand-purple"
                      strokeWidth="6"
                      fill="transparent"
                      strokeDasharray={440}
                      strokeDashoffset={440 - (440 * prepTimeLeft) / 60}
                      strokeLinecap="round"
                      style={{ transition: 'stroke-dashoffset 1s linear' }}
                    />
                  </svg>
                  <div className="absolute text-5xl font-bold font-display text-white tracking-tighter">
                    {prepTimeLeft}s
                  </div>
                </div>
                
                <p className="text-xs text-slate-500 mt-6 text-center">
                  Take this minute to outline points and outline vocabulary.
                </p>
              </div>

              {/* Prep Tips and Hints (3/5 cols) */}
              <div className="md:col-span-3 glass-panel p-8 rounded-3xl h-[340px] flex flex-col justify-between">
                <div>
                  <h3 className="text-lg font-bold font-display text-white mb-4 flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-brand-cyan" />
                    How to Structure Your Response
                  </h3>
                  <ul className="space-y-3.5 text-sm font-sans text-slate-300">
                    <li className="flex items-start gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-[10px] text-brand-cyan font-bold mt-0.5">1</span>
                      <span><strong>Introduction (30s)</strong>: Clearly introduce the topic and state your main standpoint or core focus.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-[10px] text-brand-cyan font-bold mt-0.5">2</span>
                      <span><strong>Body Paragraphs (2-3 mins)</strong>: Talk about reasons, share personal examples, or construct comparison scenarios.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-[10px] text-brand-cyan font-bold mt-0.5">3</span>
                      <span><strong>Conclusion (30s)</strong>: Summarize your arguments and offer a future observation or final sentiment.</span>
                    </li>
                  </ul>
                </div>

                <div className="flex gap-4 items-center pt-4">
                  <button
                    onClick={() => navigate('/topics')}
                    className="px-5 py-3 border border-white/10 hover:bg-white/5 text-slate-400 hover:text-white rounded-xl transition font-medium text-sm flex-1"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleStartSpeaking}
                    className="px-6 py-3 bg-gradient-to-r from-brand-purple to-brand-pink text-white font-medium rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-brand-purple/20 transition hover:-translate-y-0.5 flex-[1.5]"
                  >
                    <span>Skip Prep & Speak</span>
                    <Play className="w-4 h-4" />
                  </button>
                </div>
              </div>

            </div>
          </motion.div>
        )}

        {/* PHASE 2: SPEAKING PRACTICE PHASE */}
        {phase === 'SPEAK' && (
          <motion.div
            key="speak"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-4xl"
          >
            {/* Header info card */}
            <div className="glass-panel p-6 rounded-3xl mb-6 relative overflow-hidden flex flex-col md:flex-row justify-between items-center gap-4">
              <div>
                <span className="text-xs font-semibold text-brand-cyan tracking-wider uppercase">{decodedCategory}</span>
                <h2 className="text-xl font-bold font-display text-white mt-1">"{decodedTopic}"</h2>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
                <span className="text-2xl font-bold font-display text-white tracking-tighter w-20 text-center">
                  {formatTime(speakTimeLeft)}
                </span>
              </div>
            </div>

            {/* Visualizer and Live Feed Board */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Live Waveform Canvas (2/3 cols) */}
              <div className="md:col-span-2 glass-panel p-6 rounded-3xl flex flex-col justify-between h-[360px] relative overflow-hidden">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Voice Wave Visualizer</span>
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-cyan/10 border border-brand-cyan/20 text-brand-cyan text-[11px] font-semibold">
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Real-time Mic Input</span>
                  </div>
                </div>

                {/* Siri style Canvas container */}
                <div className="w-full h-44 flex items-center justify-center relative bg-black/10 rounded-2xl border border-white/5 my-4">
                  <canvas 
                    ref={canvasRef} 
                    className="w-full h-full rounded-2xl" 
                    width={520} 
                    height={176} 
                  />
                  {!isListening && (
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                      <p className="text-sm font-semibold text-slate-300 flex items-center gap-2">
                        <Pause className="w-4 h-4" />
                        Microphone Capture Paused
                      </p>
                    </div>
                  )}
                </div>

                {/* Controls */}
                <div className="flex justify-between items-center gap-3 border-t border-white/5 pt-4">
                  <button
                    onClick={handleRestartPractice}
                    className="p-3 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white rounded-xl border border-white/5 transition flex items-center gap-1.5 text-xs font-medium"
                    title="Restart Practice"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Reset</span>
                  </button>

                  <div className="flex gap-3">
                    <button
                      onClick={handleToggleListening}
                      className={`px-5 py-3 rounded-xl font-semibold text-sm transition flex items-center gap-2 ${
                        isListening 
                          ? 'bg-amber-500/10 border border-amber-500/20 text-amber-400 hover:bg-amber-500/15'
                          : 'bg-green-500/10 border border-green-500/20 text-green-400 hover:bg-green-500/15'
                      }`}
                    >
                      {isListening ? (
                        <>
                          <Pause className="w-4 h-4" />
                          <span>Pause</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-4 h-4" />
                          <span>Resume</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={handleFinishPractice}
                      className="px-6 py-3 bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-500 hover:to-pink-500 text-white font-semibold text-sm rounded-xl flex items-center gap-2 transition shadow-lg shadow-red-600/10 hover:shadow-red-600/30 hover:-translate-y-0.5"
                    >
                      <Square className="w-4 h-4 fill-white" />
                      <span>Finish & Evaluate</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Real-time Transcription Stream Feed (1/3 col) */}
              <div className="glass-panel p-6 rounded-3xl h-[360px] flex flex-col">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4 block">Live Speech Transcript</span>
                
                <div className="flex-grow overflow-y-auto bg-black/10 rounded-2xl border border-white/5 p-4 text-sm leading-relaxed text-slate-300 font-sans max-h-[250px] relative scroll-smooth">
                  {transcript ? (
                    <>
                      <span>{transcript}</span>
                      {isListening && <span className="inline-block w-1.5 h-4 bg-brand-cyan/60 ml-1 animate-pulse" />}
                    </>
                  ) : (
                    <span className="text-slate-500 italic block text-center mt-12 font-light">
                      Speak clearly into your mic. Your real-time transcript will stream here...
                    </span>
                  )}
                  <div ref={transcriptEndRef} />
                </div>
                
                <div className="text-[10px] text-slate-500 mt-3 text-center">
                  Tip: Grammar checker will clean up filler hesitations in feedback.
                </div>
              </div>

            </div>
          </motion.div>
        )}

        {/* PHASE 3: AI PROCESSING LOADER STATE */}
        {phase === 'PROCESSING' && (
          <motion.div
            key="processing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center text-center p-8 max-w-xl"
          >
            {/* Liquid Pulse Orb */}
            <div className="relative w-44 h-44 mb-8 flex items-center justify-center">
              <div className="absolute inset-0 bg-brand-purple/20 rounded-full blur-2xl animate-pulse-glow" />
              <div className="absolute w-36 h-36 border border-brand-purple/30 rounded-full animate-spin" style={{ animationDuration: '6s' }} />
              <div className="absolute w-28 h-28 border border-dashed border-brand-cyan/40 rounded-full animate-spin" style={{ animationDuration: '4s', animationDirection: 'reverse' }} />
              
              <div className="w-20 h-20 bg-gradient-to-tr from-brand-purple via-brand-pink to-brand-cyan rounded-full flex items-center justify-center shadow-[0_0_40px_rgba(139,92,246,0.6)]">
                <Sparkles className="w-10 h-10 text-white animate-pulse" />
              </div>
            </div>

            <h2 className="text-2xl font-bold font-display text-white mb-3">Analyzing Speech Performance</h2>
            <p className="text-slate-400 font-sans text-sm h-12 flex items-center justify-center font-medium max-w-md mx-auto">
              {loaderMessage}
            </p>

            <div className="w-64 h-1 bg-white/5 rounded-full overflow-hidden mt-6 border border-white/5">
              <motion.div 
                className="h-full bg-gradient-to-r from-brand-purple to-brand-cyan" 
                initial={{ width: "5%" }}
                animate={{ width: "95%" }}
                transition={{ duration: 15, ease: "easeOut" }}
              />
            </div>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
};
