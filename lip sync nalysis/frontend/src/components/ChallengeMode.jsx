import React, { useState, useEffect } from 'react';
import { Shuffle, Mic, Volume2, Sparkles } from 'lucide-react';

const CHALLENGES = [
    "She sells seashells by the seashore",
    "How much wood would a woodchuck chuck",
    "Peter Piper picked a peck of pickled peppers",
    "Red lorry yellow lorry",
    "Unique New York",
    "Toy boat toy boat toy boat",
    "Betty Botter bought some butter",
    "Six slippery snails slid slowly seaward",
    "The sixth sick sheik's sixth sheep's sick",
    "I scream, you scream, we all scream for ice cream",
    "Fred fed Ted bread, and Ted fed Fred bread",
    "A proper copper coffee pot",
    "Which witch is which?",
    "Thieves seize the cheese",
    "Rubber baby buggy bumpers"
];

const ChallengeMode = ({ onTargetChange, transcript, score }) => {
    const [currentChallenge, setCurrentChallenge] = useState(CHALLENGES[0]);

    const getNewChallenge = () => {
        const random = CHALLENGES[Math.floor(Math.random() * CHALLENGES.length)];
        setCurrentChallenge(random);
        onTargetChange(random);
    };

    useEffect(() => {
        const random = CHALLENGES[Math.floor(Math.random() * CHALLENGES.length)];
        setCurrentChallenge(random);
        onTargetChange(random);
    }, []);

    const speakChallenge = () => {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(currentChallenge);
            utterance.rate = 0.9;
            window.speechSynthesis.speak(utterance);
        }
    }

    // Highlight matching words
    const renderChallengeText = () => {
        if (!transcript) return <span className="text-[#1E3A8A]">{currentChallenge}</span>;

        const cleanTranscript = transcript.toLowerCase().replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, "");
        const targetWords = currentChallenge.split(' ');
        const spokenWords = cleanTranscript.split(' ');

        return targetWords.map((word, index) => {
            const cleanWord = word.toLowerCase().replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, "");
            const isMatch = spokenWords.includes(cleanWord);
            return (
                <span key={index} className={`mx-1 inline-block transition-all duration-300 ${isMatch ? 'text-[#059669] font-black scale-105' : 'text-[#1E3A8A] opacity-30 font-bold'}`}>
                    {word}
                </span>
            );
        });
    };

    return (
        <div className="glass rounded-3xl p-8 border-white shadow-xl mb-8 bg-white/40 ring-1 ring-white/50">
            <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-[#2563EB]/10 rounded-xl">
                        <Sparkles size={20} className="text-[#2563EB]" />
                    </div>
                    <h2 className="text-xl font-black gradient-text">
                        Tongue Twister Challenge
                    </h2>
                </div>
                <div className="flex gap-3">
                    <button 
                        onClick={speakChallenge} 
                        className="p-3 bg-white/80 hover:bg-white rounded-2xl text-[#2563EB] shadow-sm border border-[#BFDBFE] transition-all hover:scale-110 active:scale-95" 
                        title="Listen"
                    >
                        <Volume2 size={20} />
                    </button>
                    <button 
                        onClick={getNewChallenge} 
                        className="flex items-center gap-2 px-5 py-3 btn-primary text-sm font-bold transition-all"
                    >
                        <Shuffle size={18} /> Shuffle
                    </button>
                </div>
            </div>

            <div className="text-center py-10 px-4 rounded-2xl bg-white/30 border border-white/50 shadow-inner">
                <p className="text-2xl md:text-4xl font-black mb-8 leading-relaxed tracking-tight">
                    {renderChallengeText()}
                </p>

                {score !== null && score !== undefined && score > 0 && (
                    <div className="inline-flex items-center gap-2 px-6 py-2 rounded-full font-black text-sm shadow-lg animate-bounce"
                         style={{ 
                             background: score > 80 ? 'linear-gradient(135deg, #10B981, #059669)' : 'linear-gradient(135deg, #F59E0B, #D97706)',
                             color: 'white'
                         }}>
                        <Mic size={14} /> Accuracy: {score}%
                    </div>
                )}
            </div>

            <p className="text-center text-[#1D4ED8] text-sm font-bold mt-6 opacity-80 backdrop-blur-sm px-4 py-2 rounded-full border border-white/30 inline-block mx-auto w-full">
                Tap 'Start Practice' and read the phrase above clearly.
            </p>
        </div>
    );
};

export default ChallengeMode;
