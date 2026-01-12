"use client";

import { useLazorkit } from "@/contexts/LazorkitContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Fingerprint, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Image from "next/image";

export default function Home() {
  const { login, user, isLoading, register } = useLazorkit();
  const router = useRouter();

  useEffect(() => {
    if (user) {
      router.push("/dashboard");
    }
  }, [user, router]);

  const handleLogin = async () => {
    await login();
  };

  const handleRegister = async () => {
    // Demo registration flow
    await register("NewUser");
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 relative overflow-hidden bg-background selection:bg-primary/20">
      {/* Background Effects */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-primary/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-purple-500/10 rounded-full blur-[120px]" />
      </div>

      <div className="mb-8 text-center space-y-4">
        <h1 className="text-6xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-br from-white via-white/80 to-white/40 animate-in fade-in slide-in-from-bottom-4 duration-1000">
          Lazor<span className="text-primary">kit</span>
        </h1>
        <p className="text-xl text-muted-foreground font-light max-w-[500px] mx-auto animate-in fade-in slide-in-from-bottom-5 delay-200 duration-1000">
          The next generation of Solana onboarding. Keyless, seamless, and frictionless.
        </p>
      </div>

      <Card className="w-full max-w-md glass-panel border-white/5 animate-in zoom-in-95 duration-500 delay-300 shadow-2xl shadow-primary/5">
        <CardHeader className="text-center space-y-2">
          <CardTitle className="text-2xl font-bold tracking-tight">Welcome Back</CardTitle>
          <CardDescription>
            Authenticate securely with your device passkey.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button
            variant="premium"
            size="lg"
            className="w-full font-semibold h-12 text-base"
            onClick={handleLogin}
            disabled={isLoading}
          >
            {isLoading ? (
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            ) : (
              <Fingerprint className="mr-2 h-5 w-5" />
            )}
            {isLoading ? "Authenticating..." : "Sign in with Passkey"}
          </Button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-white/5" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background/0 backdrop-blur-xl px-2 text-muted-foreground">Or</span>
            </div>
          </div>

          <Button
            variant="ghost"
            size="sm"
            className="w-full text-muted-foreground hover:text-white"
            onClick={handleRegister}
            disabled={isLoading}
          >
            Create new account
          </Button>

        </CardContent>
      </Card>

      <div className="absolute bottom-8 text-center text-xs text-muted-foreground/50">
        <p>Built for the Solana Renaissance Bounty 2025</p>
      </div>
    </main>
  );
}
