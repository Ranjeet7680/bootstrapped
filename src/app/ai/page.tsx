"use client";

import { useState, useRef, useEffect } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button3D } from "@/components/ui/Button3D";
import { Send, Bot, User, Sparkles, Zap, Trash2, Mic, MicOff, Volume2, VolumeX, Radio } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Message {
    id: number;
    role: "user" | "model";
    text: string;
    timestamp: string;
}

export default function AIPage() {
    const [messages, setMessages] = useState<Message[]>([
        { 
            id: 1, 
            role: "model", 
            text: "Hello! I am Ranjeet's AI Voice & Multimodal Assistant. Ask me about his IIT Roorkee background, GenAI & ML projects, experience at Handshake, or contact details!",
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
    ]);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [isVoiceOutputEnabled, setIsVoiceOutputEnabled] = useState(true);
    const [speechSupported, setSpeechSupported] = useState(false);
    const [listeningTranscript, setListeningTranscript] = useState("");

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const recognitionRef = useRef<any>(null);

    const presetQuestions = [
        "Who is Ranjeet Kumar?",
        "Tell me about AI & ML Projects",
        "IIT Roorkee i-HUB Certificate",
        "Handshake LLM Experience",
        "How can I contact Ranjeet?"
    ];

    // Initialize Web Speech API Speech Recognition
    useEffect(() => {
        if (typeof window !== "undefined") {
            const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
            if (SpeechRecognition) {
                setSpeechSupported(true);
                const recognition = new SpeechRecognition();
                recognition.continuous = false;
                recognition.interimResults = true;
                recognition.lang = "en-US";

                recognition.onresult = (event: any) => {
                    let transcript = "";
                    for (let i = event.resultIndex; i < event.results.length; ++i) {
                        transcript += event.results[i][0].transcript;
                    }
                    setListeningTranscript(transcript);
                    setInput(transcript);
                };

                recognition.onerror = (event: any) => {
                    console.warn("Speech recognition error", event.error);
                    setIsListening(false);
                };

                recognition.onend = () => {
                    setIsListening(false);
                };

                recognitionRef.current = recognition;
            }
        }
    }, []);

    const speakText = (text: string) => {
        if (!isVoiceOutputEnabled || typeof window === "undefined" || !("speechSynthesis" in window)) return;
        try {
            window.speechSynthesis.cancel(); // Stop ongoing speech
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.rate = 1.0;
            utterance.pitch = 1.0;
            window.speechSynthesis.speak(utterance);
        } catch (e) {
            console.warn("Speech synthesis error", e);
        }
    };

    const toggleListening = () => {
        if (!recognitionRef.current) {
            alert("Speech recognition is not supported on this browser device.");
            return;
        }

        if (isListening) {
            recognitionRef.current.stop();
            setIsListening(false);
        } else {
            setListeningTranscript("");
            try {
                recognitionRef.current.start();
                setIsListening(true);
            } catch (e) {
                console.warn("Failed to start speech recognition", e);
            }
        }
    };

    const scrollToBottom = () => {
        setTimeout(() => {
            messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
        }, 100);
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isLoading]);

    const handleSend = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if (!input.trim() || isLoading) return;

        const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const userMsg: Message = { id: Date.now(), role: "user", text: input, timestamp: timeStr };
        
        setMessages(prev => [...prev, userMsg]);
        const queryText = input;
        setInput("");
        setListeningTranscript("");
        setIsLoading(true);

        try {
            // First check fast local rule answers
            let localAnswer: string | null = null;

            try {
                const { getFallbackResponse } = await import("@/lib/chat-rules");
                const matchedRule = getFallbackResponse(queryText);
                if (matchedRule && !matchedRule.includes("offline mode")) {
                    localAnswer = matchedRule;
                }
            } catch (e) {
                console.warn("Failed to load chat rules", e);
            }

            if (localAnswer) {
                const botMsg: Message = { 
                    id: Date.now() + 1, 
                    role: "model", 
                    text: localAnswer,
                    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
                };
                setMessages(prev => [...prev, botMsg]);
                speakText(localAnswer);
                setIsLoading(false);
                return;
            }

            // Try backend API route
            try {
                const apiRes = await fetch("/api/openai", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ prompt: queryText }),
                });

                if (apiRes.ok) {
                    const data = await apiRes.json();
                    if (data.text) {
                        const botMsg: Message = { 
                            id: Date.now() + 1, 
                            role: "model", 
                            text: data.text,
                            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
                        };
                        setMessages(prev => [...prev, botMsg]);
                        speakText(data.text);
                        setIsLoading(false);
                        return;
                    }
                }
            } catch (err) {
                console.warn("API route fallback active", err);
            }

            // Fallback response
            const { getFallbackResponse } = await import("@/lib/chat-rules");
            const fallback = getFallbackResponse(queryText);
            const botMsg: Message = { 
                id: Date.now() + 1, 
                role: "model", 
                text: fallback,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
            };
            setMessages(prev => [...prev, botMsg]);
            speakText(fallback);
        } catch (error) {
            console.error("Error processing message:", error);
            const { getFallbackResponse } = await import("@/lib/chat-rules");
            const fallback = getFallbackResponse(queryText);
            setMessages(prev => [...prev, { 
                id: Date.now() + 1, 
                role: "model", 
                text: fallback,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }]);
            speakText(fallback);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <main className="container mx-auto px-2 sm:px-4 pt-20 pb-20 md:py-24 min-h-screen flex flex-col items-center justify-center">
            {/* Header Title */}
            <div className="flex-none text-center mt-2 md:mt-4 mb-4 md:mb-6">
                <span className="text-xs font-semibold uppercase tracking-widest text-primary-start dark:text-accent bg-primary-start/10 px-3 py-1 rounded-full border border-primary-start/20 inline-flex items-center gap-1.5 mb-2">
                    <Radio className="w-3.5 h-3.5 animate-pulse text-emerald-400" /> Interactive Voice & Text Agent
                </span>
                <h1 className="text-3xl md:text-5xl font-bold font-heading mb-2 text-gray-900 dark:text-white flex items-center justify-center gap-2 md:gap-3">
                    <Sparkles className="w-8 h-8 md:w-10 md:h-10 text-primary-start animate-pulse" />
                    AI Assistant
                </h1>
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 max-w-md mx-auto">
                    Ask or speak directly about Ranjeet's AI projects, skills, education at IIT Roorkee, and experience.
                </p>
            </div>

            {/* Chat Container Card */}
            <GlassCard className="w-full max-w-4xl flex-1 flex flex-col p-0 overflow-hidden border border-black/10 dark:border-white/10 shadow-2xl relative h-[70vh] sm:h-[650px]">
                
                {/* Chat Top Bar */}
                <div className="p-3 sm:p-4 bg-white/70 dark:bg-slate-900/80 backdrop-blur-md border-b border-black/10 dark:border-white/10 flex justify-between items-center z-10">
                    <div className="flex items-center gap-3">
                        <div className="relative flex h-3.5 w-3.5">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500"></span>
                        </div>
                        <div>
                            <span className="font-bold text-sm sm:text-base text-gray-900 dark:text-white block leading-tight flex items-center gap-1.5">
                                Ranjeet's Agent <span className="text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded">Voice Ready</span>
                            </span>
                            <span className="text-[11px] text-gray-500 dark:text-gray-400">Powered by OpenAI GPT & Web Speech</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        {/* Voice Output Toggle */}
                        <button
                            onClick={() => {
                                const nextState = !isVoiceOutputEnabled;
                                setIsVoiceOutputEnabled(nextState);
                                if (!nextState && typeof window !== "undefined") {
                                    window.speechSynthesis?.cancel();
                                }
                            }}
                            className={`p-2 rounded-xl transition-all ${
                                isVoiceOutputEnabled
                                    ? "bg-primary-start/20 text-primary-start border border-primary-start/30"
                                    : "bg-black/5 dark:bg-white/10 text-gray-400"
                            }`}
                            title={isVoiceOutputEnabled ? "Mute Voice Output" : "Enable Voice Output"}
                        >
                            {isVoiceOutputEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                        </button>

                        {/* Clear History */}
                        <button 
                            onClick={() => {
                                if (typeof window !== "undefined") window.speechSynthesis?.cancel();
                                setMessages([{ 
                                    id: Date.now(), 
                                    role: "model", 
                                    text: "Hello! I am your AI assistant. How can I help you today?",
                                    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                                }]);
                            }}
                            className="p-2 hover:bg-black/5 dark:hover:bg-white/10 rounded-xl transition-colors text-gray-500 hover:text-red-500"
                            title="Clear Chat"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Messages Container */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 bg-gradient-to-b from-transparent via-black/5 to-black/10 dark:to-white/5">
                    <AnimatePresence initial={false}>
                        {messages.map((msg) => (
                            <motion.div 
                                key={msg.id} 
                                initial={{ opacity: 0, y: 15, scale: 0.96 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                transition={{ duration: 0.3 }}
                                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                            >
                                <div className="flex items-end gap-2.5 max-w-[88%] sm:max-w-[78%]">
                                    {msg.role === "model" && (
                                        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-primary-start to-primary-end flex items-center justify-center text-white shadow-lg shrink-0">
                                            <Bot className="w-4 h-4" />
                                        </div>
                                    )}
                                    <div className={`p-3.5 sm:p-4 rounded-2xl whitespace-pre-wrap shadow-md ${
                                        msg.role === "user"
                                            ? "bg-gradient-to-r from-primary-start via-indigo-600 to-purple-600 text-white rounded-br-xs"
                                            : "bg-white dark:bg-slate-900 border border-black/10 dark:border-white/10 text-gray-800 dark:text-gray-200 rounded-bl-xs"
                                    }`}>
                                        <p className="text-xs sm:text-sm leading-relaxed">{msg.text}</p>
                                        <span className="block text-[10px] text-right mt-1.5 opacity-60 font-mono">
                                            {msg.timestamp}
                                        </span>
                                    </div>
                                    {msg.role === "user" && (
                                        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-slate-800 flex items-center justify-center text-gray-300 ring-1 ring-white/10 shrink-0">
                                            <User className="w-4 h-4" />
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                    
                    {/* Listening Indicator Indicator */}
                    {isListening && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex justify-center my-2"
                        >
                            <div className="bg-red-500/10 border border-red-500/30 text-red-500 px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-2 backdrop-blur-md shadow-lg animate-pulse">
                                <span className="w-2.5 h-2.5 bg-red-500 rounded-full animate-ping" />
                                Listening... "{listeningTranscript || "Speak into microphone..."}"
                            </div>
                        </motion.div>
                    )}

                    {isLoading && (
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="flex justify-start"
                        >
                            <div className="flex items-end gap-2.5">
                                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-primary-start to-primary-end flex items-center justify-center text-white shadow-lg shrink-0">
                                    <Bot className="w-4 h-4" />
                                </div>
                                <div className="bg-white dark:bg-slate-900 border border-black/10 dark:border-white/10 p-4 rounded-2xl rounded-bl-xs shadow-md">
                                    <div className="flex gap-1.5">
                                        <span className="w-2 h-2 bg-primary-start/60 rounded-full animate-bounce delay-0" />
                                        <span className="w-2 h-2 bg-primary-start/80 rounded-full animate-bounce [animation-delay:-0.15s]" />
                                        <span className="w-2 h-2 bg-primary-start rounded-full animate-bounce [animation-delay:-0.3s]" />
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                    <div ref={messagesEndRef} className="h-1" />
                </div>

                {/* Preset Prompt Pills */}
                {messages.length < 3 && !isLoading && (
                    <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="px-3 py-2 flex flex-wrap gap-1.5 justify-center border-t border-black/5 dark:border-white/5 bg-white/40 dark:bg-black/30"
                    >
                        {presetQuestions.map((q, idx) => (
                            <button
                                key={idx}
                                onClick={() => {
                                    setInput(q);
                                }}
                                className="text-[11px] sm:text-xs bg-white/70 dark:bg-white/5 hover:bg-primary-start/10 hover:text-primary-start dark:hover:bg-primary-start/20 border border-black/10 dark:border-white/10 rounded-full px-3 py-1.5 text-gray-700 dark:text-gray-300 transition-all flex items-center gap-1 font-medium"
                            >
                                <Zap className="w-3 h-3 text-primary-start" />
                                {q}
                            </button>
                        ))}
                    </motion.div>
                )}

                {/* Chat Input & Mic Bar */}
                <form onSubmit={handleSend} className="p-3 sm:p-4 bg-white/70 dark:bg-slate-900/80 backdrop-blur-md border-t border-black/10 dark:border-white/10 flex gap-2 z-10">
                    {/* Voice Mic Button */}
                    <button
                        type="button"
                        onClick={toggleListening}
                        className={`p-3 rounded-2xl transition-all flex items-center justify-center shrink-0 ${
                            isListening
                                ? "bg-red-600 text-white shadow-lg shadow-red-500/30 scale-105 animate-pulse"
                                : "bg-black/5 dark:bg-white/10 text-gray-700 dark:text-gray-300 hover:bg-primary-start/20 hover:text-primary-start"
                        }`}
                        title={isListening ? "Stop Listening" : "Speak Voice Input"}
                    >
                        {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                    </button>

                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder={isListening ? "Listening to your voice..." : "Ask or speak a message..."}
                        className="flex-1 bg-white dark:bg-slate-950 border border-black/10 dark:border-white/10 rounded-2xl px-4 py-3 text-xs sm:text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-start/50 focus:border-primary-start placeholder:text-gray-400 dark:placeholder:text-gray-500 shadow-inner transition-all"
                        disabled={isLoading}
                    />

                    <Button3D variant="primary" className="px-5 sm:px-6 rounded-2xl shrink-0" disabled={isLoading || !input.trim()}>
                        <Send className="w-4 h-4" />
                    </Button3D>
                </form>
            </GlassCard>
        </main>
    );
}
