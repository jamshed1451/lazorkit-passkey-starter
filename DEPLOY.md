# Deploying from the Terminal 🚀

Since you want to deploy "here" (directly from your terminal/IDE), you can use the command-line tools for Vercel or Netlify. This is the fastest way to get a live URL.

## Option 1: Vercel (Recommended for Next.js)

1.  **Install & Authenticate**:
    ```bash
    npx vercel login
    ```
    *Follow the instructions to log in via your browser/email.*

2.  **Deploy**:
    ```bash
    npx vercel
    ```
    *   Accept all defaults (Yes to everything).
    *   This creates a **Preview Deployment**.

3.  **Deploy to Production** (Final URL):
    ```bash
    npx vercel --prod
    ```

### ⚠️ Important: Environment Variables
When deploying, Vercel will ask for Environment Variables. You MUST set:
*   `NEXT_PUBLIC_RPC_URL`: `https://api.devnet.solana.com` (or your custom one)

---

## Option 2: Netlify (Alternative)

1.  **Deploy**:
    ```bash
    npx netlify deploy
    ```
    *   Select "Create & configure a new site".
    *   Publish directory: `.next` (or default).
    
    *Note: Next.js on Netlify sometimes requires extra configuration (`netlify-plugin-nextjs`). Vercel is usually smoother.*

---

## 3. Configuring the Relayer (CRITICAL)

Your **Relayer Service** runs on the backend.
*   **Vercel**: The API Routes (`/api/relay`) will run as Serverless Functions. **This works automatically.**
*   **Database**: The "In-Memory" DB will **reset** every time the serverless function restarts (which is often).
    *   *For the Bounty Demo*: This is fine! Users will just register again.
    *   *For Production*: You would connect a real database (Supabase/Postgres).

**Don't forget to fund the Relayer address detailed in your build logs!**
On Vercel, check the "Runtime Logs" to see the Relayer Address so you can send it SOL.
