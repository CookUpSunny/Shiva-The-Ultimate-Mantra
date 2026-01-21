# Shiva Mantra Meditation App - Design Guidelines

## Brand Identity
**Purpose**: A sacred meditation companion for daily spiritual practice centered on Shiva mantras, combining immersive audio-visual experiences with gamified habit tracking to encourage consistent meditation.

**Aesthetic Direction**: Modern Spiritual Minimalism — a serene, reverent digital temple experience. Dark cosmic backgrounds with glowing saffron accents create sacred atmosphere. The app feels like entering a peaceful sanctuary, not a gamified wellness app.

**Memorable Element**: The animated Shiva/temple door entrance that opens to reveal the meditation experience — an unforgettable transition from mundane to sacred.

## Navigation Architecture
**Root Navigation**: Tab Navigation (3 tabs)
- **Meditate** (Home) - Center tab with core play/timer action
- **Progress** - Left tab for streaks and gamification
- **Wisdom** - Right tab for spiritual insights

**Screen List**:
1. Splash/Entry Screen (stack-only, shown on app open)
2. Meditate Screen (Meditate tab root)
3. Active Meditation Screen (modal from Meditate)
4. Progress Screen (Progress tab root)
5. Wisdom Screen (Wisdom tab root)
6. Settings Screen (modal from header)

## Screen-by-Screen Specifications

### Splash/Entry Screen
**Purpose**: Sacred entry point with Shiva animation/temple door intro
**Layout**:
- Full-screen Lottie animation (Shiva or opening temple doors)
- Transparent header, no navigation
- Auto-transitions to Meditate tab after animation (2-3s)
- Safe area: Full screen, animation respects insets.top/bottom

### Meditate Screen
**Purpose**: Launch meditation with timer presets
**Layout**:
- Transparent header with settings icon (top-right)
- Scrollable content:
  - Centered Shiva symbolic image/icon (static, not animated)
  - Large "Play Mantra" button (glowing saffron)
  - Timer preset chips below (5, 10, 15, 20, 60 mins)
  - Subtitle: "Choose duration or play freely"
- Background: Subtle cosmic gradient
- Safe area: top = headerHeight + Spacing.xl, bottom = tabBarHeight + Spacing.xl

**Components**: Image, primary action button, horizontal chip selector

### Active Meditation Screen
**Purpose**: Immersive meditation experience with audio and visuals
**Layout**:
- Full-screen looping background video (Himalayan landscapes, cosmic visuals)
- Overlay controls (center):
  - Current mantra name
  - Timer countdown (if preset selected)
  - Play/pause button (large, glowing)
  - Small close/minimize button (top-right corner)
- No tab bar (modal presentation)
- Safe area: Floating controls respect insets

**Components**: Video background (react-native-video), floating media controls, timer display

### Progress Screen
**Purpose**: Gamified meditation streak and level tracking
**Layout**:
- Default header with title "Your Journey"
- Scrollable content:
  - Stats cards: Current streak, total sessions, total minutes
  - Level progress bar with divine milestone names ("Seeker", "Devotee", "Sage")
  - Calendar heatmap showing meditation days
  - Achievements/badges section
- Safe area: top = Spacing.xl, bottom = tabBarHeight + Spacing.xl

**Components**: Stat cards, progress bar, calendar heatmap, badge list

### Wisdom Screen
**Purpose**: Spiritual insights and Shiva-related teachings
**Layout**:
- Default header with title "Sacred Wisdom"
- Scrollable list of wisdom cards:
  - Card title, excerpt, "Read More" expansion
  - Each card has subtle saffron accent border
  - Empty state: "More wisdom coming soon" with lotus illustration
- Safe area: top = Spacing.xl, bottom = tabBarHeight + Spacing.xl

**Components**: Expandable cards, scrollable list

### Settings Screen
**Purpose**: Notification preferences, audio settings
**Layout**:
- Default header with "Settings" title and close button (left)
- Scrollable form:
  - Daily reminder toggle + time picker
  - Audio volume slider
  - Mantra selection (if multiple available)
  - About/credits section at bottom
- Submit changes auto-saved
- Safe area: top = Spacing.xl, bottom = insets.bottom + Spacing.xl

**Components**: Toggle switches, time picker, slider, links

## Color Palette
- **Primary (Saffron Glow)**: `#FF6B35` (glowing saffron-orange for buttons, accents)
- **Secondary (Deep Blue)**: `#1A2A4E` (cosmic depth, headers)
- **Background**: `#0A0E1A` (rich dark cosmic base)
- **Surface**: `#1C2541` (elevated cards, slightly lighter than background)
- **Text Primary**: `#F5F5F5` (soft white for readability)
- **Text Secondary**: `#B8B8B8` (muted for descriptions)
- **Success/Streak**: `#4CAF50` (green for progress)
- **Border/Divider**: `#2D3561` (subtle separation)

## Typography
- **Headings**: Cinzel (serif, elegant, temple-inspired) - Bold, sizes: 28px, 22px, 18px
- **Body/UI**: Quicksand (rounded sans, spiritual softness) - Regular/Medium, sizes: 16px, 14px, 12px
- **Timer/Stats**: Poppins (clean, readable numbers) - SemiBold, size: 32px-48px

## Visual Design
- Buttons: Rounded (border-radius: 24px) with subtle glow (saffron shadow: `shadowColor: #FF6B35, shadowOpacity: 0.4, shadowRadius: 12`)
- Touchable feedback: Slight scale (0.95) + opacity (0.8)
- Cards: Rounded (12px), subtle elevation, dark surface color
- No emojis. Use Feather icons for navigation and actions.
- Floating action button (Play): shadowOffset {width: 0, height: 4}, shadowOpacity: 0.3, shadowRadius: 8

## Assets to Generate

**Required**:
1. **icon.png** - App icon with Shiva trishul (trident) or Om symbol in saffron on deep blue circle
2. **splash-icon.png** - Same as icon, shown during launch
3. **shiva-temple-door.json** - Lottie animation of ornate temple doors opening, used on Splash/Entry Screen
4. **shiva-symbol.png** - Static Shiva lingam or trishul illustration for Meditate Screen center
5. **cosmic-background.mp4** - Looping cosmic nebula/stars video for Active Meditation Screen background
6. **himalayan-landscape.mp4** - Looping serene mountain/temple landscape for Active Meditation Screen (alternate)
7. **empty-wisdom.png** - Lotus flower illustration for Wisdom Screen empty state
8. **badge-seeker.png** - Level 1 badge (simple lotus bud)
9. **badge-devotee.png** - Level 2 badge (blooming lotus)
10. **badge-sage.png** - Level 3 badge (radiant lotus with aura)

**Aesthetic Notes**: All assets use deep blue/saffron palette, soft glows, minimal line work. Avoid busy/clipart styles. Cosmic visuals should be slow, calming, ethereal.