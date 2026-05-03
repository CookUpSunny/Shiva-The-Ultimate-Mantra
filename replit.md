# Shiva Meditation App

## Overview
A React Native Expo meditation app centered on Shiva mantras with immersive audio-visual experience, meditation timer, gamified progress tracking, spiritual wisdom content, and premium subscription system. Uses bright glowing gold sanctuary theme evoking a divine sacred hallway of Lord Shiva.

## Recent Changes
- 2026-05-02: Sourced real public-web photos for all 25 temples. Saved to `client/assets/locations/temples/<id>.jpg` and wired into `TEMPLE_PHOTOS` static require map in `client/data/temples.ts`. Resolution order in `getLocationImageSource()`: per-location `imageUrl` override → `TEMPLE_PHOTOS[id]` → category fallback hero PNG.
- 2026-05-02: Added category-themed hero photos for Sacred Locations. Generated 3 cinematic 16:9 PNGs (`client/assets/locations/hero-{shiva,hindu,meditation}.png`). Added optional `imageUrl?: string` field to `SacredLocation` for per-temple curation, plus `CATEGORY_HEROES` map and `getLocationImageSource(loc)` helper in `client/data/temples.ts`. LocationDetailScreen hero now renders `ImageBackground` with dark gradient overlay + category chip. SacredLocationsScreen list cards now show 64px square thumbnail with corner category badge.
- 2026-05-02: Added Premium-only Sacred Locations / Temple Mode. New 5th tab "Sacred" (map-pin icon). Free users see beautiful locked preview card; premium users get curated dataset of 25 US Hindu/Shiva temples + meditation centers, GPS distance via expo-location, list/map view toggle (react-native-maps@1.18.0 with web fallback), filter chips (All/Shiva/Hindu/Meditation/Favorites), search by name/city/state/ZIP, location detail screen with Directions/Call/Website/Share/Save actions, Meditation Guidance section (best times, intention, session length 5/10/15/20/60), Temple Etiquette card (7 respectful guidelines), "Start Meditation Here" reusing ActiveMeditation flow with locationName/locationId tagging, location-tagged journal entries appear in Wisdom tab with red map-pin chip.
- 2026-05-02: Fixed web bundle crash from react-native-maps (missing MapWMSTile resolution). Created platform-specific module split: `client/lib/MapModule.ts` (native — re-exports MapView/Marker/PROVIDER_DEFAULT) and `client/lib/MapModule.web.ts` (web stub — returns null + isMapAvailable=false). SacredLocationsScreen now imports from `../lib/MapModule` so Metro auto-resolves the web stub on web. iOS/Android bundles unaffected.
- 2026-05-02: Added `FORCE_PREMIUM_PREVIEW` flag in `client/lib/premium.tsx` (currently `true` for preview). When true, PremiumProvider exposes isPremium=true regardless of StoreKit state — unlocks Sacred tab + all premium features for demo/preview. **Must be flipped to `false` before App Store submission.**
- 2026-05-02: Splash screen — added 3D glowing Trishul logo (shiva-trishul-logo.png) centered with golden halo glow + breathing scale + pulsing aura halos. Splash duration trimmed from ~8.6s to 5s (timer 5000, Ken Burns 4400ms, fade-out delay 4400ms).
- 2026-05-02: Replaced Stripe with Apple IAP (expo-iap / StoreKit 2). Rewrote client/lib/iap.ts with correct expo-iap API (fetchProducts type:'subs', requestPurchase type:'subs', ErrorCode enum, id/displayPrice fields). Fixed PremiumScreen.tsx field references. Updated backend routes.ts to accept transactionId+productId (no JWS). Created metro.config.js to stop Metro from crashing on transient Replit .local directories.
- 2026-04-27: Added 5 new premium features: 28 Day Challenge (ProgressTab), Meditation Journal (WisdomTab), Sacred Gallery with downloads (new GalleryTab), Change Image button during session, Sacred Mode properly gated
- 2026-04-27: Created ChallengeScreen.tsx (28-day grid, progress tracking), JournalScreen.tsx (CRUD entries, modal editor), GalleryScreen.tsx (5 images, download via expo-media-library)
- 2026-04-27: Added GalleryStackNavigator and GalleryTab to MainTabNavigator (4 tabs total)
- 2026-04-27: Added challenge card to ProgressScreen (navigates to ChallengeScreen), journal banner to WisdomScreen (navigates to JournalScreen)
- 2026-04-27: ActiveMeditationScreen: cycling background images (bgImageIndex state, SHIVA_IMAGES[1-15]), change-image button in top bar (premium: cycles images; free: navigates to Premium)
- 2026-04-27: Installed expo-media-library for gallery image downloads
- 2026-04-27: Added dark/light mode toggle in Settings (ThemeContext, persisted to AsyncStorage `@shiva_color_scheme`)
- 2026-04-27: MeditateScreen — all elements shifted to lower portion of screen (flex spacer + bottom tab clearance)
- 2026-03-02: Added Visual Packs system (Sacred Gold free, Cosmic Shiva/Himalaya Dawn/Mandala Loop/Temple Atmosphere premium)
- 2026-03-02: Added Sacred Mode — distraction-free meditation with rotating aura overlay, edge vignette, minimal UI
- 2026-03-02: Enhanced Progress screen with premium advanced stats (weekly heatmap, milestones, premium badges)
- 2026-03-02: Added Premium badge in MeditateScreen header (star icon for free users, PRO badge for premium)
- 2026-03-02: Added Sacred Mode toggle and Go Premium card to Settings screen
- 2026-03-01: Major visual redesign — bright glowing gold sanctuary theme replacing dark cosmic theme
- 2026-03-01: Added Hindi/English lyrics toggle during active meditation sessions
- 2026-03-01: Added Shiva image background during active meditation (ImageBackground)
- 2026-03-01: Redesigned splash screen — glowing Shiva silhouette with dramatic golden light rays, 5-second hold
- 2026-03-01: Updated all screens (Meditate, Progress, Wisdom, Settings) with warm gold/saffron palette

## Project Architecture
- **Frontend**: Expo/React Native app in `client/` directory
- **Backend**: Express server in `server/` directory on port 5000
- **Database**: PostgreSQL for IAP transaction records
- **Payments**: Apple In-App Purchase via expo-iap (StoreKit 2) — iOS only
- **Premium**: AsyncStorage-based premium state + StoreKit 2 receipt verification

### Key Files
- `client/screens/ActiveMeditationScreen.tsx` - Main meditation screen with Shiva bg image, Hindi/English lyrics toggle, timer, play/pause, Sacred Mode support, accepts locationName/locationId from Sacred Locations
- `client/screens/MeditateScreen.tsx` - Meditation home with duration selection, golden glow symbol
- `client/screens/ProgressScreen.tsx` - Streaks, levels, badges; premium users get weekly heatmap, milestones, premium badges
- `client/screens/WisdomScreen.tsx` - Spiritual wisdom + Maha Mrityunjaya Mantra
- `client/screens/SplashScreen.tsx` - Glowing Shiva silhouette splash with animated golden light rays, 5s hold
- `client/screens/SacredLocationsScreen.tsx` - Premium Temple Mode: locked preview for free users; for premium: search bar, filter chips, list/map toggle, location cards with distance + open/closed status. Lazy-loads react-native-maps to avoid web crash.
- `client/screens/LocationDetailScreen.tsx` - Sacred location detail: hero gradient with category icon, action row (Directions/Call/Website/Share/Save), About card, Meditation Guidance card with session length picker + Start Meditation Here button, Temple Etiquette card.
- `client/data/temples.ts` - Curated dataset of 25 US Hindu/Shiva temples + meditation centers (id, name, category, address, lat/lng, phone, website, hours, bestTimes, intention, description) + CATEGORY_LABELS
- `client/lib/locations.ts` - Distance helpers (haversine, formatDistance), open/closed status from hours, search filter, favorites in AsyncStorage `@shiva_sacred_favorites`, TEMPLE_ETIQUETTE constants
- `client/navigation/SacredLocationsStackNavigator.tsx` - Stack with SacredLocations + LocationDetail screens
- `client/screens/PremiumScreen.tsx` - Go Premium paywall with 2 tier cards (monthly/annual), IAP purchase flow, Apple-required disclosure text, Restore button, Privacy/ToS links
- `client/screens/VisualSettingsScreen.tsx` - Visual packs selection (5 packs, 4 premium-gated)
- `client/screens/SettingsScreen.tsx` - Notifications, volume, Sacred Mode toggle, Go Premium card, about
- `client/lib/iap.ts` - expo-iap service: initializeIAP, getSubscriptionProducts, purchaseSubscription, validateReceipt, restorePurchases, checkSubscriptionStatus, registerPurchaseListeners
- `client/lib/premium.tsx` - PremiumContext provider (isPremium, tier, purchaseMonthly, purchaseAnnual, restorePurchases)
- `client/lib/storage.ts` - AsyncStorage persistence (settings, meditation history, visual prefs, premium status)
- `client/constants/theme.ts` - Gold/saffron/warm brown color palette
- `client/navigation/RootStackNavigator.tsx` - Root stack with Premium and VisualSettings modal screens
- `client/navigation/MeditateStackNavigator.tsx` - Meditate stack with Premium badge in header
- `client/assets/shiva-meditation-bg.png` - Shiva image for meditation background
- `client/assets/shiva-silhouette-splash.png` - Shiva silhouette image (legacy splash)
- `client/assets/shiva-cosmic-splash.png` - Cosmic splash background image (currently used)
- `client/assets/shiva-trishul-logo.png` - 3D rendered glowing golden Trishul logo (transparent bg) shown centered on splash with halo glow + breathing animation
- `metro.config.js` - Metro bundler config; excludes .local dirs from file watcher (prevents Replit crash)
- `server/db.ts` - Drizzle ORM + Neon PostgreSQL client
- `server/routes.ts` - API routes (/api/iap/validate, /api/iap/notifications)
- `shared/schema.ts` - iap_transactions table (originalTransactionId, productId, expiresAt, validatedAt)

### Design
- Bright gold sanctuary theme (divine hallway of Lord Shiva)
- Colors: gold (#D4A843), saffron (#E8751A), warm brown (#5C3D1E), cream bg (#FDF5E6)
- White surface cards with subtle shadows on golden gradient backgrounds
- Custom fonts: Cinzel, Quicksand, Poppins
- StatusBar: dark (for light background)

### Premium System
- 2 tiers: Monthly (shiva_premium_monthly), Annual (shiva_premium_annual)
- Product IDs must match App Store Connect exactly
- Features: Visual Packs, Sacred Mode, Advanced Stats, Premium Badges, 28-Day Challenge, Meditation Journal, Sacred Gallery, Sacred Locations / Temple Mode
- Premium state stored in AsyncStorage key `@shiva_premium_status`
- PremiumProvider wraps App.tsx
- StoreKit 2 transactions validated server-side at POST /api/iap/validate
- Apple Server-to-Server notifications at POST /api/iap/notifications

### expo-iap API Notes (correct API — do not change)
- Products/subscriptions use `id` field (not `productId`) and `displayPrice` (not `localizedPrice`)
- `fetchProducts({ skus, type: 'subs' })` to load subscription products
- `requestPurchase({ type: 'subs', request: { apple: { sku, andDangerouslyFinishTransactionAutomatically: false } } })`
- `ErrorCode` is an enum (ErrorCode.UserCancelled, ErrorCode.AlreadyOwned, etc.)
- `PurchaseError` imported from `expo-iap/build/utils/errorMapping` — code field is optional

### Important Notes
- metro.config.js excludes `.local/**` from Metro's file watcher — prevents crash on Replit
- GalleryScreen.tsx has pre-existing TypeScript errors (createAssetFromImage, resolveAssetSource, cacheDirectory) — not blocking, skip
- App name: "Shiva Meditation"
- Hindi lyrics use Unicode Devanagari characters inline
- Sacred Mode: hides titles/lyrics/instructions, shows minimal timer + play button + rotating aura overlay
- PRIVACY_POLICY_URL and TERMS_URL in PremiumScreen are placeholder values — update before App Store submission
