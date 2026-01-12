// Simulate a Database
// In a real app, use PostgreSQL/Supabase/Prisma

interface User {
    id: string;
    username: string;
    publicKey: string;
    createdAt: number;
}

class Database {
    private users: Map<string, User> = new Map();
    private usersByUsername: Map<string, User> = new Map();

    async createUser(username: string, publicKey: string): Promise<User> {
        if (this.usersByUsername.has(username)) {
            throw new Error("Username already taken");
        }

        const id = "user_" + Date.now() + "_" + Math.random().toString(36).substring(2, 9);
        const user: User = {
            id,
            username,
            publicKey,
            createdAt: Date.now()
        };

        this.users.set(id, user);
        this.usersByUsername.set(username, user);
        return user;
    }

    async getUser(id: string): Promise<User | null> {
        return this.users.get(id) || null;
    }

    async getUserByUsername(username: string): Promise<User | null> {
        return this.usersByUsername.get(username) || null;
    }
}

// Singleton
export const db = new Database();
