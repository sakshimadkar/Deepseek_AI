import React from "react";
import { LogOut, X, MessageSquare, Plus, Settings, Sun, Moon, Compass, Trash2 } from "lucide-react";
import { useAuth } from "../context/AuthProvider";
import { useNavigate } from "react-router-dom";
import axios from "axios";

function Sidebar({ onClose, theme, toggleTheme, onNewChat, currentView, setView, sessions, currentSessionId, setSessionId, onDeleteSession }) {
    const user = JSON.parse(localStorage.getItem("user"));
    const [, setAuthUser] = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await axios.get(
                "https://deepseek-ai-sa34.onrender.com/api/v1/user/logout",
                { withCredentials: true }
            );
            localStorage.removeItem("user");
            localStorage.removeItem("token");
            setAuthUser(null);
            navigate("/login");
        } catch (error) {
            alert(error?.response?.data?.errors || "Logout Failed");
        }
    };

    const handleNewChat = () => {
        onNewChat();
        setView("chat");
        if (onClose) onClose(); // Close mobile sidebar on new chat
    };

    return (
        <div className="h-full flex flex-col bg-gray-50 dark:bg-[#111114] border-r border-gray-200 dark:border-white/5 font-sans transition-colors duration-300">
            {/* Header */}
            <div className="p-6 flex items-center justify-between border-b border-gray-200 dark:border-white/5">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                        <span className="text-white font-bold text-xl">D</span>
                    </div>
                    <span className="text-xl font-bold text-gray-900 dark:text-white tracking-tight">DeepSeek</span>
                </div>
                <button onClick={onClose} className="md:hidden text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">
                    <X size={20} />
                </button>
            </div>

            {/* Actions */}
            <div className="p-4">
                <button 
                    onClick={handleNewChat}
                    className="w-full flex items-center gap-3 bg-white dark:bg-white/5 hover:bg-gray-100 dark:hover:bg-white/10 text-gray-900 dark:text-white px-4 py-3 rounded-xl transition-all duration-200 border border-gray-200 dark:border-white/5 active:scale-[0.98] shadow-sm"
                >
                    <Plus size={18} className="text-blue-500" />
                    <span className="font-medium">New Chat</span>
                </button>
            </div>

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto px-4 py-2 space-y-1">
                <div className="text-[11px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest px-4 py-4">Recent</div>
                {sessions.map((session) => (
                    <div key={session.id} className="relative group/item">
                        <button 
                            onClick={() => {
                                setSessionId(session.id);
                                setView("chat");
                                if (onClose) onClose();
                            }}
                            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all ${currentSessionId === session.id && currentView === "chat" ? "bg-blue-600/10 text-blue-500" : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5"}`}
                        >
                            <MessageSquare size={16} className={currentSessionId === session.id && currentView === "chat" ? "text-blue-500" : "group-hover/item:text-blue-500 transition-colors"} />
                            <span className="text-sm truncate font-medium flex-1 text-left">{session.title}</span>
                        </button>
                        <button 
                            onClick={(e) => {
                                e.stopPropagation();
                                if(window.confirm("Delete this chat?")) onDeleteSession(session.id);
                            }}
                            className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 opacity-0 group-hover/item:opacity-100 hover:bg-red-500/10 hover:text-red-500 rounded-md transition-all text-gray-400"
                            title="Delete Chat"
                        >
                            <Trash2 size={14} />
                        </button>
                    </div>
                ))}
                
                <div className="text-[11px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest px-4 py-6">Tools</div>
                <button className="w-full flex items-center gap-3 px-4 py-2.5 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5 rounded-lg transition-all">
                    <Compass size={16} />
                    <span className="text-sm">Explore</span>
                </button>
            </nav>

            {/* User Section */}
            <div className="p-4 mt-auto border-t border-gray-200 dark:border-white/5 space-y-2">
                <div className="flex items-center gap-3 p-3 rounded-xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/5 shadow-sm">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center text-white font-bold shadow-lg shadow-blue-900/20">
                        {user?.firstName ? user.firstName[0] : "U"}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                            {user?.firstName ? `${user.firstName} ${user.lastName || ""}` : "User Profile"}
                        </p>
                        <p className="text-[11px] text-gray-500 truncate">{user?.email || "user@example.com"}</p>
                    </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                    <button 
                        onClick={toggleTheme}
                        className="flex items-center justify-center p-2.5 text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5 rounded-lg transition-all"
                        title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
                    >
                        {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
                    </button>
                    <button 
                        onClick={() => setView("settings")}
                        className={`flex items-center justify-center p-2.5 rounded-lg transition-all ${currentView === "settings" ? "bg-blue-600 text-white shadow-lg shadow-blue-900/20" : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5"}`}
                        title="Settings"
                    >
                        <Settings size={18} />
                    </button>
                    <button 
                        onClick={handleLogout}
                        className="flex items-center justify-center p-2.5 text-gray-500 dark:text-red-500 hover:text-red-600 hover:bg-red-500/5 rounded-lg transition-all"
                    >
                        <LogOut size={18} />
                    </button>
                </div>
            </div>
        </div>
    );
}

export default Sidebar;