---
name: GearUp
colors:
  surface: '#faf8ff'
  surface-dim: '#d2d9f4'
  surface-bright: '#faf8ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f3ff'
  surface-container: '#eaedff'
  surface-container-high: '#e2e7ff'
  surface-container-highest: '#dae2fd'
  on-surface: '#131b2e'
  on-surface-variant: '#5b4039'
  inverse-surface: '#283044'
  inverse-on-surface: '#eef0ff'
  outline: '#907067'
  outline-variant: '#e4beb4'
  surface-tint: '#b02f00'
  primary: '#b02f00'
  on-primary: '#ffffff'
  primary-container: '#ff5722'
  on-primary-container: '#541200'
  inverse-primary: '#ffb5a0'
  secondary: '#006c49'
  on-secondary: '#ffffff'
  secondary-container: '#6cf8bb'
  on-secondary-container: '#00714d'
  tertiary: '#00628c'
  on-tertiary: '#ffffff'
  tertiary-container: '#007caf'
  on-tertiary-container: '#fcfcff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffdbd1'
  primary-fixed-dim: '#ffb5a0'
  on-primary-fixed: '#3b0900'
  on-primary-fixed-variant: '#862200'
  secondary-fixed: '#6ffbbe'
  secondary-fixed-dim: '#4edea3'
  on-secondary-fixed: '#002113'
  on-secondary-fixed-variant: '#005236'
  tertiary-fixed: '#c8e6ff'
  tertiary-fixed-dim: '#86cfff'
  on-tertiary-fixed: '#001e2e'
  on-tertiary-fixed-variant: '#004c6d'
  background: '#faf8ff'
  on-background: '#131b2e'
  surface-variant: '#dae2fd'
typography:
  display-lg:
    fontFamily: Lexend
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Lexend
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Lexend
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-caps:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
  button:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  3xl: 64px
  container-max: 1280px
  gutter: 24px
---

## Brand & Style
The design system is built for the "Modern Outdoor Adventure" persona: athletic, high-performance, and dependable. It bridges the gap between rugged utility and digital precision, targeting weekend warriors and professional explorers alike.

The visual style is **High-Contrast / Bold**, utilizing a stark off-white canvas to allow product imagery and tactical accents to pop. It borrows the clean, functional aesthetics of modern technical apparel—prioritizing clarity, rapid scanning of specifications, and high-impact calls to action. The interface should feel expansive, energetic, and ready for action.

## Colors
The palette is rooted in outdoor safety and natural contrast. 

- **Primary (Safety Orange):** Reserved strictly for primary conversion points and high-priority interactions. It evokes visibility and urgency.
- **Secondary (Emerald):** Used for success states, confirmed rental status, and secondary CTAs that imply growth or the "go" signal.
- **Neutral (Dark Slate):** Provides the structural foundation. Used for headings, heavy iconography, and deep-contrast UI shells to ensure maximum legibility.
- **Background (Off-white):** A soft, neutral surface that reduces eye strain compared to pure white while maintaining a clean, premium feel.

## Typography
This design system employs a tiered typography strategy to balance athletic energy with technical detail.

- **Lexend** is used for headlines. Its geometric clarity and wide apertures reflect the "Modern Outdoor" theme while remaining highly readable at large scales.
- **Inter** handles the heavy lifting for body copy and UI elements, providing a systematic and neutral tone that ensures functional clarity.
- **JetBrains Mono** is utilized for technical labels, specs (e.g., weight, dimensions), and rental status badges to evoke a "geared-up" and data-driven feel.

## Layout & Spacing
The layout follows a **Fluid Grid** model based on a 4px baseline. 

- **Desktop:** 12-column grid with 24px gutters and 48px minimum side margins.
- **Tablet:** 8-column grid with 24px gutters and 32px side margins.
- **Mobile:** 4-column grid with 16px gutters and 16px side margins.

Content should feel spacious. Use `xl` (32px) and `2xl` (48px) spacing for section verticality to maintain the "Outdoor" expansive feeling. For technical data tables and forms, tighten spacing to `sm` (8px) and `md` (16px) to maintain density and relationships.

## Elevation & Depth
The design system uses **Tonal Layers** combined with **Low-Contrast Outlines**. Rather than heavy shadows, depth is achieved through subtle border strokes and background shifts.

- **Level 0 (Background):** #F8FAFC.
- **Level 1 (Cards/Containers):** White (#FFFFFF) with a 1px border of #E2E8F0.
- **Level 2 (Interactive/Floating):** White (#FFFFFF) with a soft 8% opacity slate shadow and a 1px border of #CBD5E1.

Sticky widgets (like the booking bar) should utilize a backdrop-blur (12px) when overlapping content to maintain a modern, airy feel without losing structural presence.

## Shapes
The shape language is defined by the **Rounded** (12px) configuration. 

This specific radius provides a "friendly-rugged" balance—it's not as soft as a social app, but more modern than a strictly industrial tool. Use `rounded-xl` (24px) for featured large-scale components like hero image containers or prominent booking widgets to emphasize their priority.

## Components

### Buttons & Interactivity
- **Primary:** Solid #FF5722 with White text. Bold weight. Slight scale-down effect on press (0.98).
- **Secondary:** Outline #0F172A with 2px stroke. High contrast.
- **Ghost:** Transparent background with Slate text, becoming #F1F5F9 on hover.

### Rental Status Badges
- High-contrast, small-caps using **JetBrains Mono**.
- **Available:** Emerald background (10% opacity) with Emerald text.
- **Rented/Reserved:** Slate background (10% opacity) with Slate text.
- **Delayed:** Safety Orange background (10% opacity) with Orange text.

### Interactive Forms & Validation
- Inputs use a 1px border (#E2E8F0) that thickens and changes to #0F172A on focus.
- **Zod Validation Patterns:** Error states must trigger a subtle horizontal shake animation and display error text in a high-chroma red (#EF4444) using the `label-caps` style for maximum visibility.

### Tables & Lists
- **Responsive Tables:** On mobile, tables reflow into "Summary Cards". On desktop, use zebra-striping with #F8FAFC and #FFFFFF.
- Header cells should use `label-caps` for a technical, organized look.

### Sticky Booking Widget
- Placed at the bottom on mobile (full width) and as a floating sidebar on desktop.
- Must include a backdrop-blur effect and a distinct 1px top-border to separate it from scrolling content.