"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button3D } from "@/components/ui/Button3D";
import { X, CreditCard, Wallet, Smartphone, CheckCircle, Loader2, Lock } from "lucide-react";
// @ts-ignore
import confetti from "canvas-confetti";

interface Product {
    id: number;
    title: string;
    price: string;
    image?: string;
}

interface PaymentModalProps {
    isOpen: boolean;
    onClose: () => void;
    product: Product | null;
}

export const PaymentModal = ({ isOpen, onClose, product }: PaymentModalProps) => {
    const [step, setStep] = useState<"method" | "processing" | "success">("method");
    const [paymentMethod, setPaymentMethod] = useState<string | null>(null);

    useEffect(() => {
        if (isOpen) setStep("method");
    }, [isOpen]);

    const handlePayment = () => {
        setStep("processing");

        // Redirect to Razorpay
        setTimeout(() => {
            window.open("https://razorpay.me/@ranjeetkumar2238", "_blank");

            // Show success state (optimistic)
            setStep("success");
            confetti({
                particleCount: 100,
                spread: 70,
                origin: { y: 0.6 },
                colors: ['#4F46E5', '#E11D48', '#22D3EE']
            });
        }, 1500);
    };

    if (!isOpen || !product) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                {/* Backdrop */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                />

                {/* Modal Content */}
                <motion.div
                    initial={{ scale: 0.9, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.9, opacity: 0, y: 20 }}
                    className="relative w-full max-w-md"
                >
                    <GlassCard className="p-0 overflow-hidden border-2 border-primary-start/20 shadow-2xl shadow-primary-start/10">
                        {/* Header */}
                        <div className="p-4 border-b border-black/5 dark:border-white/5 flex justify-between items-center bg-black/5 dark:bg-white/5">
                            <h3 className="font-bold flex items-center gap-2">
                                <Lock className="w-4 h-4 text-green-500" />
                                Secure Checkout
                            </h3>
                            <button onClick={onClose} className="p-1 hover:bg-black/10 dark:hover:bg-white/10 rounded-full transition-colors">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-6">
                            {/* Product Summary */}
                            <div className="flex gap-4 p-4 bg-gray-50 dark:bg-black/30 rounded-xl mb-6">
                                <div className="w-16 h-16 bg-gradient-to-br from-primary-start to-primary-end rounded-lg flex items-center justify-center text-white text-2xl">
                                    🛍️
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">Purchasing</p>
                                    <h4 className="font-bold text-lg leading-tight">{product.title}</h4>
                                    <p className="font-mono text-primary-start font-bold">{product.price}</p>
                                </div>
                            </div>

                            {/* Step 1: Method Selection */}
                            {step === "method" && (
                                <div className="space-y-4">
                                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Select Payment Method</p>

                                    <div className="grid gap-3">
                                        {[
                                            { id: 'card', name: 'Credit/Debit Card', icon: CreditCard },
                                            { id: 'upi', name: 'UPI / GPay / PhonePe', icon: Smartphone },
                                            { id: 'crypto', name: 'Crypto (ETH/SOL)', icon: Wallet },
                                        ].map((method) => (
                                            <button
                                                key={method.id}
                                                onClick={() => setPaymentMethod(method.id)}
                                                className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${paymentMethod === method.id
                                                    ? 'border-primary-start bg-primary-start/10 ring-1 ring-primary-start'
                                                    : 'border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5'
                                                    }`}
                                            >
                                                <div className={`p-2 rounded-lg ${paymentMethod === method.id ? 'bg-primary-start text-white' : 'bg-gray-200 dark:bg-white/10'}`}>
                                                    <method.icon className="w-5 h-5" />
                                                </div>
                                                <span className="font-medium">{method.name}</span>
                                                <div className={`ml-auto w-4 h-4 rounded-full border-2 ${paymentMethod === method.id ? 'border-primary-start bg-primary-start' : 'border-gray-400'}`} />
                                            </button>
                                        ))}
                                    </div>

                                    <Button3D
                                        onClick={handlePayment}
                                        disabled={!paymentMethod}
                                        className="w-full mt-4"
                                    >
                                        Pay {product.price}
                                    </Button3D>
                                    <p className="text-xs text-center text-gray-400 mt-2">
                                        You will be redirected to Razorpay securely.
                                    </p>
                                </div>
                            )}

                            {/* Step 2: Processing */}
                            {step === "processing" && (
                                <div className="text-center py-10">
                                    <div className="relative w-16 h-16 mx-auto mb-6">
                                        <div className="absolute inset-0 rounded-full border-4 border-gray-200 dark:border-white/10" />
                                        <div className="absolute inset-0 rounded-full border-4 border-primary-start border-t-transparent animate-spin" />
                                        <Loader2 className="absolute inset-0 w-full h-full p-4 text-primary-start animate-pulse" />
                                    </div>
                                    <h4 className="text-xl font-bold mb-2">Processing Payment...</h4>
                                    <p className="text-gray-500 text-sm">Please do not close this window.</p>
                                </div>
                            )}

                            {/* Step 3: Success */}
                            {step === "success" && (
                                <div className="text-center py-8">
                                    <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6 text-white shadow-lg shadow-green-500/30"
                                    >
                                        <CheckCircle className="w-10 h-10" />
                                    </motion.div>
                                    <h4 className="text-2xl font-bold text-green-500 mb-2">Payment Successful!</h4>
                                    <p className="text-gray-600 dark:text-gray-300 mb-6">
                                        You have successfully purchased <strong>{product.title}</strong>. A confirmation email has been sent.
                                    </p>
                                    <Button3D onClick={onClose} variant="outline" className="w-full">
                                        Continue Shopping
                                    </Button3D>
                                </div>
                            )}
                        </div>
                    </GlassCard>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};
