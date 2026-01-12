"use client";

import React, { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { LazorkitClient, UserProfile } from "@/lib/lazor-kit"; // Mock SDK

interface LazorkitContextType {
    client: LazorkitClient | null;
    user: UserProfile | null;
    login: () => Promise<void>;
    register: (username: string) => Promise<void>;
    logout: () => Promise<void>;
    isLoading: boolean;
}

const LazorkitContext = createContext<LazorkitContextType | undefined>(undefined);

export function LazorkitProvider({ children }: { children: ReactNode }) {
    const [client, setClient] = useState<LazorkitClient | null>(null);
    const [user, setUser] = useState<UserProfile | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Initialize SDK
    useEffect(() => {
        const initSDK = async () => {
            // In a real app, you might check for existing session
            const sdk = new LazorkitClient({
                rpcUrl: "https://api.devnet.solana.com",
            });
            setClient(sdk);
            setIsLoading(false);
        };
        initSDK();
    }, []);

    const login = async () => {
        if (!client) return;
        setIsLoading(true);
        try {
            const u = await client.loginWithPasskey();
            setUser(u);
        } catch (e) {
            console.error("Login failed", e);
        } finally {
            setIsLoading(false);
        }
    };

    const register = async (username: string) => {
        if (!client) return;
        setIsLoading(true);
        try {
            const u = await client.registerPasskey(username);
            setUser(u);
        } catch (e) {
            console.error("Registration failed", e);
        } finally {
            setIsLoading(false);
        }
    };

    const logout = async () => {
        if (!client) return;
        await client.logout();
        setUser(null);
    };

    return (
        <LazorkitContext.Provider value={{ client, user, login, register, logout, isLoading }}>
            {children}
        </LazorkitContext.Provider>
    );
}

export function useLazorkit() {
    const context = useContext(LazorkitContext);
    if (context === undefined) {
        throw new Error("useLazorkit must be used within a LazorkitProvider");
    }
    return context;
}
