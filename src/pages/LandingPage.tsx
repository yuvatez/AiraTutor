import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mic, BarChart2, MessageSquare, Clock, ArrowRight, Shield } from 'lucide-react';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  } as const;

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: 'spring', stiffness: 100, damping: 20 }
    }
  } as const;

  const featureCards = [
    {
      icon: <Clock className="w-6 h-6 text-brand-cyan" />,
      title: "Preparation Time",
      desc: "Get 1 minute to collect your thoughts, outline points, and build confidence before speaking."
    },
    {
      icon: <Mic className="w-6 h-6 text-brand-purple" />,
      title: "Active Practice",
      desc: "Record your answer for up to 5 minutes with a live, beautiful glass waveform visualizer."
    },
    {
      icon: <MessageSquare className="w-6 h-6 text-brand-pink" />,
      title: "Grammar & Vocabulary",
      desc: "Receive word-by-word spelling, grammar corrections, and synonyms to elevate your vocabulary."
    },
    {
      icon: <BarChart2 className="w-6 h-6 text-green-400" />,
      title: "Detailed Metrics",
      desc: "Check your speaking speed (WPM), confidence index, pronunciation tips, and filler words."
    }
  ];

  return (
    <div className="relative min-h-[calc(100vh-76px)] flex flex-col items-center justify-center px-4 overflow-hidden pt-12">
      {/* Background Ambient Glows */}
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] purple-glow rounded-full -translate-x-1/2 -translate-y-1/2 -z-10 animate-pulse-glow" />
      <div className="absolute bottom-1/4 right-1/4 w-[450px] h-[450px] pink-glow rounded-full translate-x-1/2 translate-y-1/2 -z-10 animate-float" />
      <div className="absolute top-1/2 left-2/3 w-[300px] h-[300px] cyan-glow rounded-full -z-10" />

      {/* Hero Section */}
      <motion.div 
        className="text-center max-w-4xl mx-auto z-10"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div 
          variants={itemVariants}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass-panel text-xs md:text-sm font-medium text-brand-cyan border-cyan-500/20 mb-6"
        >
          <Shield className="w-4 h-4 animate-pulse" />
          <span>Powered by Gemini 1.5 Flash Agent</span>
        </motion.div>

        <motion.h1 
          variants={itemVariants}
          className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent font-display leading-[1.1] mb-6"
        >
          Master spoken English <br className="hidden md:block" />
          with your <span className="bg-gradient-to-r from-brand-purple via-brand-pink to-brand-cyan bg-clip-text text-transparent">AI Language Tutor</span>
        </motion.h1>

        <motion.p 
          variants={itemVariants}
          className="text-base md:text-xl text-slate-400 max-w-2xl mx-auto mb-10 font-sans leading-relaxed"
        >
          Practice speaking on diverse, random IELTS and business topics. Receive instant, premium analytics on your pronunciation, vocabulary, grammar, and fluency in seconds.
        </motion.p>

        <motion.div variants={itemVariants} className="flex justify-center gap-4 mb-20">
          <button 
            onClick={() => navigate('/topics')}
            className="group relative inline-flex items-center justify-center gap-2 px-8 py-4 bg-gradient-to-r from-brand-purple to-brand-pink rounded-xl font-medium text-white shadow-[0_0_20px_rgba(139,92,246,0.3)] hover:shadow-[0_0_35px_rgba(139,92,246,0.5)] transition-all duration-300 transform hover:-translate-y-0.5"
          >
            <span>Start Practice Room</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </motion.div>

        {/* Feature Grid */}
        <motion.div 
          variants={itemVariants}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 text-left max-w-6xl mx-auto w-full px-4"
        >
          {featureCards.map((feat, idx) => (
            <div 
              key={idx}
              className="glass-card p-6 rounded-2xl flex flex-col h-full border border-white/5"
            >
              <div className="w-12 h-12 rounded-xl glass-panel border-white/10 flex items-center justify-center mb-5">
                {feat.icon}
              </div>
              <h3 className="text-lg font-semibold text-white font-display mb-2">{feat.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed font-sans mt-auto">{feat.desc}</p>
            </div>
          ))}
        </motion.div>
      </motion.div>

      {/* Footer info */}
      <div className="mt-24 py-8 border-t border-white/5 text-center text-xs text-slate-500 w-full max-w-6xl mx-auto">
        <p>© {new Date().getFullYear()} Aira Tutor AI. Crafted with premium Apple design aesthetics.</p>
      </div>
    </div>
  );
};
