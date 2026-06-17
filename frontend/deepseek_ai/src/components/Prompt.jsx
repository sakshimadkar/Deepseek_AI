import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { Paperclip, ArrowUp, Globe, Bot, Send, Sparkles, User, Copy, ThumbsUp, RefreshCw, X, Mic, MicOff, Image as ImageIcon } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { tomorrow as codeTheme } from "react-syntax-highlighter/dist/esm/styles/prism";

const logo = "/logo.png";

function Prompt({ theme, chatHistory, setChatHistory, setArtifact }) {
    const [inputValue, setInputValue] = useState("");
    const [loading, setLoading] = useState(false);
    const [webSearch, setWebSearch] = useState(false);
    const [selectedModel, setSelectedModel] = useState("DeepSeek Chat");
    const [attachedFile, setAttachedFile] = useState(null);
    const [isListening, setIsListening] = useState(false);
    const promptEndRef = useRef();
    const fileInputRef = useRef();

    useEffect(() => {
        promptEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [chatHistory]);

    const handleSend = async () => {
        const trimmed = inputValue.trim();
        if (!trimmed || loading) return;

        // FORCE CATCH: Image generation command
        const cleanInput = trimmed.toLowerCase();
        const isImageRequest = cleanInput.startsWith("/image") || cleanInput.startsWith("generate image") || cleanInput.startsWith("draw");
        
        const newPrompt = [...chatHistory, { role: "user", content: trimmed }];
        setChatHistory(newPrompt);
        setInputValue("");
        setAttachedFile(null);
        setLoading(true);

        if (isImageRequest) {
            const promptContent = trimmed
                .replace(/^\/image/i, "")
                .replace(/^generate image/i, "")
                .replace(/^draw/i, "")
                .trim() || "AI Generated Image";

            console.log("Generating Image for:", promptContent);
            const imageUrl = `https://pollinations.ai/p/${encodeURIComponent(promptContent)}?width=1024&height=1024&seed=${Math.floor(Math.random() * 1000)}`;
            
            setChatHistory([...newPrompt, { 
                role: "assistant", 
                content: `![${promptContent}](${imageUrl})\n\n[🔗 View High-Res Image](${imageUrl})`,
                isImage: true 
            }]);
            setLoading(false);
            return;
        }

        try {
            const token = localStorage.getItem("token");
            if (!token) {
                throw new Error("No authentication token found. Please log in again.");
            }

            const { data } = await axios.post(
                "https://deepseek-ai-sa34.onrender.com/api/v1/deepseekai/prompt",
                { 
                    content: trimmed,
                    webSearch,
                    model: selectedModel,
                    file: attachedFile ? attachedFile.name : null
                },
                {
                    headers: { Authorization: `Bearer ${token}` },
                    withCredentials: true,
                }
            );

            if (data && data.reply) {
                setChatHistory([...newPrompt, { role: "assistant", content: data.reply }]);
            } else {
                throw new Error("Invalid response from AI server.");
            }
        } catch (error) {
            console.error("API Error:", error);
            const errorMessage = error?.response?.data?.error || error?.response?.data?.errors || error.message || "Something went wrong";
            
            // Handle unauthorized/expired token
            if (error?.response?.status === 401) {
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                alert("Your session has expired. Please log in again.");
                window.location.href = "/login";
                return;
            }

            setChatHistory([...newPrompt, { role: "assistant", content: `❌ Error: ${errorMessage}` }]);
        } finally {
            setLoading(false);
        }
    };

    const toggleListening = () => {
        if (!('webkitSpeechRecognition' in window)) {
            alert("Speech recognition is not supported in this browser.");
            return;
        }

        if (isListening) {
            setIsListening(false);
            window.recognition?.stop();
        } else {
            const recognition = new window.webkitSpeechRecognition();
            recognition.continuous = false;
            recognition.interimResults = false;
            recognition.lang = 'en-US';

            recognition.onstart = () => setIsListening(true);
            recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                setInputValue(prev => prev + (prev ? " " : "") + transcript);
                setIsListening(false);
            };
            recognition.onerror = () => setIsListening(false);
            recognition.onend = () => setIsListening(false);

            window.recognition = recognition;
            recognition.start();
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <div className="flex flex-col h-screen w-full bg-white dark:bg-[#0d0d10] font-sans transition-colors duration-300">
            {/* ➤ Chat Area */}
            <div className="flex-1 overflow-y-auto px-4 md:px-8 py-10 scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-white/10">
                <div className="max-w-4xl mx-auto space-y-10">
                    {chatHistory.length === 0 ? (
                        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-8 animate-in fade-in zoom-in duration-700">
                            <div className="relative">
                                <div className="absolute inset-0 bg-blue-600/10 blur-3xl rounded-full" />
                                <div className="relative w-20 h-20 bg-gradient-to-tr from-blue-600 to-purple-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-blue-500/20 rotate-12 hover:rotate-0 transition-transform duration-500">
                                    <Bot className="w-10 h-10 text-white" />
                                </div>
                            </div>
                            <div className="space-y-3">
                                <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white tracking-tight">How can I help you today?</h1>
                                <p className="text-gray-500 dark:text-gray-400 text-lg max-w-md mx-auto">I'm ready to assist you with coding, writing, and analysis.</p>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-2xl">
                                {[
                                    { icon: <Sparkles className="w-5 h-5 text-yellow-500" />, title: "Help me write code", desc: "For a weather app in React" },
                                    { icon: <Globe className="w-5 h-5 text-blue-500" />, title: "Summarize this article", desc: "Paste your link or text below" }
                                ].map((item, i) => (
                                    <button 
                                        key={i}
                                        onClick={() => setInputValue(item.title)}
                                        className="p-4 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/5 rounded-2xl text-left hover:bg-gray-100 dark:hover:bg-white/10 hover:border-gray-300 dark:hover:border-white/10 transition-all duration-300 active:scale-[0.98] group shadow-sm"
                                    >
                                        <div className="mb-2 group-hover:scale-110 transition-transform">{item.icon}</div>
                                        <div className="text-gray-900 dark:text-white font-medium">{item.title}</div>
                                        <div className="text-gray-500 text-sm">{item.desc}</div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    ) : (
                        chatHistory.map((msg, index) => (
                            <div key={index} className={`flex gap-4 md:gap-6 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"} animate-in slide-in-from-bottom-4 duration-300`}>
                                <div className={`w-9 h-9 rounded-xl flex-shrink-0 flex items-center justify-center shadow-lg ${msg.role === "user" ? "bg-blue-600 shadow-blue-900/10" : "bg-white dark:bg-[#1e1e24] shadow-black/5 dark:shadow-black/40 border border-gray-100 dark:border-white/5"}`}>
                                    {msg.role === "user" ? <User className="w-5 h-5 text-white" /> : <Bot className="w-5 h-5 text-blue-500" />}
                                </div>
                                <div className={`flex-1 min-w-0 space-y-2 ${msg.role === "user" ? "text-right" : "text-left"}`}>
                                    <div className={`inline-block px-5 py-3 rounded-2xl text-sm leading-relaxed ${msg.role === "user" ? "bg-blue-600 text-white shadow-blue-900/10" : "bg-gray-100 dark:bg-[#16161a] text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-white/5"} shadow-sm`}>
                                        <ReactMarkdown
                                            remarkPlugins={[remarkGfm]}
                                            components={{
                                                code({ node, inline, className, children, ...props }) {
                                                    const match = /language-(\w+)/.exec(className || "");
                                                    return !inline && match ? (
                                                        <div className="relative group/code my-4">
                                                            <div className="absolute top-2 right-2 flex items-center gap-2 opacity-0 group-hover/code:opacity-100 transition-opacity z-10">
                                                                <button 
                                                                    onClick={() => setArtifact({ 
                                                                        title: "Code Snippet", 
                                                                        content: String(children).replace(/\n$/, ""), 
                                                                        language: match[1] 
                                                                    })}
                                                                    className="p-1.5 bg-white/10 hover:bg-white/20 rounded-md text-white transition-colors"
                                                                    title="Open in Artifact View"
                                                                >
                                                                    <ArrowUp className="w-3.5 h-3.5 rotate-45" />
                                                                </button>
                                                                <button 
                                                                    onClick={() => {
                                                                        navigator.clipboard.writeText(String(children).replace(/\n$/, ""));
                                                                        alert("Code copied!");
                                                                    }}
                                                                    className="p-1.5 bg-white/10 hover:bg-white/20 rounded-md text-white transition-colors"
                                                                    title="Copy Code"
                                                                >
                                                                    <Copy size={14} />
                                                                </button>
                                                            </div>
                                                            <SyntaxHighlighter
                                                                style={codeTheme}
                                                                language={match[1]}
                                                                PreTag="div"
                                                                className="rounded-xl !bg-[#0a0a0c] !m-0 !p-4 border border-white/5"
                                                                {...props}
                                                            >
                                                                {String(children).replace(/\n$/, "")}
                                                            </SyntaxHighlighter>
                                                        </div>
                                                    ) : (
                                                        <code className="bg-gray-200 dark:bg-white/10 px-1.5 py-0.5 rounded text-blue-600 dark:text-blue-400 font-mono text-xs" {...props}>
                                                            {children}
                                                        </code>
                                                    );
                                                },
                                                p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                                                ul: ({ children }) => <ul className="list-disc ml-4 mb-2">{children}</ul>,
                                                ol: ({ children }) => <ol className="list-decimal ml-4 mb-2">{children}</ol>,
                                                img: ({ node, ...props }) => (
                                                    <div className="my-4 rounded-3xl overflow-hidden border border-gray-200 dark:border-white/10 shadow-2xl group/img relative">
                                                        <img {...props} className="w-full h-auto object-cover max-h-[500px]" alt="AI Generated" />
                                                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover/img:opacity-100 transition-opacity flex items-end p-6">
                                                            <p className="text-white text-xs font-medium bg-white/20 backdrop-blur-md px-3 py-1.5 rounded-full">AI Generated Masterpiece</p>
                                                        </div>
                                                    </div>
                                                ),
                                            }}
                                        >
                                            {msg.content}
                                        </ReactMarkdown>
                                    </div>
                                    {msg.role === "assistant" && (
                                        <div className="flex items-center gap-4 text-gray-400 dark:text-gray-500 mt-2 ml-1">
                                            <button className="hover:text-blue-500 transition-colors"><Copy size={14} /></button>
                                            <button className="hover:text-blue-500 transition-colors"><ThumbsUp size={14} /></button>
                                            <button className="hover:text-blue-500 transition-colors"><RefreshCw size={14} /></button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                    {loading && (
                        <div className="flex gap-4 md:gap-6 animate-pulse">
                            <div className="w-9 h-9 rounded-xl bg-gray-100 dark:bg-[#1e1e24] flex items-center justify-center">
                                <Bot className="w-5 h-5 text-gray-300 dark:text-gray-600" />
                            </div>
                            <div className="flex-1 space-y-3">
                                <div className="h-4 bg-gray-100 dark:bg-[#1e1e24] rounded-full w-3/4" />
                                <div className="h-4 bg-gray-100 dark:bg-[#1e1e24] rounded-full w-1/2" />
                            </div>
                        </div>
                    )}
                    <div ref={promptEndRef} />
                </div>
            </div>

            {/* ➤ Input Area */}
            <div className="px-4 md:px-8 pb-8 pt-2">
                <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    onChange={(e) => setAttachedFile(e.target.files[0])} 
                />
                <div className="max-w-4xl mx-auto relative group">
                    {attachedFile && (
                        <div className="absolute -top-12 left-0 flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 px-3 py-1.5 rounded-xl text-blue-500 text-xs animate-in slide-in-from-bottom-2">
                            <Paperclip size={14} />
                            <span className="truncate max-w-[200px] font-medium">{attachedFile.name}</span>
                            <button onClick={() => setAttachedFile(null)} className="hover:text-blue-700 transition-colors">
                                <X size={14} />
                            </button>
                        </div>
                    )}
                    <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-[2.5rem] blur opacity-10 group-focus-within:opacity-30 transition duration-500" />
                    <div className="relative bg-white dark:bg-[#16161a] border border-gray-200 dark:border-white/10 rounded-[2.2rem] shadow-xl focus-within:border-blue-500/50 transition-all duration-300">
                        <div className="flex flex-col p-4 md:p-6">
                            <textarea
                                rows="1"
                                placeholder="Message DeepSeek..."
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                onKeyDown={handleKeyDown}
                                className="bg-transparent w-full text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 text-base md:text-lg outline-none resize-none px-2 max-h-48 overflow-y-auto"
                                style={{ minHeight: '1.5rem' }}
                            />
                            <div className="flex items-center justify-between mt-4">
                                <div className="flex items-center gap-1.5">
                                    <button 
                                        onClick={() => fileInputRef.current?.click()}
                                        className="p-2 text-gray-400 dark:text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5 rounded-xl transition-all"
                                        title="Attach File"
                                    >
                                        <Paperclip size={18} />
                                    </button>
                                    <button 
                                        onClick={() => setWebSearch(!webSearch)}
                                        className={`p-2 rounded-xl transition-all ${webSearch ? "text-blue-500 bg-blue-500/10" : "text-gray-400 dark:text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5"}`}
                                        title="Web Search"
                                    >
                                        <Globe size={18} />
                                    </button>
                                    <button 
                                        onClick={() => setInputValue(prev => prev.startsWith("/image") ? prev : "/image " + prev)}
                                        className={`p-2 rounded-xl transition-all ${inputValue.startsWith("/image") ? "text-purple-500 bg-purple-500/10" : "text-gray-400 dark:text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5"}`}
                                        title="Generate Image"
                                    >
                                        <ImageIcon size={18} />
                                    </button>
                                    <div className="w-[1px] h-4 bg-gray-200 dark:bg-white/10 mx-1" />
                                    <button 
                                        onClick={() => setSelectedModel(prev => prev === "DeepSeek Chat" ? "DeepThink (R1)" : "DeepSeek Chat")}
                                        className={`flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all ${selectedModel === "DeepThink (R1)" ? "text-purple-500 bg-purple-500/10 border-purple-500/20" : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5 border-gray-200 dark:border-white/5"}`}
                                    >
                                        <Bot size={14} />
                                        {selectedModel}
                                    </button>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button 
                                        onClick={toggleListening}
                                        className={`p-2.5 rounded-xl transition-all duration-300 ${isListening ? "bg-red-500 text-white animate-pulse shadow-lg shadow-red-500/20" : "text-gray-400 dark:text-gray-500 hover:text-blue-500 hover:bg-blue-500/5"}`}
                                        title={isListening ? "Listening..." : "Voice Input"}
                                    >
                                        {isListening ? <MicOff size={20} /> : <Mic size={20} />}
                                    </button>
                                    <button 
                                        onClick={handleSend}
                                        disabled={!inputValue.trim() || loading}
                                        className={`p-2.5 rounded-full transition-all duration-300 shadow-lg ${inputValue.trim() && !loading ? "bg-accent text-white shadow-accent/20 hover:scale-110 active:scale-95" : "bg-gray-100 dark:bg-white/5 text-gray-400 dark:text-gray-600 cursor-not-allowed"}`}
                                    >
                                        <ArrowUp size={20} strokeWidth={2.5} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <p className="text-[11px] text-gray-500 dark:text-gray-600 text-center mt-3 tracking-wide">DeepSeek can make mistakes. Check important info.</p>
            </div>
        </div>
    );
}

export default Prompt;