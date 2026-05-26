import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Award, CheckCircle, AlertTriangle, Lightbulb, ArrowLeft, 
  RotateCcw, Sparkles, Volume2, HelpCircle, Activity, 
  BookOpen, ThumbsUp, ChevronRight, Play, Square 
} from 'lucide-react';
import { usePractice } from '../context/PracticeContext';
import toast from 'react-hot-toast';

export const FeedbackPage: React.FC = () => {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();
  const { sessions } = usePractice();
  
  const session = sessions.find((s) => s.id === sessionId);
  const [activeTab, setActiveTab] = useState<'comparison' | 'rephrase'>('comparison');
  const [isPlayingSpeech, setIsPlayingSpeech] = useState(false);
  const speechUtteranceRef = React.useRef<SpeechSynthesisUtterance | null>(null);

  if (!session) {
    return (
      <div className="max-w-2xl mx-auto py-16 text-center px-4">
        <HelpCircle className="w-16 h-16 text-slate-600 mx-auto mb-4" />
        <h2 className="text-2xl font-bold font-display text-white mb-2">Session Not Found</h2>
        <p className="text-slate-400 font-sans mb-6">
          We could not find the practice session you are looking for. It may have been deleted.
        </p>
        <button onClick={() => navigate('/dashboard')} className="px-6 py-2.5 bg-brand-purple rounded-xl text-white font-medium">
          Go to Dashboard
        </button>
      </div>
    );
  }

  const { duration, transcript, feedback } = session;

  const scoreMetrics = [
    { label: 'Grammar', value: feedback.grammarScore, color: 'from-brand-purple to-purple-600 bg-brand-purple/10' },
    { label: 'Vocabulary', value: feedback.vocabularyScore, color: 'from-brand-pink to-pink-600 bg-brand-pink/10' },
    { label: 'Fluency', value: feedback.fluencyScore, color: 'from-brand-cyan to-cyan-600 bg-brand-cyan/10' },
    { label: 'Pronunciation', value: feedback.pronunciationScore, color: 'from-blue-500 to-indigo-600 bg-blue-500/10' },
    { label: 'Topic Relevance', value: feedback.relevanceScore, color: 'from-green-500 to-emerald-600 bg-green-500/10' },
    { label: 'Confidence Index', value: feedback.confidenceScore, color: 'from-amber-500 to-orange-600 bg-amber-500/10' },
  ];

  // Helper to format session length
  const formatDuration = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return mins > 0 ? `${mins}m ${remainingSecs}s` : `${remainingSecs} seconds`;
  };

  // Speaks the professional rephrased version aloud using Web Speech API
  const handleToggleTTS = () => {
    if (isPlayingSpeech) {
      window.speechSynthesis.cancel();
      setIsPlayingSpeech(false);
      return;
    }

    const textToSpeak = feedback.improvedVersion;
    if (!textToSpeak) {
      toast.error('No AI rephrased text available to play.');
      return;
    }

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    // Use an elegant English voice if available
    const voices = window.speechSynthesis.getVoices();
    const englishVoice = voices.find(v => v.lang.includes('en-GB') || v.lang.includes('en-US'));
    if (englishVoice) {
      utterance.voice = englishVoice;
    }
    
    utterance.rate = 0.95; // Slightly slower, highly articulate speech pacing

    utterance.onend = () => {
      setIsPlayingSpeech(false);
    };

    utterance.onerror = () => {
      setIsPlayingSpeech(false);
      toast.error('Text-to-speech error occurred.');
    };

    speechUtteranceRef.current = utterance;
    setIsPlayingSpeech(true);
    window.speechSynthesis.speak(utterance);
    toast.success('Reading model response aloud...');
  };

  // React cleanup for Speech Synthesis
  React.useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  return (
    <div className="min-h-[calc(100vh-76px)] px-4 py-8 max-w-7xl mx-auto w-full relative">
      <div className="absolute top-10 left-10 w-[350px] h-[350px] purple-glow rounded-full -z-10 animate-float" />
      <div className="absolute bottom-10 right-10 w-[300px] h-[300px] cyan-glow rounded-full -z-10" />

      {/* Navigation and Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <button
          onClick={() => navigate('/dashboard')}
          className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition group w-fit"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span>Back to History Dashboard</span>
        </button>

        <button
          onClick={() => navigate('/topics')}
          className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-xl border border-white/5 text-xs font-semibold transition"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Practice Another Topic</span>
        </button>
      </div>

      {/* Main Results Hero */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
        
        {/* Score Ring Card (1/3 cols) */}
        <div className="glass-panel p-8 rounded-3xl border-white/10 flex flex-col items-center justify-center text-center relative overflow-hidden h-[380px]">
          <div className="absolute -right-16 -top-16 w-32 h-32 bg-brand-purple/20 rounded-full blur-xl pointer-events-none" />
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-6">Overall Speaking Score</span>

          {/* Radial score circle */}
          <div className="relative w-44 h-44 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="88"
                cy="88"
                r="78"
                className="stroke-white/5"
                strokeWidth="8"
                fill="transparent"
              />
              <circle
                cx="88"
                cy="88"
                r="78"
                className="stroke-brand-purple"
                strokeWidth="8"
                fill="transparent"
                strokeDasharray={490}
                strokeDashoffset={490 - (490 * feedback.overallScore) / 100}
                strokeLinecap="round"
                style={{ transition: 'stroke-dashoffset 2s cubic-bezier(0.16, 1, 0.3, 1)' }}
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-6xl font-bold font-display text-white tracking-tighter">
                {feedback.overallScore}
              </span>
              <span className="text-xs font-semibold text-brand-cyan uppercase tracking-wider mt-1">Band ~{Math.round(feedback.overallScore / 11 * 10) / 10}</span>
            </div>
          </div>

          <div className="mt-8 flex gap-6 text-center text-xs">
            <div>
              <p className="text-slate-500 uppercase tracking-wide font-semibold mb-0.5">Duration</p>
              <p className="text-slate-200 font-bold font-sans">{formatDuration(duration)}</p>
            </div>
            <div className="w-px bg-white/10" />
            <div>
              <p className="text-slate-500 uppercase tracking-wide font-semibold mb-0.5">Pace</p>
              <p className="text-slate-200 font-bold font-sans">{feedback.wpm} WPM</p>
            </div>
            <div className="w-px bg-white/10" />
            <div>
              <p className="text-slate-500 uppercase tracking-wide font-semibold mb-0.5">Fillers</p>
              <p className="text-slate-200 font-bold font-sans">
                {Object.values(feedback.fillerWordsCount).reduce((a, b) => a + b, 0)} count
              </p>
            </div>
          </div>
        </div>

        {/* Detailed Metrics Breakdown (2/3 cols) */}
        <div className="lg:col-span-2 glass-panel p-8 rounded-3xl border-white/10 h-[380px] flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold font-display text-white mb-2 flex items-center gap-2">
              <Award className="w-5 h-5 text-brand-purple" />
              Speaking Dimensions Analysis
            </h3>
            <p className="text-xs text-slate-400 mb-6">
              AI generated metrics mapped to IELTS rubrics (Grammar, Vocabulary, Pronunciation, and Fluency coherence).
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
            {scoreMetrics.map((metric, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-slate-300 font-sans">{metric.label}</span>
                  <span className="text-white font-bold">{metric.value}%</span>
                </div>
                <div className="h-2 bg-white/5 rounded-full overflow-hidden border border-white/5">
                  <motion.div
                    className={`h-full bg-gradient-to-r ${metric.color.split(' ')[0]} ${metric.color.split(' ')[1]}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${metric.value}%` }}
                    transition={{ duration: 1.5, delay: idx * 0.1, ease: 'easeOut' }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="text-[11px] text-slate-500 font-sans border-t border-white/5 pt-4 mt-6">
            Scores are relative recommendations based on lexical breadth, pacing regularity, and syntactical accuracy.
          </div>
        </div>

      </div>

      {/* Filler Words Panel */}
      <div className="glass-panel p-6 rounded-3xl border-white/10 mb-10">
        <h3 className="text-md font-bold font-display text-white mb-4 flex items-center gap-2">
          <Activity className="w-5 h-5 text-brand-cyan" />
          Hesitation & Filler Words Tracked
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          {Object.entries(feedback.fillerWordsCount).map(([word, count]) => (
            <div key={word} className="glass-card p-4 rounded-xl border border-white/5 text-center flex flex-col items-center justify-center">
              <span className="text-xs font-semibold text-slate-400 capitalize mb-1">
                {word === 'youKnow' ? 'You Know' : word}
              </span>
              <span className={`text-2xl font-bold font-display ${count > 2 ? 'text-amber-400 animate-pulse' : count > 0 ? 'text-slate-200' : 'text-slate-500'}`}>
                {count}
              </span>
              <span className="text-[10px] text-slate-500 mt-1">occurrences</span>
            </div>
          ))}
        </div>
      </div>

      {/* Transcript Comparison vs Professional Rephrase */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
        
        {/* Left 2 Cols: Transcript / Corrections Panel */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-3xl border-white/10 flex flex-col min-h-[460px]">
          {/* Custom Tabs */}
          <div className="flex border-b border-white/10 mb-6">
            <button
              onClick={() => setActiveTab('comparison')}
              className={`pb-3 px-4 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 ${
                activeTab === 'comparison'
                  ? 'border-brand-purple text-white'
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              <CheckCircle className="w-4 h-4 text-brand-purple" />
              Grammar Error Spotter
            </button>
            <button
              onClick={() => setActiveTab('rephrase')}
              className={`pb-3 px-4 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 ${
                activeTab === 'rephrase'
                  ? 'border-brand-pink text-white'
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              <Sparkles className="w-4 h-4 text-brand-pink" />
              Band 9 Model Answer
            </button>
          </div>

          <div className="flex-grow flex flex-col">
            {activeTab === 'comparison' ? (
              <div className="space-y-6 flex-grow">
                {feedback.grammarCorrections.length > 0 ? (
                  feedback.grammarCorrections.map((corr, idx) => (
                    <div key={idx} className="glass-card p-4 rounded-xl border border-white/5 space-y-3">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="p-3 bg-red-950/15 border border-red-500/15 rounded-lg text-sm">
                          <span className="text-[10px] font-bold text-red-400 uppercase tracking-wider block mb-1">What you said:</span>
                          <p className="text-red-200 line-through">"{corr.original}"</p>
                        </div>
                        <div className="p-3 bg-emerald-950/15 border border-emerald-500/15 rounded-lg text-sm">
                          <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block mb-1">Corrected Form:</span>
                          <p className="text-emerald-200 font-medium">"{corr.corrected}"</p>
                        </div>
                      </div>
                      <div className="text-xs text-slate-400 flex items-start gap-1.5 pt-1.5 border-t border-white/5">
                        <Lightbulb className="w-3.5 h-3.5 text-brand-cyan shrink-0 mt-0.5" />
                        <span><strong>Grammar Guide:</strong> {corr.explanation}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-20 bg-black/10 rounded-2xl border border-dashed border-white/5">
                    <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-3 animate-bounce" />
                    <h4 className="text-base font-bold text-white mb-1">Exceptional Grammar!</h4>
                    <p className="text-xs text-slate-400 max-w-sm mx-auto">
                      Our evaluation detected zero major grammatical structural errors in your transcript. Excellent work.
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col flex-grow">
                <div className="flex items-center justify-between mb-4 bg-white/5 p-3 rounded-xl border border-white/5">
                  <div className="flex items-center gap-2">
                    <Volume2 className="w-4 h-4 text-brand-pink animate-pulse" />
                    <span className="text-xs font-semibold text-slate-300">Listen & Shadow Practice</span>
                  </div>
                  
                  <button
                    onClick={handleToggleTTS}
                    className={`px-4.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 shadow ${
                      isPlayingSpeech 
                        ? 'bg-red-600/15 border border-red-500/20 text-red-400 hover:bg-red-600/25'
                        : 'bg-brand-pink text-white hover:bg-pink-600 hover:-translate-y-0.5'
                    }`}
                  >
                    {isPlayingSpeech ? (
                      <>
                        <Square className="w-3 h-3 fill-current" />
                        <span>Stop Voice</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3 h-3 fill-current" />
                        <span>Speak Model Answer</span>
                      </>
                    )}
                  </button>
                </div>
                
                <div className="flex-grow p-5 bg-black/10 border border-white/5 rounded-2xl text-sm md:text-base leading-relaxed text-slate-200 font-sans italic">
                  "{feedback.improvedVersion}"
                </div>

                <div className="mt-4 p-3 bg-brand-purple/5 border border-brand-purple/10 rounded-xl text-xs text-slate-400">
                  ⚡ <strong>Tip:</strong> Re-run this topic and practice "shadowing" (speaking along synchronously) with this model text to learn natural vocabulary transitions.
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right 1 Col: Vocabulary upgrades and lexical suggestions */}
        <div className="glass-panel p-6 rounded-3xl border-white/10 flex flex-col h-[460px]">
          <h3 className="text-md font-bold font-display text-white mb-4 flex items-center gap-2 border-b border-white/5 pb-3">
            <BookOpen className="w-5 h-5 text-brand-pink" />
            Lexical Upgrade Recommendations
          </h3>
          
          <div className="space-y-4 overflow-y-auto flex-grow pr-1 max-h-[360px]">
            {feedback.vocabularySuggestions.map((vocab, idx) => (
              <div key={idx} className="p-3 bg-white/5 rounded-xl border border-white/5 space-y-1.5">
                <div className="flex items-center flex-wrap gap-2 text-xs">
                  <span className="px-2 py-0.5 rounded bg-red-500/10 text-red-400 border border-red-500/20 line-through">
                    {vocab.original}
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                  <span className="px-2 py-0.5 rounded bg-brand-cyan/15 text-brand-cyan border border-brand-cyan/20 font-bold">
                    {vocab.improved}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 font-sans leading-relaxed">
                  {vocab.explanation}
                </p>
              </div>
            ))}
            {feedback.vocabularySuggestions.length === 0 && (
              <p className="text-xs text-slate-500 text-center italic mt-20">No specific vocabulary upgrades suggested.</p>
            )}
          </div>
        </div>

      </div>

      {/* Strengths, Weaknesses, and Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        
        {/* Strengths */}
        <div className="glass-panel p-6 rounded-3xl border-white/10">
          <h3 className="text-md font-bold font-display text-white mb-4 flex items-center gap-2 text-emerald-400">
            <ThumbsUp className="w-4 h-4" />
            Key Strengths
          </h3>
          <ul className="space-y-2.5 text-xs text-slate-300 font-sans list-disc list-inside">
            {feedback.strengths.map((str, idx) => (
              <li key={idx} className="leading-relaxed">{str}</li>
            ))}
          </ul>
        </div>

        {/* Weaknesses */}
        <div className="glass-panel p-6 rounded-3xl border-white/10">
          <h3 className="text-md font-bold font-display text-white mb-4 flex items-center gap-2 text-red-400">
            <AlertTriangle className="w-4 h-4" />
            Core Weaknesses
          </h3>
          <ul className="space-y-2.5 text-xs text-slate-300 font-sans list-disc list-inside">
            {feedback.weaknesses.map((weak, idx) => (
              <li key={idx} className="leading-relaxed">{weak}</li>
            ))}
          </ul>
        </div>

        {/* Action Items */}
        <div className="glass-panel p-6 rounded-3xl border-white/10">
          <h3 className="text-md font-bold font-display text-white mb-4 flex items-center gap-2 text-brand-cyan">
            <Lightbulb className="w-4 h-4" />
            Improvement Recommendations
          </h3>
          <ul className="space-y-2.5 text-xs text-slate-300 font-sans list-disc list-inside">
            {feedback.suggestions.map((sug, idx) => (
              <li key={idx} className="leading-relaxed">{sug}</li>
            ))}
          </ul>
        </div>

      </div>

      {/* Raw Transcript View accordion just in case */}
      <div className="glass-panel p-6 rounded-3xl border-white/10">
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">Your Full Recorded Transcript</span>
        <p className="text-xs text-slate-300 leading-relaxed font-sans italic bg-black/10 p-4 rounded-xl border border-white/5">
          "{transcript}"
        </p>
      </div>

    </div>
  );
};
