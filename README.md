# LazorKit SDK Integration Example

This repository demonstrates how to integrate the **LazorKit SDK** into a Next.js application on Solana. It showcases key features like **Passkey Authentication** and **Gasless Transactions** to provide a seamless, Web2-like user experience.

## Features

-   **Passkey Authentication**: Secure, seed-phrase-free login using device biometrics (TouchID, FaceID).
-   **Smart Wallet**: Automatically created non-custodial wallet for the user.
-   **Gasless Transactions**: Users can perform transactions (e.g., transfers) without holding SOL, subsidized by a relayer.
-   **Premium UI**: Built with TailwindCSS, Framer Motion, and shadcn/ui.

## Prerequisites

-   Node.js 18+
-   npm or yarn

## Getting Started

1.  **Clone the repository**
    ```bash
    git clone https://github.com/your-username/lazorkit-demo.git
    cd lazorkit-demo
    ```

2.  **Install dependencies**
    ```bash
    npm install
    ```

3.  **Run the development server**
    ```bash
    npm run dev
    ```

4.  Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

-   `src/app/` - Next.js App Router pages (Login, Dashboard).
-   `src/contexts/LazorkitContext.tsx` - React Context wrapping the LazorKit SDK for global state.
-   `src/lib/lazor-kit.ts` - (Mock) SDK implementation. **Replace with actual `lazor-kit` import in production.**
-   `src/components/ui/` - Reusable UI components.

## Tutorials

We have included step-by-step guides to help you implement these features in your own app:

1.  [**Creating a Passkey-based Wallet**](./tutorials/1-passkey-wallet.md)
    Learn how to initialize the LazorKit client and register users with passkeys.

2.  [**Implementing Gasless Transactions**](./tutorials/2-gasless-transactions.md)
    Learn how to send transactions without requiring the user to pay gas fees.

## License

MIT
