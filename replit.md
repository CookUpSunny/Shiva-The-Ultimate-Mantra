# Shiva Meditation App

## Overview
A React Native Expo meditation app centered on Shiva mantras with immersive audio-visual experience, meditation timer, gamified progress tracking, and spiritual wisdom content. Uses modern spiritual minimalism design with dark cosmic backgrounds.

## Recent Changes
- 2026-02-18: Added Stripe payment integration for donations (Apple Pay on native, payment sheet)
- 2026-02-18: Added English mantra translation at bottom of ActiveMeditationScreen
- 2026-02-18: Enhanced logo glow effect (larger, brighter, shadow)
- 2026-02-18: Added session complete modal with donation prompt

## Project Architecture
- **Frontend**: Expo/React Native app in `client/` directory
- **Backend**: Express server in `server/` directory on port 5000
- **Database**: PostgreSQL (Neon-backed) for Stripe integration
- **Payments**: Stripe integration via `@stripe/stripe-react-native` (native) with web fallback

### Key Files
- `client/screens/ActiveMeditationScreen.tsx` - Main meditation screen with timer, animation, mantra translation, session complete modal
- `client/screens/MeditateScreen.tsx` - Meditation home with duration selection
- `client/screens/ProgressScreen.tsx` - Streaks, levels, badges
- `client/screens/WisdomScreen.tsx` - Spiritual wisdom + Maha Mrityunjaya Mantra
- `client/lib/storage.ts` - AsyncStorage persistence
- `client/lib/stripe-provider.tsx` - Web stub (no-op) for Stripe
- `client/lib/stripe-provider.native.tsx` - Native Stripe provider and payment sheet hook
- `server/stripeClient.ts` - Stripe client credentials via Replit connector
- `server/webhookHandlers.ts` - Stripe webhook processing
- `server/routes.ts` - API routes (/api/donate, /api/stripe/publishable-key)

### Design
- Dark mode only
- Colors: saffron (#FF6B35), deep blue (#1A2A4E)
- Custom fonts: Cinzel, Quicksand, Poppins
- Circular images, transparent headers with blur

### Important Notes
- `@stripe/stripe-react-native` is native-only; uses platform-specific files (.native.tsx vs .tsx) to avoid web import crashes
- Stripe webhook route registered BEFORE express.json() middleware
- App name: "Shiva Meditation" (not "Om Namah Shivaya")
