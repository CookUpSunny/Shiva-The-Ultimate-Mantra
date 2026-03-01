# Shiva Meditation App

## Overview
A React Native Expo meditation app centered on Shiva mantras with immersive audio-visual experience, meditation timer, gamified progress tracking, and spiritual wisdom content. Uses bright glowing gold sanctuary theme evoking a divine sacred hallway of Lord Shiva.

## Recent Changes
- 2026-03-01: Major visual redesign — bright glowing gold sanctuary theme replacing dark cosmic theme
- 2026-03-01: Added Hindi/English lyrics toggle during active meditation sessions
- 2026-03-01: Added Shiva image background during active meditation (ImageBackground)
- 2026-03-01: Redesigned splash screen — glowing Shiva silhouette with dramatic golden light rays, 5-second hold
- 2026-03-01: Updated all screens (Meditate, Progress, Wisdom, Settings) with warm gold/saffron palette
- 2026-02-18: Added Stripe payment integration for donations (Apple Pay on native, payment sheet)
- 2026-02-18: Added session complete modal with donation prompt

## Project Architecture
- **Frontend**: Expo/React Native app in `client/` directory
- **Backend**: Express server in `server/` directory on port 5000
- **Database**: PostgreSQL (Neon-backed) for Stripe integration
- **Payments**: Stripe integration via `@stripe/stripe-react-native` (native) with web fallback

### Key Files
- `client/screens/ActiveMeditationScreen.tsx` - Main meditation screen with Shiva bg image, Hindi/English lyrics toggle, timer, play/pause, session complete modal with donation
- `client/screens/MeditateScreen.tsx` - Meditation home with duration selection, golden glow symbol
- `client/screens/ProgressScreen.tsx` - Streaks, levels, badges with white cards on gold bg
- `client/screens/WisdomScreen.tsx` - Spiritual wisdom + Maha Mrityunjaya Mantra
- `client/screens/SplashScreen.tsx` - Glowing Shiva silhouette splash with animated golden light rays, 5s hold
- `client/assets/shiva-silhouette-splash.png` - Shiva silhouette image for splash screen
- `client/screens/SettingsScreen.tsx` - Notifications, volume, about
- `client/constants/theme.ts` - Gold/saffron/warm brown color palette
- `client/lib/storage.ts` - AsyncStorage persistence
- `client/lib/stripe-provider.tsx` - Web stub (no-op) for Stripe
- `client/lib/stripe-provider.native.tsx` - Native Stripe provider and payment sheet hook
- `client/assets/shiva-meditation-bg.png` - Shiva image for meditation background
- `server/stripeClient.ts` - Stripe client credentials via Replit connector
- `server/webhookHandlers.ts` - Stripe webhook processing
- `server/routes.ts` - API routes (/api/donate, /api/stripe/publishable-key)

### Design
- Bright gold sanctuary theme (divine hallway of Lord Shiva)
- Colors: gold (#D4A843), saffron (#E8751A), warm brown (#5C3D1E), cream bg (#FDF5E6)
- White surface cards with subtle shadows on golden gradient backgrounds
- Custom fonts: Cinzel, Quicksand, Poppins
- StatusBar: dark (for light background)

### Important Notes
- `@stripe/stripe-react-native` is native-only; uses platform-specific files (.native.tsx vs .tsx) to avoid web import crashes
- Stripe webhook route registered BEFORE express.json() middleware
- App name: "Shiva Meditation" (not "Om Namah Shivaya")
- Hindi lyrics use Unicode Devanagari characters inline
- Shiva meditation background image copied from attached_assets to client/assets/
