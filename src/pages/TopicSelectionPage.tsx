import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Search, BookOpen, MessageSquare, Briefcase, Code, Compass, ArrowRight, Dices } from 'lucide-react';

interface Topic {
  id: string;
  text: string;
  category: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  timeLimit: string;
}

const TOPICS_DATA: Topic[] = [
  // IELTS Cue Cards
  { id: 'ielts-1', text: 'Describe a memorable journey you took.', category: 'IELTS Cue Cards', difficulty: 'Intermediate', timeLimit: '5 mins' },
  { id: 'ielts-2', text: 'Describe a person who has influenced you significantly.', category: 'IELTS Cue Cards', difficulty: 'Beginner', timeLimit: '5 mins' },
  { id: 'ielts-3', text: 'Describe a technology that has changed your daily life.', category: 'IELTS Cue Cards', difficulty: 'Intermediate', timeLimit: '5 mins' },
  { id: 'ielts-4', text: 'Describe a book you read recently that made you think.', category: 'IELTS Cue Cards', difficulty: 'Advanced', timeLimit: '5 mins' },
  { id: 'ielts-5', text: 'Describe a special gift you received and why it was memorable.', category: 'IELTS Cue Cards', difficulty: 'Beginner', timeLimit: '5 mins' },

  // Casual Conversation
  { id: 'casual-1', text: 'What are your favorite hobbies and why do you enjoy them?', category: 'Casual Conversation', difficulty: 'Beginner', timeLimit: '5 mins' },
  { id: 'casual-2', text: 'Discuss your favorite food and how it represents your culture.', category: 'Casual Conversation', difficulty: 'Beginner', timeLimit: '5 mins' },
  { id: 'casual-3', text: 'Talk about your views on social media\'s impact on teenagers.', category: 'Casual Conversation', difficulty: 'Intermediate', timeLimit: '5 mins' },
  { id: 'casual-4', text: 'Describe your typical weekend routine and how you unwind.', category: 'Casual Conversation', difficulty: 'Beginner', timeLimit: '5 mins' },
  { id: 'casual-5', text: 'Discuss the best movie or series you have watched this year.', category: 'Casual Conversation', difficulty: 'Intermediate', timeLimit: '5 mins' },

  // Business English
  { id: 'business-1', text: 'How do you handle disagreement or conflict in a professional team?', category: 'Business English', difficulty: 'Advanced', timeLimit: '5 mins' },
  { id: 'business-2', text: 'What are the key attributes of an effective leader in modern business?', category: 'Business English', difficulty: 'Advanced', timeLimit: '5 mins' },
  { id: 'business-3', text: 'Discuss the pros and cons of remote work vs. working in the office.', category: 'Business English', difficulty: 'Intermediate', timeLimit: '5 mins' },
  { id: 'business-4', text: 'How do you maintain a healthy work-life balance as a professional?', category: 'Business English', difficulty: 'Intermediate', timeLimit: '5 mins' },
  { id: 'business-5', text: 'Describe a time when you had to adapt to a major change at work.', category: 'Business English', difficulty: 'Advanced', timeLimit: '5 mins' },

  // Technical Interviews
  { id: 'tech-1', text: 'Explain the difference between synchronous and asynchronous programming.', category: 'Technical Interviews', difficulty: 'Advanced', timeLimit: '5 mins' },
  { id: 'tech-2', text: 'What is clean code and why is it important in software development?', category: 'Technical Interviews', difficulty: 'Intermediate', timeLimit: '5 mins' },
  { id: 'tech-3', text: 'How do you approach debugging a complex problem in your codebase?', category: 'Technical Interviews', difficulty: 'Advanced', timeLimit: '5 mins' },
  { id: 'tech-4', text: 'Describe your ideal development environment and engineering workflow.', category: 'Technical Interviews', difficulty: 'Intermediate', timeLimit: '5 mins' },
  { id: 'tech-5', text: 'Explain how Git branches work to a junior developer.', category: 'Technical Interviews', difficulty: 'Beginner', timeLimit: '5 mins' },

  // Storytelling
  { id: 'story-1', text: 'Tell a story about a time you got lost in a new city.', category: 'Storytelling', difficulty: 'Intermediate', timeLimit: '5 mins' },
  { id: 'story-2', text: 'Describe an unexpected surprise that turned into a great memory.', category: 'Storytelling', difficulty: 'Beginner', timeLimit: '5 mins' },
  { id: 'story-3', text: 'Share a tale about a lesson you learned the hard way in life.', category: 'Storytelling', difficulty: 'Intermediate', timeLimit: '5 mins' },
  { id: 'story-4', text: 'Tell a story about a challenge you overcame against all odds.', category: 'Storytelling', difficulty: 'Advanced', timeLimit: '5 mins' },
  { id: 'story-5', text: 'Describe an imaginary trip to Mars in the year 2050.', category: 'Storytelling', difficulty: 'Advanced', timeLimit: '5 mins' },
];

export const TopicSelectionPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  
  // Randomizer state
  const [isRandomizing, setIsRandomizing] = useState(false);
  const [randomizedTopic, setRandomizedTopic] = useState<Topic | null>(null);
  const [cyclingText, setCyclingText] = useState('Pick a Random Topic');

  const categories = ['All', 'IELTS Cue Cards', 'Casual Conversation', 'Business English', 'Technical Interviews', 'Storytelling'];

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'IELTS Cue Cards': return <BookOpen className="w-4 h-4" />;
      case 'Casual Conversation': return <MessageSquare className="w-4 h-4" />;
      case 'Business English': return <Briefcase className="w-4 h-4" />;
      case 'Technical Interviews': return <Code className="w-4 h-4" />;
      case 'Storytelling': return <Compass className="w-4 h-4" />;
      default: return <Sparkles className="w-4 h-4" />;
    }
  };

  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case 'Beginner': return 'bg-green-500/10 text-green-400 border-green-500/20';
      case 'Intermediate': return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
      case 'Advanced': return 'bg-red-500/10 text-red-400 border-red-500/20';
      default: return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  const filteredTopics = TOPICS_DATA.filter((topic) => {
    const matchesCategory = selectedCategory === 'All' || topic.category === selectedCategory;
    const matchesSearch = topic.text.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          topic.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleRandomize = () => {
    if (isRandomizing) return;
    setIsRandomizing(true);
    setRandomizedTopic(null);
    let counter = 0;
    const duration = 1800; // 1.8 seconds cycle
    const intervalTime = 60; // 60ms updates
    const totalSteps = duration / intervalTime;

    const interval = setInterval(() => {
      const tempTopic = TOPICS_DATA[Math.floor(Math.random() * TOPICS_DATA.length)];
      setCyclingText(tempTopic.text);
      counter++;

      if (counter >= totalSteps) {
        clearInterval(interval);
        const finalTopic = TOPICS_DATA[Math.floor(Math.random() * TOPICS_DATA.length)];
        setRandomizedTopic(finalTopic);
        setIsRandomizing(false);
      }
    }, intervalTime);
  };

  const navigateToPractice = (category: string, topicText: string) => {
    navigate(`/practice/${encodeURIComponent(category)}/${encodeURIComponent(topicText)}`);
  };

  return (
    <div className="min-h-[calc(100vh-76px)] px-4 py-8 max-w-7xl mx-auto w-full relative">
      <div className="absolute top-0 right-1/4 w-[300px] h-[300px] purple-glow rounded-full -z-10 animate-float" />
      <div className="absolute bottom-0 left-1/4 w-[300px] h-[300px] cyan-glow rounded-full -z-10" />

      {/* Page Header */}
      <div className="text-center mb-10">
        <h1 className="text-3xl md:text-5xl font-bold font-display tracking-tight text-white mb-3">
          Select a Speaking Topic
        </h1>
        <p className="text-slate-400 text-sm md:text-base max-w-xl mx-auto">
          Choose a speaking cue card or use our smart randomizer to challenge yourself under pressure.
        </p>
      </div>

      {/* Randomizer Card */}
      <div className="max-w-3xl mx-auto mb-12">
        <div className="glass-panel p-6 md:p-8 rounded-3xl border-white/10 relative overflow-hidden flex flex-col items-center justify-center text-center">
          <div className="absolute -right-16 -top-16 w-32 h-32 bg-brand-purple/20 rounded-full blur-xl pointer-events-none" />
          <div className="absolute -left-16 -bottom-16 w-32 h-32 bg-brand-cyan/20 rounded-full blur-xl pointer-events-none" />

          <Dices className={`w-12 h-12 mb-4 text-brand-purple ${isRandomizing ? 'animate-spin' : ''}`} />
          <h2 className="text-xl md:text-2xl font-bold font-display text-white mb-3">Can't decide? Roll the Dice</h2>

          <div className="w-full min-h-[70px] flex items-center justify-center px-4 py-3 rounded-2xl bg-white/5 border border-white/5 backdrop-blur-sm mb-6 max-w-2xl">
            <span className={`text-sm md:text-base font-medium font-sans ${isRandomizing ? 'text-brand-cyan animate-pulse' : 'text-slate-200'}`}>
              {isRandomizing ? cyclingText : randomizedTopic ? randomizedTopic.text : 'Click the button below to randomly select a topic...'}
            </span>
          </div>

          {!randomizedTopic && !isRandomizing ? (
            <button
              onClick={handleRandomize}
              className="px-6 py-3 bg-white/10 hover:bg-white/15 text-white font-medium rounded-xl border border-white/10 flex items-center gap-2 transition-all duration-300 transform hover:scale-[1.02]"
            >
              <span>Randomize Topic</span>
              <Sparkles className="w-4 h-4 text-brand-pink" />
            </button>
          ) : isRandomizing ? (
            <button disabled className="px-6 py-3 bg-white/5 text-slate-400 font-medium rounded-xl border border-white/5 flex items-center gap-2">
              <span>Selecting...</span>
            </button>
          ) : (
            <div className="flex gap-4 items-center">
              <button
                onClick={handleRandomize}
                className="px-5 py-3 bg-white/5 hover:bg-white/10 text-slate-300 font-medium rounded-xl border border-white/10 flex items-center gap-2 transition-all"
              >
                <span>Roll Again</span>
              </button>
              <button
                onClick={() => navigateToPractice(randomizedTopic!.category, randomizedTopic!.text)}
                className="px-6 py-3 bg-gradient-to-r from-brand-purple to-brand-pink text-white font-medium rounded-xl flex items-center gap-2 shadow-lg shadow-brand-purple/20 transition-all hover:shadow-brand-purple/40 hover:-translate-y-0.5"
              >
                <span>Select & Start Prep</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center mb-8 bg-white/5 p-4 rounded-2xl glass-panel border-white/5">
        {/* Categories filters */}
        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs md:text-sm font-medium border transition-all flex items-center gap-1.5 ${
                selectedCategory === cat
                  ? 'bg-brand-purple border-brand-purple text-white shadow-lg shadow-brand-purple/20'
                  : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
              }`}
            >
              {cat !== 'All' && getCategoryIcon(cat)}
              <span>{cat}</span>
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search topics..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full py-2.5 pl-10 pr-4 text-xs md:text-sm glass-input rounded-xl focus:ring-1 focus:ring-brand-purple/30"
          />
        </div>
      </div>

      {/* Topics Grid */}
      <motion.div 
        layout
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        <AnimatePresence mode="popLayout">
          {filteredTopics.map((topic) => (
            <motion.div
              layout
              key={topic.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.2 }}
              onClick={() => navigateToPractice(topic.category, topic.text)}
              className="glass-card p-6 rounded-2xl border border-white/5 flex flex-col h-56 cursor-pointer group"
            >
              <div className="flex justify-between items-center mb-4">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  {getCategoryIcon(topic.category)}
                  {topic.category}
                </span>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${getDifficultyColor(topic.difficulty)}`}>
                  {topic.difficulty}
                </span>
              </div>

              <p className="text-slate-100 font-medium font-sans text-sm md:text-base leading-relaxed mb-6 group-hover:text-brand-cyan transition-colors flex-grow">
                "{topic.text}"
              </p>

              <div className="flex items-center justify-between border-t border-white/5 pt-4 mt-auto">
                <span className="text-xs text-slate-500 flex items-center gap-1.5">
                  Limit: <strong className="text-slate-400">{topic.timeLimit}</strong>
                </span>
                <span className="text-xs text-brand-purple font-semibold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                  Practice Now
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {filteredTopics.length === 0 && (
          <div className="col-span-full text-center py-20">
            <Compass className="w-10 h-10 mx-auto text-slate-600 mb-3" />
            <p className="text-slate-400 font-sans text-base">No topics found matching your filters.</p>
          </div>
        )}
      </motion.div>
    </div>
  );
};
