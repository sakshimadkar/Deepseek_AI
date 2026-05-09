import React from "react";
import { User, Mail, Shield, Bell, Moon, Sun, ChevronRight, LogOut, ArrowLeft, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthProvider";

function Settings({ theme, toggleTheme, onBack, accentColor, setAccentColor }) {
    const navigate = useNavigate();
    const [authUser, setAuthUser] = useAuth();
    const user = JSON.parse(localStorage.getItem("user") || "{}");

    const handleLogout = () => {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        setAuthUser(null);
        navigate("/login");
    };

    const sections = [
        {
            title: "Account",
            items: [
                { icon: <User className="text-blue-500" />, label: "Full Name", value: `${user.firstName || "User"} ${user.lastName || "Profile"}` },
                { icon: <Mail className="text-purple-500" />, label: "Email Address", value: user.email || "user@example.com" },
            ]
        },
        {
            title: "Appearance",
            items: [
                { 
                    icon: theme === "dark" ? <Moon className="text-indigo-400" /> : <Sun className="text-yellow-500" />, 
                    label: "Dark Mode", 
                    value: theme === "dark" ? "Enabled" : "Disabled",
                    action: toggleTheme
                },
            ]
        },
        {
            title: "Personalization",
            items: [
                { 
                    icon: <Sparkles className="text-pink-500" />, 
                    label: "Accent Color", 
                    value: accentColor === "37, 99, 235" ? "DeepSeek Blue" : 
                           accentColor === "147, 51, 234" ? "Cyber Purple" : 
                           accentColor === "16, 185, 129" ? "Emerald Green" : "Rose Red",
                    isCustom: true
                },
            ]
        },
        {
            title: "Security",
            items: [
                { icon: <Shield className="text-green-500" />, label: "Password", value: "••••••••", action: () => alert("Password change coming soon!") },
                { icon: <Bell className="text-orange-500" />, label: "Notifications", value: "On", action: () => alert("Notification settings coming soon!") },
            ]
        }
    ];

    return (
        <div className="flex-1 flex flex-col h-screen bg-white dark:bg-[#0a0a0c] transition-colors duration-500 overflow-y-auto">
            <div className="max-w-3xl mx-auto w-full px-6 py-12">
                {/* Header */}
                <div className="flex items-center gap-4 mb-12">
                    <button 
                        onClick={() => navigate("/")}
                        className="p-2 hover:bg-gray-100 dark:hover:bg-white/5 rounded-xl transition-colors group"
                    >
                        <ArrowLeft className="w-6 h-6 text-gray-500 group-hover:text-gray-900 dark:group-hover:text-white" />
                    </button>
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">Settings</h1>
                        <p className="text-gray-500 dark:text-gray-400 mt-1">Manage your account and preferences</p>
                    </div>
                </div>

                {/* Profile Header */}
                <div className="bg-gray-50 dark:bg-[#16161a] border border-gray-200 dark:border-white/5 rounded-3xl p-8 mb-8 flex items-center gap-6 shadow-sm">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center text-white text-3xl font-bold shadow-2xl shadow-blue-500/20">
                        {user.firstName ? user.firstName[0] : "U"}
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white">{user.firstName ? `${user.firstName} ${user.lastName}` : "User Profile"}</h2>
                        <p className="text-gray-500 dark:text-gray-400">{user.email || "user@example.com"}</p>
                    </div>
                </div>

                {/* Settings Sections */}
                <div className="space-y-10">
                    {sections.map((section, idx) => (
                        <div key={idx} className="space-y-4">
                            <h3 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest px-1">{section.title}</h3>
                            <div className="bg-white dark:bg-[#111114] border border-gray-200 dark:border-white/5 rounded-2xl overflow-hidden shadow-sm">
                                {section.items.map((item, itemIdx) => (
                                    <div 
                                        key={itemIdx}
                                        onClick={item.action}
                                        className={`flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors cursor-pointer ${itemIdx !== section.items.length - 1 ? 'border-b border-gray-100 dark:border-white/5' : ''}`}
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className="p-2 bg-gray-100 dark:bg-white/5 rounded-lg">
                                                {item.icon}
                                            </div>
                                            <span className="font-medium text-gray-700 dark:text-gray-200">{item.label}</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            {item.isCustom ? (
                                                <div className="flex gap-2">
                                                    {[
                                                        { name: "Blue", color: "37, 99, 235" },
                                                        { name: "Purple", color: "147, 51, 234" },
                                                        { name: "Emerald", color: "16, 185, 129" },
                                                        { name: "Rose", color: "225, 29, 72" },
                                                    ].map((c) => (
                                                        <button
                                                            key={c.name}
                                                            onClick={() => setAccentColor(c.color)}
                                                            className={`w-5 h-5 rounded-full border-2 transition-transform hover:scale-125 ${accentColor === c.color ? "border-gray-400 scale-110" : "border-transparent"}`}
                                                            style={{ backgroundColor: `rgb(${c.color})` }}
                                                            title={c.name}
                                                        />
                                                    ))}
                                                </div>
                                            ) : (
                                                <>
                                                    <span className="text-sm text-gray-500 dark:text-gray-400">{item.value}</span>
                                                    {item.action && <ChevronRight size={16} className="text-gray-400" />}
                                                </>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Danger Zone */}
                <div className="mt-12 pt-8 border-t border-gray-200 dark:border-white/5">
                    <button 
                        onClick={handleLogout}
                        className="w-full flex items-center justify-center gap-3 p-4 bg-red-500/5 hover:bg-red-500/10 text-red-500 border border-red-500/10 rounded-2xl font-semibold transition-all group active:scale-[0.98]"
                    >
                        <LogOut size={20} className="group-hover:rotate-12 transition-transform" />
                        Log Out of All Devices
                    </button>
                </div>
            </div>
        </div>
    );
}

export default Settings;
