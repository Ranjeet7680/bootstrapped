// @ts-nocheck
"use client";

import { useState, useEffect, useRef } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button3D } from "@/components/ui/Button3D";
import { Send, User } from "lucide-react";

interface Message {
    id: number;
    user: string;
    text: string;
    time: string;
    isMe: boolean;
}

export const ChatWindow = () => {
    const [messages, setMessages] = useState<Message[]>([
        { id: 1, user: "Alice", text: "Has anyone tried the new Next.js 15 features?", time: "10:30 AM", isMe: false },
        { id: 2, user: "Bob", text: "Yes! The server actions are much more stable now.", time: "10:32 AM", isMe: false },
    ]);
    const [inputText, setInputText] = useState("");
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = (e: React.FormEvent) => {
        e.preventDefault();
        if (!inputText.trim()) return;

        const newMessage: Message = {
            id: Date.now(),
            user: "Me",
            text: inputText,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            isMe: true,
        };

        setMessages([...messages, newMessage]);
        setInputText("");

        // Simulate reply
        setTimeout(() => {
            setMessages(prev => [...prev, {
                id: Date.now() + 1,
                user: "System",
                text: "This is a demo chat. Real-time features coming soon!",
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                isMe: false
            }]);
        }, 1000);
    };

    return (
        <GlassCard className="h-[600px] flex flex-col p-0 overflow-hidden border border-black/10 dark:border-white/20">
            {/* Header */}
            <div className="p-4 bg-black/5 dark:bg-white/5 border-b border-black/10 dark:border-white/10 flex justify-between items-center">
                <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    Live Discussion
                </h3>
                <span className="text-xs text-gray-500 dark:text-gray-400">12 Users Online</span>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((msg) => (
                    <div key={msg.id} className={`flex ${msg.isMe ? "justify-end" : "justify-start"}`}>
                        <div className={`flex items-end gap-2 max-w-[80%]`}>
                            {!msg.isMe && (
                                <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center text-accent ring-1 ring-black/10 dark:ring-white/10">
                                    <User className="w-4 h-4" />
                                </div>
                            )}
                            <div className={`p-3 rounded-2xl ${msg.isMe ? "bg-primary-start text-white rounded-br-none" : "bg-black/5 dark:bg-white/10 text-gray-800 dark:text-gray-200 rounded-bl-none"}`}>
                                {!msg.isMe && <p className="text-[10px] text-primary-end font-bold mb-1">{msg.user}</p>}
                                <p className="text-sm">{msg.text}</p>
                                <p className="text-[10px] opacity-70 text-right mt-1">{msg.time}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Input */}
            <form onSubmit={handleSend} className="p-4 bg-black/5 dark:bg-black/20 border-t border-black/10 dark:border-white/10 flex gap-2">
                <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 bg-white/50 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl px-4 py-2 text-gray-900 dark:text-white focus:outline-none focus:border-primary-start placeholder:text-gray-500 dark:placeholder:text-gray-400"
                />
                <Button3D variant="primary" className="px-4">
                    <Send className="w-4 h-4" />
                </Button3D>
            </form>
        </GlassCard>
    );
};
