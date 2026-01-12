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

    // Initialize SDK and Check Session
    useEffect(() => {
        const initSDK = async () => {
            const sdk = new LazorkitClient({
                rpcUrl: process.env.NEXT_PUBLIC_RPC_URL || "https://api.devnet.solana.com",
            });
            setClient(sdk);

            // Check for persisted session
            const storedUserId = localStorage.getItem("lazorkit_user_id");
            if (storedUserId) {
                try {
                    const u = await sdk.rehydrateSession(storedUserId);
                    setUser(u);
                } catch (e) {
                    console.error("Failed to restore session", e);
                    localStorage.removeItem("lazorkit_user_id");
                }
            }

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
            localStorage.setItem("lazorkit_user_id", u.id);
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
        localStorage.removeItem("lazorkit_user_id");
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
