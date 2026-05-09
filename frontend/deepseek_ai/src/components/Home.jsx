import React, { useState, useEffect } from "react";
import Sidebar from "./Sidebar.jsx";
import Prompt from "./Prompt.jsx";
import Settings from "./Settings.jsx";
import { Menu, X, Sun, Moon } from "lucide-react";

function Home() {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "dark");
    const [sessions, setSessions] = useState(() => {
        const stored = localStorage.getItem("chat_sessions");
        return stored ? JSON.parse(stored) : [{ id: Date.now(), title: "New Chat", history: [] }];
    });
    const [currentSessionId, setCurrentSessionId] = useState(sessions[0].id);
    const [currentView, setCurrentView] = useState("chat");
    const [accentColor, setAccentColor] = useState(() => localStorage.getItem("accent_color") || "37, 99, 235");
    const [artifact, setArtifact] = useState(null); // { title: string, content: string, language: string }

    // Theme Management
    useEffect(() => {
        const root = window.document.documentElement;
        if (theme === "dark") {
            root.classList.add("dark");
        } else {
            root.classList.remove("dark");
        }
        localStorage.setItem("theme", theme);
    }, [theme]);

    useEffect(() => {
        document.documentElement.style.setProperty('--accent-color', accentColor);
        localStorage.setItem("accent_color", accentColor);
    }, [accentColor]);

    const handleToggleTheme = () => {
        setTheme(prev => (prev === "dark" ? "light" : "dark"));
    };

    // Session Management
    useEffect(() => {
        localStorage.setItem("chat_sessions", JSON.stringify(sessions));
    }, [sessions]);

    const currentSession = sessions.find(s => s.id === currentSessionId) || sessions[0];

    const setChatHistory = (newHistory) => {
        setSessions(prev => prev.map(s => {
            if (s.id === currentSessionId) {
                // Update title based on first user message
                let newTitle = s.title;
                if (s.history.length === 0 && newHistory.length > 0) {
                    newTitle = newHistory[0].content.substring(0, 30) + (newHistory[0].content.length > 30 ? "..." : "");
                }
                return { ...s, history: newHistory, title: newTitle };
            }
            return s;
        }));
    };

    const clearChat = () => {
        setChatHistory([]);
    };

    const createNewChat = () => {
        const newSession = { id: Date.now(), title: "New Chat", history: [] };
        setSessions(prev => [newSession, ...prev]);
        setCurrentSessionId(newSession.id);
        setCurrentView("chat");
        if (isSidebarOpen) setIsSidebarOpen(false);
    };

    const deleteSession = (id) => {
        setSessions(prev => {
            const filtered = prev.filter(s => s.id !== id);
            if (filtered.length === 0) {
                return [{ id: Date.now(), title: "New Chat", history: [] }];
            }
            return filtered;
        });
        if (currentSessionId === id) {
            setCurrentSessionId(sessions.find(s => s.id !== id)?.id || sessions[0].id);
        }
    };

    return (
        <div className="flex h-screen bg-white dark:bg-[#0a0a0c] text-gray-900 dark:text-white transition-colors duration-500 overflow-hidden relative">
            {/* Background elements */}
            <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
                <div className="absolute top-[-10%] right-[-5%] w-[30%] h-[30%] bg-blue-600/5 rounded-full blur-[100px]" />
                <div className="absolute bottom-[-10%] left-[-5%] w-[30%] h-[30%] bg-purple-600/5 rounded-full blur-[100px]" />
            </div>

            {/* Sidebar Desktop */}
                <div className="hidden md:block w-72 h-full flex-shrink-0 z-20">
                <Sidebar 
                    theme={theme} 
                    toggleTheme={handleToggleTheme} 
                    onNewChat={createNewChat}
                    currentView={currentView}
                    setView={setCurrentView}
                    sessions={sessions}
                    currentSessionId={currentSessionId}
                    setSessionId={setCurrentSessionId}
                    onDeleteSession={deleteSession}
                />
            </div>

            {/* Mobile Sidebar */}
            <div
                className={`fixed inset-0 z-50 transition-transform duration-300 transform ${
                    isSidebarOpen ? "translate-x-0" : "-translate-x-full"
                } md:hidden`}
            >
                <div className="w-72 h-full">
                    <Sidebar 
                        onClose={() => setIsSidebarOpen(false)} 
                        theme={theme} 
                        toggleTheme={handleToggleTheme} 
                        onNewChat={createNewChat}
                        currentView={currentView}
                        setView={setCurrentView}
                        sessions={sessions}
                        currentSessionId={currentSessionId}
                        setSessionId={setCurrentSessionId}
                        onDeleteSession={deleteSession}
                    />
                </div>
                <div 
                    className="absolute inset-0 bg-black/60 backdrop-blur-sm -z-10"
                    onClick={() => setIsSidebarOpen(false)}
                />
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col relative z-10 w-full min-w-0">
                {/* Desktop Header Toggle (Added for redundancy) */}
                <div className="hidden md:flex absolute top-6 right-8 z-30">
                    <button 
                        onClick={handleToggleTheme}
                        className="p-3 bg-white dark:bg-[#16161a] border border-gray-200 dark:border-white/10 rounded-2xl shadow-xl hover:scale-110 transition-all duration-300 group"
                    >
                        {theme === "dark" ? <Sun size={20} className="text-yellow-500" /> : <Moon size={20} className="text-blue-600" />}
                    </button>
                </div>

                {/* Mobile Header */}
                <div className="md:hidden flex items-center justify-between px-6 py-4 bg-white/80 dark:bg-[#111114]/80 backdrop-blur-md border-b border-gray-200 dark:border-white/5">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                            <span className="text-white font-bold">D</span>
                        </div>
                        <span className="text-lg font-bold tracking-tight text-gray-900 dark:text-white">DeepSeek</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <button 
                            onClick={handleToggleTheme}
                            className="p-2 hover:bg-gray-100 dark:hover:bg-white/5 rounded-lg transition-colors"
                        >
                            {theme === "dark" ? <Sun size={20} className="text-yellow-500" /> : <Moon size={20} className="text-blue-600" />}
                        </button>
                        <button 
                            onClick={() => setIsSidebarOpen(true)}
                            className="p-2 hover:bg-gray-100 dark:hover:bg-white/5 rounded-lg transition-colors"
                        >
                            <Menu className="w-6 h-6 text-gray-600 dark:text-gray-400" />
                        </button>
                    </div>
                </div>



                {/* Content Area */}
                <div className="flex-1 flex overflow-hidden">
                    <div className={`flex-1 overflow-hidden transition-all duration-500 ${artifact ? "mr-[40%]" : ""}`}>
                        {currentView === "chat" ? (
                            <Prompt 
                                theme={theme} 
                                chatHistory={currentSession.history} 
                                setChatHistory={setChatHistory} 
                                setArtifact={setArtifact}
                            />
                        ) : (
                            <Settings 
                                theme={theme} 
                                toggleTheme={handleToggleTheme} 
                                onBack={() => setCurrentView("chat")}
                                accentColor={accentColor}
                                setAccentColor={setAccentColor}
                            />
                        )}
                    </div>

                    {/* Artifact Side Panel (Claude-style) */}
                    {artifact && (
                        <div className="fixed top-0 right-0 w-[40%] h-full bg-white dark:bg-[#111114] border-l border-gray-200 dark:border-white/10 z-[60] shadow-2xl animate-in slide-in-from-right duration-500 flex flex-col">
                            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-[#16161a]">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-blue-600/10 rounded-lg">
                                        <X className="w-4 h-4 text-blue-500 rotate-45" />
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-bold text-gray-900 dark:text-white truncate max-w-[200px]">{artifact.title}</h3>
                                        <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">{artifact.language}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button 
                                        onClick={() => {
                                            navigator.clipboard.writeText(artifact.content);
                                            alert("Copied to clipboard!");
                                        }}
                                        className="p-2 hover:bg-gray-200 dark:hover:bg-white/10 rounded-lg transition-colors text-gray-500"
                                    >
                                        <Menu size={18} />
                                    </button>
                                    <button 
                                        onClick={() => setArtifact(null)}
                                        className="p-2 hover:bg-red-500/10 hover:text-red-500 rounded-lg transition-colors text-gray-500"
                                    >
                                        <X size={20} />
                                    </button>
                                </div>
                            </div>
                            <div className="flex-1 overflow-auto p-6 font-mono text-sm bg-[#0d0d10]">
                                <pre className="text-gray-300 whitespace-pre-wrap">{artifact.content}</pre>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Home;