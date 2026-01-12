"use client";

import { useLazorkit } from "@/contexts/LazorkitContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LogOut, ArrowRight, Copy, Loader2, Send, Zap, CheckCircle2, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Dashboard() {
    const { user, client, logout } = useLazorkit();
    const router = useRouter();
    const [recipient, setRecipient] = useState<string>('');
    const [amount, setAmount] = useState<number>(0);
    const [tokenMode, setTokenMode] = useState<'SOL' | 'USDC'>('SOL');
    const [txStatus, setTxStatus] = useState<'idle' | 'sending' | 'success'>('idle');
    const [txSig, setTxSig] = useState<string>('');
    const [balance, setBalance] = useState<string>("0.00");


    useEffect(() => {
        if (!user) {
            router.push("/");
        }
    }, [user, router]);

    const handleGaslessTx = async () => {
        if (!client || !recipient || !amount) return;
        setTxStatus('sending');
        try {
            let sig;
            if (tokenMode === 'SOL') {
                // Convert SOL to Lamports approx
                const lamports = Math.floor(amount * 1_000_000_000);
                sig = await client.sendGaslessTransaction(recipient, lamports);
            } else {
                // USDC
                // Mock Devnet USDC Mint
                sig = await client.sendGaslessToken(recipient, amount, "Gh9ZwEmdLJ8DscKNTkTqPbNwLNNBjuSzaG9Vp2KGtKJr");
            }
            setTxSig(sig);
            setTxStatus('success');

            // Refresh balance
            setTimeout(async () => {
                const b = await client.getBalance();
                setBalance(b === 0 ? "0.00" : b.toFixed(4));
            }, 2000);

        } catch (e) {
            console.error("Tx failed", e);
            setTxStatus('idle');
            alert("Transaction failed. Ensure Relayer is funded.");
        }
    };

    if (!user) return null;

    return (
        <div className="min-h-screen bg-background flex flex-col p-4 md:p-8 max-w-5xl mx-auto space-y-8">
            {/* Header */}
            <header className="flex justify-between items-center py-4">
                <div className="flex items-center space-x-2">
                    <div className="h-8 w-8 bg-primary/20 text-primary rounded-lg flex items-center justify-center">
                        <Zap className="h-5 w-5 fill-current" />
                    </div>
                    <span className="font-bold text-xl tracking-tight">Lazorkit</span>
                </div>
                <div className="flex items-center space-x-4">
                    <div className="text-right hidden md:block">
                        <p className="text-sm font-medium">{user.username}</p>
                        <p className="text-xs text-muted-foreground font-mono">{user.walletAddress.substring(0, 6)}...{user.walletAddress.substring(user.walletAddress.length - 4)}</p>
                    </div>
                    <Button variant="ghost" size="icon" onClick={logout} className="text-muted-foreground hover:text-destructive">
                        <LogOut className="h-5 w-5" />
                    </Button>
                </div>
            </header>

            {/* Main Content */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Wallet Card */}
                <Card className="md:col-span-2 glass-panel border-primary/20 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-32 bg-primary/5 rounded-full blur-3xl -z-10" />

                    <CardHeader>
                        <CardTitle className="flex items-center space-x-2">
                            <span>Smart Wallet</span>
                            <span className="text-xs bg-primary/20 text-primary px-2 py-0.5 rounded-full">Active</span>
                        </CardTitle>
                        <CardDescription>Your passkey-protected non-custodial wallet.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-6">
                            <div>
                                <p className="text-sm text-muted-foreground">Total Balance</p>
                                <h2 className="text-4xl font-bold tracking-tight mt-1">$1,240.50 <span className="text-lg text-muted-foreground font-normal">USD</span></h2>
                            </div>

                            <div className="flex space-x-4">
                                <Button className="flex-1 bg-white/5 hover:bg-white/10 border-white/10" variant="outline">
                                    Receive
                                </Button>
                                <Button className="flex-1 bg-white/5 hover:bg-white/10 border-white/10" variant="outline">
                                    Swap
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Action Card: Gasless Transfer */}
                <Card className="glass-panel border-white/5">
                    <CardHeader>
                        <CardTitle className="text-lg">Gasless Transfer</CardTitle>
                        <CardDescription>Send {tokenMode} without paying gas fees.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex space-x-2 bg-black/20 p-1 rounded-lg">
                            <button
                                onClick={() => setTokenMode('SOL')}
                                className={cn("flex-1 py-1.5 text-sm font-medium rounded-md transition-all", tokenMode === 'SOL' ? "bg-primary/20 text-primary shadow-sm" : "text-muted-foreground hover:text-white")}
                            >SOL</button>
                            <button
                                onClick={() => setTokenMode('USDC')}
                                className={cn("flex-1 py-1.5 text-sm font-medium rounded-md transition-all", tokenMode === 'USDC' ? "bg-blue-500/20 text-blue-400 shadow-sm" : "text-muted-foreground hover:text-white")}
                            >USDC</button>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-medium text-muted-foreground">Recipient</label>
                            <input
                                className="w-full bg-black/20 border border-white/10 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary/50"
                                value={recipient}
                                onChange={(e) => setRecipient(e.target.value)}
                                placeholder="Solana Address"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-medium text-muted-foreground">Amount ({tokenMode})</label>
                            <input
                                type="number"
                                className="w-full bg-black/20 border border-white/10 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary/50"
                                value={amount}
                                onChange={(e) => setAmount(Number(e.target.value))}
                                placeholder={tokenMode === 'SOL' ? "0.00" : "0.00"}
                            />
                        </div>

                        {txStatus === 'success' ? (
                            <div className="bg-green-500/10 border border-green-500/20 rounded-md p-3 text-center space-y-2 animate-in fade-in zoom-in-95">
                                <CheckCircle2 className="h-8 w-8 text-green-500 mx-auto" />
                                <p className="text-sm text-green-200 font-medium">Gasless {tokenMode} Sent!</p>
                                <div className="flex items-center justify-center space-x-1 text-xs text-muted-foreground cursor-pointer hover:text-white" onClick={() => window.open(`https://explorer.solana.com/tx/${txSig}?cluster=devnet`, '_blank')}>
                                    <span>View on Explorer</span>
                                    <ArrowUpRight className="h-3 w-3" />
                                </div>
                                <Button size="sm" variant="ghost" className="w-full h-8 text-green-500" onClick={() => setTxStatus('idle')}>Send Another</Button>
                            </div>
                        ) : (
                            <Button
                                variant="premium"
                                className={cn("w-full shadow-lg", tokenMode === 'USDC' && "from-blue-600 to-indigo-600 shadow-blue-500/10")}
                                onClick={handleGaslessTx}
                                disabled={txStatus === 'sending'}
                            >
                                {txStatus === 'sending' ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                                Send {tokenMode} (Gasless)
                            </Button>
                        )}
                    </CardContent>
                </Card>

                {/* Swap Interface (Mock) */}
                <Card className="glass-panel border-white/5 opacity-80 hover:opacity-100 transition-opacity">
                    <CardHeader>
                        <CardTitle className="text-lg">Instant Swap</CardTitle>
                        <CardDescription>Swap tokens with zero friction.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="bg-black/20 p-3 rounded-lg border border-white/5 flex justify-between items-center">
                            <div>
                                <p className="text-xs text-muted-foreground">From</p>
                                <p className="font-bold text-lg">SOL</p>
                            </div>
                            <div className="text-right">
                                <p className="text-xs text-muted-foreground">Balance: 12.5</p>
                                <p className="font-mono">1.0</p>
                            </div>
                        </div>
                        <div className="flex justify-center -my-2 relative z-10">
                            <div className="bg-card border border-white/10 rounded-full p-1.5 cursor-pointer hover:bg-white/10 transition-colors">
                                <Zap className="h-4 w-4 text-muted-foreground" />
                            </div>
                        </div>
                        <div className="bg-black/20 p-3 rounded-lg border border-white/5 flex justify-between items-center">
                            <div>
                                <p className="text-xs text-muted-foreground">To</p>
                                <p className="font-bold text-lg">USDC</p>
                            </div>
                            <div className="text-right">
                                <p className="text-xs text-muted-foreground">~ $145.20</p>
                                <p className="font-mono text-primary">145.20</p>
                            </div>
                        </div>
                        <Button variant="outline" className="w-full" disabled>
                            Swap Functionality Coming Soon
                        </Button>
                    </CardContent>
                </Card>
            </div>

            {/* Transaction History Mock */}
            <div className="space-y-4">
                <h3 className="text-lg font-semibold px-1">Recent Activity</h3>
                <div className="space-y-2">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="flex items-center justify-between p-4 rounded-lg bg-card/50 border border-white/5 hover:bg-card/80 transition-colors cursor-default group">
                            <div className="flex items-center space-x-4">
                                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                                    <Zap className="h-5 w-5 text-primary" />
                                </div>
                                <div>
                                    <p className="font-medium text-sm">Gasless Transfer</p>
                                    <p className="text-xs text-muted-foreground">To Lazor...8x92</p>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="font-medium text-sm">-0.05 SOL</p>
                                <p className="text-xs text-muted-foreground">Just now</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
