import React, { useState, useEffect, useCallback, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import LandingPage from './screens/LandingPage';
import LoginPage from './screens/LoginPage';
import HomePage from './screens/HomePage';
import PracticePage from './screens/PracticePage';
import ResultsPage from './screens/ResultsPage';
import SettingsPage from './screens/SettingsPage';
import HistoryPage from './screens/HistoryPage';
import AccentTrainingPage from './screens/AccentTrainingPage';
import Sidebar from './components/Sidebar';

// For mobile emulators, use 10.0.2.2 to access the host machine's localhost
const WS_BASE = import.meta.env.VITE_WS_BASE_URL || 'ws://localhost:8000';
const DEFAULT_LANGUAGE = 'en-US';

function App() {
  const [page, setPage] = useState('landing');
  const [user, setUser] = useState(null);

  const [activeTab, setActiveTab] = useState('dashboard');

  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  const [mode, setMode] = useState('free');
  const [language, setLanguage] = useState(DEFAULT_LANGUAGE);
  const [targetText, setTargetText] = useState('');

  const [transcript, setTranscript] = useState('');
  const [score, setScore] = useState(null);
  const [audioScore, setAudioScore] = useState(null);
  const [lipScore, setLipScore] = useState(null);
  const [grade, setGrade] = useState(null);
  const [pronunciation, setPronunciation] = useState('Waiting...');
  const [accent, setAccent] = useState('Waiting...');
  const [lipStatus, setLipStatus] = useState('Waiting...');
  const [feedback, setFeedback] = useState([]);
  const lastSpokenRef = useRef("");
  const hasWarnedSilenceRef = useRef(false);
  const cumulativeTranscriptRef = useRef("");

  useEffect(() => {
    const stored = window.localStorage.getItem('lipSyncUser');
    if (stored) {
      const parsed = JSON.parse(stored);
      setUser(parsed);
      setLanguage(parsed.language || DEFAULT_LANGUAGE);
      setPage('main');
    }
  }, []);

  useEffect(() => {
    if (!user) return;

    let ws = null;
    let reconnectTimer = null;
    let isMounted = true;

    const connect = () => {
      if (!isMounted) return;
      try {
        ws = new WebSocket(`${WS_BASE}/ws/analyze`);

        ws.onopen = () => {
          if (!isMounted) return;
          setIsConnected(true);
          setSocket(ws);
          if (reconnectTimer) { clearTimeout(reconnectTimer); reconnectTimer = null; }
        };

        ws.onmessage = (event) => {
          if (!isMounted) return;
          try {
            const data = JSON.parse(event.data);
            if (data.type === 'result') {
                const isPlaceholder = (val) => 
                  !val || val.includes('Waiting') || val.includes('Scanning') || val.includes('Checking') || val.includes('Unknown');

                if (data.pronunciation) {
                  setPronunciation(prev => (!isPlaceholder(data.pronunciation) || isPlaceholder(prev)) ? data.pronunciation : prev);
                }
                if (data.accent) {
                  setAccent(prev => (!isPlaceholder(data.accent) || isPlaceholder(prev)) ? data.accent : prev);
                }
                if (data.lip_analysis) {
                  setLipStatus(prev => (!isPlaceholder(data.lip_analysis) || isPlaceholder(prev)) ? data.lip_analysis : prev);
                }
                if (data.score !== undefined) {
                  console.log("DEBUG: Received Score =", data.score);
                  setScore(data.score);
                }
                if (data.grade !== undefined) setGrade(data.grade);
                if (data.audio_score_val !== undefined) setAudioScore(data.audio_score_val);
                if (data.lip_score_val !== undefined) setLipScore(data.lip_score_val);

                if (data.transcript && data.transcript.trim().length > 0) {
                  setTranscript(data.transcript);
                  cumulativeTranscriptRef.current = data.transcript;
                }
            }

            if (data.feedback) {
              if (data.feedback.length > 0 && data.feedback[0] !== 'Processing audio...') {
                const newMsg = data.feedback[0];
                const isSilenceWarning = newMsg.toLowerCase().includes("please record") || newMsg.toLowerCase().includes("no audio");

                if (newMsg !== lastSpokenRef.current) {
                  if (!isSilenceWarning || !hasWarnedSilenceRef.current) {
                    lastSpokenRef.current = newMsg;
                    if (isSilenceWarning) {
                      hasWarnedSilenceRef.current = true;
                    }
                  }
                }
              }
              setFeedback((prev) => {
                const filteredPrev = prev.filter((item) => item !== 'Processing audio...');
                if (data.feedback.length === 0) return filteredPrev;
                const unique = data.feedback.filter((item) => !filteredPrev.includes(item));
                return [...unique, ...filteredPrev].slice(0, 3);
              });
            }
          } catch (e) {
            console.error(e);
          }
        };

        ws.onclose = () => {
          if (!isMounted) return;
          setIsConnected(false);
          setSocket(null);
          // Auto-reconnect after 3 seconds
          reconnectTimer = setTimeout(() => { if (isMounted) connect(); }, 3000);
        };

        ws.onerror = () => {
          ws.close();
        };

      } catch (e) {
        // Retry after 3s if WebSocket constructor fails
        reconnectTimer = setTimeout(() => { if (isMounted) connect(); }, 3000);
      }
    };

    connect();

    return () => {
      isMounted = false;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (ws) { ws.onclose = null; ws.close(); }
      setSocket(null);
      setIsConnected(false);
    };
  }, [user]);

  const handleLogin = (userInfo) => {
    setUser(userInfo);
    setLanguage(userInfo.language || DEFAULT_LANGUAGE);
    window.localStorage.setItem('lipSyncUser', JSON.stringify(userInfo));
    setPage('main');
  };

  const handleLogout = () => {
    window.localStorage.removeItem('lipSyncUser');
    setUser(null);
    setPage('landing');
    setActiveTab('dashboard');
  };

  const handleLanguageChange = (lang) => {
    setLanguage(lang);
    setUser((prev) => {
      const next = { ...prev, language: lang };
      window.localStorage.setItem('lipSyncUser', JSON.stringify(next));
      return next;
    });
  };

  const handleAudioData = useCallback(
    (base64Audio, lipDataBuffer) => {
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(
          JSON.stringify({
            audio: base64Audio,
            mode,
            target_text: targetText,
            lip_data_buffer: lipDataBuffer || [],
            language,
          })
        );
      }
    },
    [socket, mode, targetText, language]
  );

  const handleLipData = useCallback(
    (lipData) => {
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({ lip_data: lipData }));
      }
    },
    [socket]
  );

  const handleTabChange = useCallback((tab) => {
    setActiveTab(tab);
    if (tab === 'practice') {
      hasWarnedSilenceRef.current = false;
      lastSpokenRef.current = "";
      setFeedback([]);
    }
  }, []);

  return (
    <div className="bg-gradient-to-br from-[#EFF6FF] to-[#DBEAFE] text-[#1E3A8A] min-h-screen">
      <div className="container mx-auto px-4 py-4">
        {page === 'landing' && <LandingPage onStart={() => setPage('login')} />}
        {page === 'login' && <LoginPage onLogin={handleLogin} defaultLanguage={language} />}

        {page === 'main' && (
          <div className="flex min-h-[90vh] gap-6">
            <Sidebar activeTab={activeTab} onSelect={handleTabChange} onLogout={handleLogout} />

            <main className="flex-1">
              <div className="space-y-6">
                <div className="flex flex-col md:flex-row items-baseline justify-between gap-6 mb-4">
                  <div className="fade-in">
                    <h1 className="text-3xl md:text-4xl font-black gradient-text tracking-tight animate-tighten">Welcome back, <span className="lowercase">{user?.name || 'learner'}.</span></h1>
                    <div className="flex items-center gap-2 mt-2">
                       <Sparkles size={16} className="text-[#2563EB]" />
                       <p className="text-base font-bold text-[#1D4ED8] opacity-90">
                          AI Coach is ready.
                       </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-3 lg:hidden">
                  <div className="rounded-2xl bg-white/5 p-4 shadow-inner">
                    <div className="flex flex-wrap gap-2">
                      {['dashboard', 'practice', 'history', 'results', 'settings'].map((tab) => {
                        const labelMap = {
                          dashboard: 'Dashboard',
                          practice: 'Practice',
                          history: 'History',
                          results: 'Results',
                          settings: 'Settings',
                        };
                        return (
                          <button
                            key={tab}
                            onClick={() => handleTabChange(tab)}
                            className={`rounded-full px-3 py-2 text-xs font-semibold transition ${
                              activeTab === tab
                                ? 'text-white'
                                : 'bg-white/10 text-slate-200 hover:bg-white/15'
                            }`}
                            style={activeTab === tab ? { background: 'linear-gradient(135deg,#2563EB,#3B82F6,#60A5FA)', boxShadow: '0 4px 14px rgba(37,99,235,0.40)' } : {}}
                          >
                            {labelMap[tab]}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <AnimatePresence mode="wait">
                  {activeTab === 'dashboard' && (
                    <motion.div
                      key="dashboard"
                      initial={{ opacity: 0, scale: 0.98, y: 15 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.98, y: -15 }}
                      transition={{ duration: 0.4, ease: "easeOut" }}
                    >
                      <HomePage
                        user={user}
                        language={language}
                        isConnected={isConnected}
                        onLanguageChange={handleLanguageChange}
                        onSwitchTab={handleTabChange}
                      />
                    </motion.div>
                  )}

                  {activeTab === 'practice' && (
                    <motion.div
                      key="practice"
                      initial={{ opacity: 0, scale: 0.98, y: 15 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.98, y: -15 }}
                      transition={{ duration: 0.4, ease: "easeOut" }}
                    >
                      <PracticePage
                        mode={mode}
                        setMode={setMode}
                        targetText={targetText}
                        setTargetText={setTargetText}
                        language={language}
                        onAudioData={handleAudioData}
                        onLipData={handleLipData}
                        onStop={() => {
                          if (score > 0) {
                            const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
                            console.log("Saving history with transcript:", cumulativeTranscriptRef.current);
                            fetch(`${apiBaseUrl}/api/save-history`, {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({
                                score: score || 0,
                                mode: mode,
                                feedback: feedback || [],
                                audio_score: audioScore || 0,
                                lip_score: lipScore || 0,
                                transcript: cumulativeTranscriptRef.current || transcript || "",
                                language: language
                              })
                            }).then(r => r.json()).then(d => console.log("Save Response:", d)).catch(console.error);
                          }
                          setActiveTab('results');
                        }}
                        onStart={() => {
                          hasWarnedSilenceRef.current = false;
                          lastSpokenRef.current = "";
                          setPronunciation('Waiting...');
                          setAccent('Scanning...');
                          setLipStatus('Scanning...');
                          setScore(null);
                          setAudioScore(null);
                          setLipScore(null);
                          setGrade(null);
                          setTranscript('');
                          cumulativeTranscriptRef.current = '';
                          setFeedback([]);
                        }}
                        transcript={transcript}
                        score={score}
                      />
                    </motion.div>
                  )}

                  {activeTab === 'accent_vault' && (
                    <motion.div
                      key="accent_vault"
                      initial={{ opacity: 0, scale: 0.98, y: 15 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.98, y: -15 }}
                      transition={{ duration: 0.4, ease: "easeOut" }}
                    >
                      <AccentTrainingPage />
                    </motion.div>
                  )}

                  {activeTab === 'history' && (
                    <motion.div
                      key="history"
                      initial={{ opacity: 0, scale: 0.98, y: 15 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.98, y: -15 }}
                      transition={{ duration: 0.4, ease: "easeOut" }}
                    >
                      <HistoryPage />
                    </motion.div>
                  )}

                  {activeTab === 'results' && (
                    <motion.div
                      key="results"
                      initial={{ opacity: 0, scale: 0.98, y: 15 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.98, y: -15 }}
                      transition={{ duration: 0.4, ease: "easeOut" }}
                    >
                        <ResultsPage
                          pronunciation={pronunciation}
                          lipStatus={lipStatus}
                          accent={accent}
                          feedback={feedback}
                          transcript={transcript}
                          score={score}
                          audioScore={audioScore}
                          lipScore={lipScore}
                          grade={grade}
                          user={user}
                        />
                    </motion.div>
                  )}

                  {activeTab === 'settings' && (
                    <motion.div
                      key="settings"
                      initial={{ opacity: 0, scale: 0.98, y: 15 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.98, y: -15 }}
                      transition={{ duration: 0.4, ease: "easeOut" }}
                    >
                      <SettingsPage 
                        language={language}
                        onLanguageChange={handleLanguageChange}
                        isConnected={isConnected}
                        user={user}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </main>
          </div>
        )}
      </div>
    </div>
  );
}
export default App;
