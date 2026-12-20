# Contemporary Fine Jewelry E-Commerce — 5-Page Master Build Prompt

> **Target Domain:** Luxury Contemporary Fine Jewelry E-Commerce  
> **Design Theme:** Pearl, Obsidian & Chrome  
> **Core Stack:** Next.js (App Router) · TypeScript · Tailwind CSS · Three.js / React Three Fiber (`@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`) · GSAP (`ScrollTrigger`, `SplitText`-style kinetic reveals) · Framer Motion · Lenis Smooth Scroll · Lucide Icons  
> **Strict Data Policy:** **ZERO DEMO DATA / ZERO MOCK PRODUCTS / ZERO PLACEHOLDER TEXT**  
> **Visual & Motion Bar:** **Awwwards SOTD-Level 3D WebGL Scenes + Kinetic 60fps Animations**

---

# PAGE 01 / 05 — MASTER SYSTEM PROMPT, ZERO-DEMO-DATA LAW & ARCHITECTURE

## 01 | Master System Prompt (Copy-Paste Top-Level Directive)

```text
Act as a Principal Creative Technologist, WebGL/Three.js Graphics Engineer, and Luxury Brand Art Director.

Build a breathtaking, Awwwards-grade Contemporary Fine Jewelry E-Commerce web application using Next.js (App Router), TypeScript, Tailwind CSS, React Three Fiber (Three.js), Drei, Postprocessing, GSAP (ScrollTrigger), Framer Motion, Lenis smooth scroll, and Lucide icons.

AESTHETIC DIRECTION ("Pearl, Obsidian & Chrome"):
- Architectural fine jewelry minimalism inspired by solid 925 sterling silver, 950 platinum, minimalist carabiner hardware clasps, optical refractive crystals, raw dark basalt stone, cool lavender silk, and frosted glassmorphism.
- Reject generic SaaS templates, cramped Amazon-style grids, warm traditional bridal gold styling, and flat static UIs.

NON-NEGOTIABLE LAW #1 — ZERO DEMO / FAKE DATA:
- DO NOT invent or hardcode fake products, fake SKUs, dummy prices, fake customer reviews, fabricated testimonials, made-up trust metrics ("10,000+ Happy Buyers"), placeholder brand stories, or Lorem Ipsum anywhere in the codebase.
- All brand identity, catalog items, categories, and media MUST be loaded dynamically through clean, strictly typed data contracts (`src/data/brand.ts`, `src/data/catalog.ts`, or a runtime JSON/CSV Atelier Data Loader).
- When no catalog items or brand records are populated yet, render intentional, gallery-grade architectural EMPTY STATES (with interactive 3D showcase previews and a clean client-side "Load Catalog / Atelier Studio" drawer to inject real items) — NEVER fall back to fake mock data.

NON-NEGOTIABLE LAW #2 — INSANE 3D & CINEMATIC ANIMATIONS:
- The visual motion and 3D experience must feel extraordinary and tactile—like a flagship interactive showcase on Awwwards or Codrops.
- Use real-time WebGL (React Three Fiber + custom GLSL shaders + PBR chrome/platinum & optical transmission glass materials + Bloom/ChromaticAberration postprocessing) paired with GSAP ScrollTrigger camera choreography, Framer Motion spring physics, magnetic custom cursor/loupe, kinetic split-text reveals, and Lenis inertia scrolling.
- Build procedural 3D meshes and shaders directly in code (no broken external .glb/.hdr URLs) so every 3D element renders crisply out of the box at 60fps, with graceful WebGL fallback and `prefers-reduced-motion` support.
```

---

## 02 | Strict Zero-Demo-Data Engineering Rules

Every component in the application must obey these rules without exception:

1. **Zero Hardcoded Catalog Items:** `src/data/catalog.ts` exports the strict TypeScript interfaces and an empty typed registry (`export const INITIAL_CATALOG: Product[] = [];`) ready to receive real data via JSON import, API/CMS endpoint, or direct config injection when the final challenge prompt drops.
2. **Zero Fabricated Metrics or Social Proof:** Never render fake star ratings (`4.9 ★ (238 reviews)`), fake countdown scarcity (`Only 2 left!`), fake sales counters, fake press logos, or invented customer quotes.
3. **Zero Placeholder Brand Copy / Lorem Ipsum:** `src/data/brand.ts` contains strictly structured config slots (e.g., `brandName`, `tagline`, `currency`, `contactEmail`) with clean structural defaults/keys—no invented filler essays or placeholder paragraphs.
4. **Gallery-Grade Architectural Empty States:**
   - **Empty Collection Grid:** Displays an interactive frosted-glass viewfinder frame with a subtle floating 3D crystal wireframe, clear status copy (`Collection Registry Empty — Import or Connect Live Catalog`), and an action button opening the **Atelier Data Importer** (allowing instant drag-and-drop JSON upload or manual item entry to test every filter, customizer, and cart flow with real data).
   - **Empty Cart Drawer:** Minimalist obsidian-and-glass layout with a gentle 3D/SVG orbital ring animation and direct scroll CTA.
   - **Empty Search / Zero Filter Matches:** Crisp typographic state with instant one-click filter reset.
5. **Zero Broken External Image Links:** Never hardcode random Unsplash URLs or dead stock links. Product slots must render uploaded/provided image assets cleanly, and fall back to the live interactive 3D procedural preview canvas if an item has no 2D photo attached.

---

## 03 | Modular Pivot-Ready Directory Architecture

```text
atelier-jewelry-3d/
├── src/
│   ├── app/
│   │   ├── layout.tsx                    # Cormorant Garamond + Plus Jakarta Sans, Lenis + CustomCursor providers
│   │   ├── globals.css                   # Pearl/Obsidian/Chrome CSS variables, glassmorphism, glint & noise shaders
│   │   └── page.tsx                      # Preloader -> Hero3D -> Collection -> Scroll3DStory -> Lookbook -> Footer
│   ├── types/
│   │   └── store.ts                      # Strict interfaces: BrandConfig, Product, MetalVariant, CartItem, Hotspot
│   ├── data/
│   │   ├── brand.ts                      # Single-file brand config slot (zero filler copy, instant 2-min brand pivot)
│   │   └── catalog.ts                    # Empty typed catalog registry + schema validator for JSON/CMS ingestion
│   ├── context/
│   │   ├── StoreDataContext.tsx          # Manages live catalog/brand state (localStorage/JSON import/API ready)
│   │   └── CartContext.tsx               # Persistent bag state, engraving metadata, gift-box option, totals
│   ├── components/
│   │   ├── three/
│   │   │   ├── HeroScene3D.tsx           # Full-bleed R3F Canvas: frosted transmission cube, chrome clasp, basalt, silk shader
│   │   │   ├── SilkShaderPlane.tsx       # Custom GLSL vertex/fragment shader for liquid lavender-pearl silk ripples
│   │   │   ├── ProceduralJewelryMesh.tsx # Procedural PBR 925 silver carabiner link, refractive crystal cube & orbit rings
│   │   │   ├── ScrollStoryCanvas3D.tsx   # Scroll-scrubbed 3D camera rig morphing materials across Craftsmanship chapters
│   │   │   └── StudioTurntable3D.tsx     # Interactive 360° Quick-View 3D product inspector with live PBR metal switching
│   │   ├── motion/
│   │   │   ├── PreloaderCurtain.tsx      # Cinematic viewfinder lock + metallic wipe entry sequence
│   │   │   ├── MagneticCursor.tsx        # Custom adaptive cursor morphing into ┌ ┐ └ ┘ loupe brackets on hover
│   │   │   ├── KineticText.tsx           # Masked split-line & 3D skew/rotateX typographic entrance reveals
│   │   │   └── TiltGlintCard.tsx         # 3D perspective cursor-tilt container with live specular light sweep
│   │   ├── layout/
│   │   │   ├── Navbar.tsx                # Scroll-morphing floating glass pill, Cmd+K search, Atelier Importer, Bag count
│   │   │   └── Footer.tsx                # Deep obsidian high-contrast footer with parallax oversized wordmark
│   │   ├── sections/
│   │   │   ├── HeroEditorial.tsx         # Viewfinder-framed kinetic headline overlaid on HeroScene3D
│   │   │   ├── CollectionGrid.tsx        # Dynamic filter tabs (layoutId), 3D tilt cards & gallery-grade empty state
│   │   │   ├── CraftStory.tsx            # Sticky split-scroll chapters synced to ScrollStoryCanvas3D camera keyframes
│   │   │   └── LookbookStage.tsx         # Asymmetric editorial frame with dynamic hotspot pins (data-driven)
│   │   └── overlays/
│   │       ├── QuickViewStudio.tsx       # Split modal: StudioTurntable3D + live PBR metal finish, sizing & engraving
│   │       ├── CartDrawer.tsx            # Spring-physics frosted slide-over bag, gift box toggle & printable receipt
│   │       ├── SearchOverlay.tsx         # Instant Cmd+K fuzzy search modal across loaded catalog records
│   │       └── AtelierDataModal.tsx      # Clean JSON/form loader to inject real brand/product data without touching code
└── next.config.ts                        # transpilePackages: ['three'] & image optimization config
```

---

# PAGE 02 / 05 — DESIGN SYSTEM THEME: "PEARL, OBSIDIAN & CHROME"

## 04 | Color Palette & Semantic Token System

| CSS Variable | Hex / RGBA Value | Semantic Role |
| :--- | :--- | :--- |
| `--bg-pearl` | `#F8F6FC` | Primary page canvas and bright editorial negative space |
| `--bg-silk` | `#ECE6F5` | Secondary alternating bands, card canvases, silk shader base |
| `--surface-glass` | `rgba(255, 255, 255, 0.56)` | Floating navbar, Quick-View studio, cart drawer (`blur(24px)`) |
| `--surface-glass-dark` | `rgba(20, 18, 27, 0.72)` | High-contrast 3D HUD controls and dark glass overlays |
| `--ink-obsidian` | `#14121B` | Primary typography, primary CTAs, footer canvas, basalt tones |
| `--ink-stone` | `#5B566B` | Technical specs, secondary labels, inactive filter states |
| `--accent-chrome` | `#D7D5E2` | Metallic trims, hairline rules, chrome reflections |
| `--accent-glint` | `#C7B8EA` | Specular bloom aura, active sparkle icons, orbital ring glow |
| `--border-hairline` | `rgba(20, 18, 27, 0.14)` | `1px` pill badges, corner viewfinder brackets, minimal dividers |

---

## 05 | Editorial Typography Scale & Kinetic Pairing Rules

| Role | Font Family | Sizing & Weight | Tracking / Leading & Motion Rule |
| :--- | :--- | :--- | :--- |
| **Hero Display** | *Cormorant Garamond* | `clamp(3.2rem, 7.2vw, 6.5rem)` · `300 / 400` | `-0.025em` / `1.00` · Mix upright & *italic* words · Masked 3D `rotateX` reveal |
| **Section Heading** | *Cormorant Garamond* | `2.25rem – 3.5rem` · `400` | `-0.015em` / `1.08` · Scroll-triggered split-line clip reveal |
| **Pill / Eyebrow** | *Plus Jakarta Sans* | `11px – 12px` · `500` | `+0.26em` / `1.0` · Uppercase · Paired with SVG four-point star (`✦`) |
| **Body & Specs** | *Plus Jakarta Sans* | `14px – 16px` · `400` | `0em` / `1.65` · Constrained to `58ch` max width for editorial balance |
| **Prices / Indices** | *Plus Jakarta Sans* | `13px – 15px` · `500` | `font-variant-numeric: tabular-nums` · `+0.08em` · Rolling digit odometer transitions |

---

## 06 | Signature Optical Motifs

* **Viewfinder Loupe Brackets (`┌ ┐ └ ┘`):** Four crisp `12px × 12px` `1px` L-brackets framing the hero headline and interactive product cards. On hover, brackets snap inward by `5px` with spring physics while the custom cursor locks onto the element.
* **Sparkle Hairline Pills (`✦`):** Rounded `1px` hairline pills anchored by a rotating four-point star SVG for collection indices, material purity badges, and 3D camera state indicators.
* **True Optical Glassmorphism:** `24px` backdrop blur + `saturate(160%)` + `1px` inner specular top edge (`inset 0 1px 0 rgba(255,255,255,0.88)`) paired with a subtle micro-grain noise overlay so glass surfaces feel physical rather than flat.
* **Specular Metallic Glint:** Cursor-tracking radial sheen and angled `120deg` chrome light sweeps across primary obsidian buttons and hovered cards.

---

## 07 | Core Styling & Motion Tokens (`src/app/globals.css`)

```css
@import "tailwindcss";

:root {
  --bg-pearl: #F8F6FC;
  --bg-silk: #ECE6F5;
  --surface-glass: rgba(255, 255, 255, 0.56);
  --surface-glass-dark: rgba(20, 18, 27, 0.72);
  --ink-obsidian: #14121B;
  --ink-stone: #5B566B;
  --border-hairline: rgba(20, 18, 27, 0.14);
  --accent-chrome: #D7D5E2;
  --accent-glint: #C7B8EA;
  --ease-luxury: cubic-bezier(0.22, 1, 0.36, 1);
}

html.lenis, html.lenis body { height: auto; }
body {
  background: var(--bg-pearl);
  color: var(--ink-obsidian);
  overflow-x: hidden;
  -webkit-font-smoothing: antialiased;
}

.glass-panel {
  background: var(--surface-glass);
  backdrop-filter: blur(24px) saturate(160%);
  -webkit-backdrop-filter: blur(24px) saturate(160%);
  border: 1px solid rgba(255, 255, 255, 0.76);
  box-shadow:
    0 24px 60px -24px rgba(20, 18, 27, 0.16),
    inset 0 1px 0 rgba(255, 255, 255, 0.88);
}

.metallic-glint { position: relative; overflow: hidden; }
.metallic-glint::after {
  content: "";
  position: absolute;
  inset: 0;
  transform: translateX(-130%) skewX(-22deg);
  background: linear-gradient(120deg, transparent 20%, rgba(255, 255, 255, 0.6) 50%, transparent 80%);
  transition: transform 0.78s var(--ease-luxury);
  pointer-events: none;
}
.metallic-glint:hover::after { transform: translateX(130%) skewX(-22deg); }

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

# PAGE 03 / 05 — CRAZY 3D WEBGL ARCHITECTURE & SHADER SPECIFICATION

## 08 | Full-Viewport Interactive Hero 3D Scene (`HeroScene3D.tsx`)

Build a dedicated, performance-tuned React Three Fiber (`<Canvas dpr={[1, 2]} gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}>`) scene that visually blows judges away within the first 2 seconds:

1. **Refractive Frosted Crystal Cube (Centerpiece Core):**
   - Procedural chamfered/rounded box (`<RoundedBox args={[1.65, 1.65, 1.65]} radius={0.18} smoothness={6}>`) rendered with Drei's **`<MeshTransmissionMaterial>`**:
     - `transmission={0.98}`, `thickness={1.4}`, `roughness={0.16}`, `ior={1.52}`, `chromaticAberration={0.08}`, `anisotropy={0.35}`, `distortion={0.18}`, `distortionScale={0.25}`, `color="#F3EEFF"`.
   - Slow perpetual levitation (`<Float speed={1.8} rotationIntensity={0.45} floatIntensity={0.6}>`) plus magnetic pointer follow (`THREE.MathUtils.lerp` on rotation & position).
2. **Interlocking Chrome / Platinum Carabiner Link:**
   - Procedurally constructed elongated torus/capsule clasp geometry (`ExtrudeGeometry` or dual-torus architectural link) orbiting or interlocking near the crystal centerpiece using ultra-crisp PBR metal (`metalness={1.0}`, `roughness={0.08}`, `clearcoat={1.0}`, `envMapIntensity={2.2}`).
3. **Luminous Specular Orbital Ring & Star Flares:**
   - Tilted thin torus halo (`TorusGeometry` with additive emissive shader or high-emissive bloom ring) circling the crystal cube, paired with orbiting micro-sparkle particles (`<Sparkles count={48} scale={5} size={2.2} speed={0.35} color="#FFFFFF" />`).
4. **Procedural Dark Basalt Stone Pedestal:**
   - Displaced icosahedron (`IcosahedronGeometry` with Simplex/Perlin vertex noise in `useMemo`) positioned directly beneath the levitating cube with rough matte charcoal PBR (`color="#1C1A24"`, `roughness={0.92}`, `metalness={0.12}`) to anchor the raw-vs-refined contrast.
5. **Custom GLSL Liquid Lavender-Silk Shader Backdrop (`SilkShaderPlane.tsx`):**
   - Full-background curved plane behind the objects running a smooth custom vertex + fragment shader that generates flowing, pearlescent silk folds rippling subtly in response to pointer coordinates and scroll velocity (`uTime`, `uMouse`, `uScrollVelocity`).
6. **Procedural Studio Lighting & Post-Processing:**
   - Use Drei's `<Environment resolution={256}>` composed of procedural `<Lightformer>` strips (overhead softbox, lavender rim strip, sharp specular key light) — **zero external `.hdr` downloads that could fail or lag**.
   - Wrap with `@react-three/postprocessing` `<EffectComposer multisampling={4}>`: subtle selective `<Bloom luminanceThreshold={1.05} mipmapBlur intensity={0.65} />`, hairline `<ChromaticAberration offset={[0.0006, 0.0006]} />` triggered lightly on fast scroll velocity, and delicate `<Vignette darkness={0.22} />`.

---

## 09 | Scroll-Scrubbed 3D Camera Choreography (`ScrollStoryCanvas3D.tsx`)

Drive the 3D scene directly via **GSAP ScrollTrigger** + Lenis scroll progress (`0.0 -> 1.0`) so scrolling through the **Craftsmanship Story** physically transforms the 3D artwork in real time:

* **Chapter 01 (0% – 33% Scroll — Raw Mineral Origin):** Camera pushes low across the displaced dark basalt stone with dramatic rim lighting; wireframe/faceted geometric lines pulse subtly over the mineral surface.
* **Chapter 02 (33% – 66% Scroll — Architectural Hardware):** Camera smoothly orbits 120° upward into a macro close-up of the interlocking 925 silver / platinum carabiner clasp; studio `<Lightformer>` strips sweep horizontally to create liquid chrome reflections across the clasp bevels.
* **Chapter 03 (66% – 100% Scroll — Optical Light Refraction):** Camera pulls into an elevated dramatic angle as the frosted crystal cube fractures slightly along a controlled exploded-view offset, revealing an inner faceted octahedron core glowing with selective Bloom and chromatic dispersion.

---

## 10 | Interactive 360° Studio Turntable (`StudioTurntable3D.tsx`)

Inside the **Quick-View & Bespoke Customizer Modal**, embed a dedicated interactive 3D studio stage:

* **Direct Manipulation:** Smooth `<PresentationControls>` / `<OrbitControls enableZoom={true} enablePan={false} dampingFactor={0.06} />` with `<ContactShadows>` resting on a pearl-silk studio floor.
* **Live Real-Time PBR Metal Switching:** Clicking `925 Sterling Silver`, `18k White Gold`, or `950 Platinum` smoothly animates material `color`, `metalness`, `roughness`, and `envMapIntensity` in real time using GSAP/lerp inside `useFrame` (zero harsh snapping).
* **Live 3D Engraving Projection:** Typing into the optional custom engraving input renders a real-time HTML5 `<canvas>` bump/albedo `CanvasTexture` mapped directly onto the flat bevel of the 3D clasp bar—so the user sees their custom text physically etched into the rotating 3D metal.
* **3D / 2D Media Toggle:** If a loaded product includes real photography, provide a sleek glass pill toggle (`[ 2D Editorial | 360° 3D Studio ]`) so judges can inspect both seamlessly.

---

# PAGE 04 / 05 — CRAZY MOTION SYSTEM, STOREFRONT FLOWS & MICRO-INTERACTIONS

## 11 | Signature Animations & Micro-Interaction Choreography

| Component / System | Trigger | Exact Animation & Physics Behavior | Timing / Easing |
| :--- | :--- | :--- | :--- |
| **Preloader Curtain** | Initial Load | Corner brackets `┌ ┐ └ ┘` snap from edges to center -> SVG sparkle pulse -> dual silk curtain vertical clip-path split revealing the live 3D Hero | `1.35s` total · `expo.inOut` |
| **Magnetic Loupe Cursor** | Global Pointer | Smooth `lerp(0.14)` dot + outer ring; snaps and expands into animated corner viewfinder brackets (`┌ ┐ └ ┘`) with contextual labels (`EXPLORE`, `INSPECT 3D`, `DRAG`) over interactive targets | `60fps` RAF loop |
| **Hero Kinetic Headline** | Post-Preloader | Masked line-by-line + word-level `y: 110% -> 0%`, `rotateX: 28deg -> 0deg`, `opacity: 0 -> 1` with `0.07s` stagger | `0.85s` · `cubic-bezier(0.22,1,0.36,1)` |
| **Velocity Scroll Skew** | Lenis Scroll | Subtle vertical velocity-reactive skew (`±2.5deg` clamped) on editorial grid columns and marquee typography bands | Continuous spring-damped |
| **Category Filter Tabs** | Tab Click | Framer Motion shared `layoutId="activeTabPill"` obsidian capsule glide + staggered card spring reflow (`layout`) | `0.42s` · `easeLuxury` |
| **3D Tilt Product Cards** | Pointer Hover | Real-time 3D perspective tilt (`rotateX/Y ±8deg`), cursor-tracked radial specular highlight, corner viewfinder brackets tightening `5px` inward, frosted quick-action dock slide-up | Spring `stiffness: 220, damping: 22` |
| **Rolling Odometer Price** | Variant Switch | Tabular digits roll vertically on currency or metal-finish price recalculations | `0.38s` · `easeLuxury` |
| **Magnetic Buttons** | Pointer Proximity | Button container and inner text translate independently (parallax depth) toward cursor within a `32px` magnetic radius, springing back on leave | Spring `stiffness: 300, damping: 18` |
| **Frosted Cart Drawer** | Open / Close | Right-edge slide (`x: 100% -> 0`) + background page subtle scale-down (`scale: 1 -> 0.975`, `borderRadius: 0 -> 20px`) for native depth | `0.48s` · `easeLuxury` |

---

## 12 | Storefront Sections & End-to-End Commerce Flows

### A. Scroll-Morphing Glass Navigation (`Navbar.tsx`)
* Starts full-width transparent at `scrollY = 0` with minimal hairline border; past `48px` scroll, smoothly morphs into a centered floating frosted pill (`max-w-6xl`, `rounded-full`, `.glass-panel`).
* Contains: Brand Wordmark slot (from `brand.ts`), 4 smooth-scroll section links with magnetic underline indicators, `Cmd+K` Search trigger, Currency toggle (`INR ₹` / `USD $`), **Atelier Data Studio** icon (for loading real JSON/product data), and **Bag** trigger with live animated badge.

### B. Full-Viewport Editorial Hero (`HeroEditorial.tsx`)
* Overlays viewfinder-framed kinetic typography (`┌ ┐ └ ┘`) and a hairline sparkle pill directly over the live interactive `HeroScene3D` canvas.
* Includes an interactive HUD toggle in the bottom-right (`[ DRAG 3D OBJECT ]` hint + subtle soundless lighting-preset switcher: `Pearl Daylight` / `Obsidian Studio`) so visitors can play with the 3D scene right on arrival.
* Dual magnetic CTAs: solid Obsidian primary pill (`Explore Collection →`) with `.metallic-glint` + ghost glass secondary pill (`3D Studio Customizer`).

### C. Data-Driven Collection Grid (`CollectionGrid.tsx`)
* Dynamically derives filter categories from whatever real products exist in `StoreDataContext` (never hardcoding empty fake categories).
* Each loaded product card uses `TiltGlintCard` (`4:5` portrait ratio), hover secondary-angle crossfade (or mini 3D wireframe shimmer), viewfinder bracket lock, and instant `Quick View` / `+ Bag` actions.
* **When `products.length === 0`:** Renders the architectural **Zero-Demo-Data Empty State**—a centered frosted glass showcase card with a subtle animated 3D crystal badge, explaining that no mock items are injected, with a single button to open the **Atelier Data Importer** (paste JSON or add a live product item instantly).

### D. Quick-View & Bespoke Customizer (`QuickViewStudio.tsx`)
* Split frosted modal: Left 55% = `StudioTurntable3D` (with toggle to 2D loupe-zoom gallery when product photos exist). Right 45% = dynamic material specs, live PBR metal finish selector, size/length pill matrix, real-time 3D clasp engraving input (max 12 chars), and a 3-state tactile Add-to-Bag button.

### E. Frosted Slide-Over Bag & Receipt (`CartDrawer.tsx`)
* Persists bag items, selected metal finish, size, and engraving text in `localStorage`.
* Includes crisp `+/-` steppers, `AnimatePresence` row collapse on removal, a toggleable **Frosted-Cube Gift Box** packaging option with custom gift note input, and a sleek 2-step simulated checkout generating a clean editorial **Atelier Receipt Card** with a dynamically generated timestamped reference ID.

### F. High-Contrast Obsidian Footer (`Footer.tsx`)
* Deep `#14121B` obsidian canvas with pearl typography, hairline newsletter dispatch input, clean structural links driven from `brand.ts`, and an oversized parallax-scrubbed brand wordmark spanning the bottom viewport.

---

# PAGE 05 / 05 — STRICT DATA CONTRACTS, RUNTIME IMPORTER & VERIFICATION

## 13 | Strictly Typed Zero-Demo-Data Schemas (`src/types/store.ts`)

```ts
export interface BrandConfig {
  name: string;                    // Injected once final brand name is chosen/revealed
  eyebrowBadge: string;            // e.g., "ARCHIVE — 001"
  heroHeadlineUpright: string;     // Editorial upright line
  heroHeadlineItalic: string;      // Editorial italic emphasis line
  defaultCurrency: 'INR' | 'USD';
  exchangeRateUSD: number;
  navLinks: { label: string; href: string }[];
}

export interface MetalVariant {
  id: string;
  label: string;
  swatchHex: string;
  metalness: number;               // Drives live 3D PBR material
  roughness: number;               // Drives live 3D PBR material
  priceDelta: number;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: string;
  basePrice: number;
  hallmark: string;
  weightGrams?: number;
  shortSpec: string;
  description: string;
  sizes: string[];
  metalVariants: MetalVariant[];
  engravable: boolean;
  geometryPreset: 'carabiner-chain' | 'crystal-cube' | 'orbit-ring' | 'facet-stud';
  images: string[];                // Optional real photo URLs/paths; falls back to 3D Studio mesh
}
```

---

## 14 | Runtime Atelier Data Importer (`AtelierDataModal.tsx`)

To guarantee **zero hardcoded demo data** while still letting you test and showcase every single e-commerce flow instantaneously:

1. **Zero Pre-Populated Mock Items:** On fresh build, `src/data/catalog.ts` exports an empty array (`[]`)—so zero fake items ever ship in your bundle.
2. **One-Click JSON / Form Ingestion:** Clicking the discreet **Atelier Studio (`+ Data`)** button in the navbar (or inside the empty collection state) opens a frosted modal where you can:
   - Paste or upload a valid `catalog.json` matching the `Product[]` schema (validated cleanly with clear error messages), **OR**
   - Add real product entries via a minimal form (Name, SKU, Category, Price, Hallmark, `geometryPreset`, and optional local image upload via `FileReader` / data URL), persisting cleanly to `localStorage`.
3. **Instant Final-Hint Adaptation (< 5 Minutes):** The moment Hints 004–005 or the official Problem Statement drop on Sunday, simply paste the official brand identity into `src/data/brand.ts` and the official catalog/assets into `src/data/catalog.ts` (or upload via JSON)—every 3D stage, filter tab, customizer, and animation adapts automatically.

---

## 15 | Performance Budget & 3D Stability Guardrails

* **60fps Frame Budget:** Cap canvas `dpr={[1, 2]}`, use procedural `<Lightformer>` environment maps instead of heavy 4K HDRIs, memoize all `BufferGeometry` and shader uniforms (`useMemo`), and pause offscreen R3F `<Canvas>` loops (`frameloop="demand"` or IntersectionObserver visibility gating) so Hero and Story canvases never compete for GPU cycles simultaneously.
* **WebGL Graceful Fallback:** Wrap every `<Canvas>` in a React `ErrorBoundary` + WebGL context check that falls back cleanly to a high-craft CSS glassmorphic & radial-glint visual if a judge opens the URL on a restricted/headless browser.
* **Clean Hydration & TypeScript:** Dynamically import all Three.js/R3F components with `next/dynamic(..., { ssr: false })` to guarantee zero Next.js SSR/hydration errors.

---

## 16 | Pre-Submission Judging Verification Checklist

| Visual & 3D Craft | Data Hygiene & Engineering |
| :--- | :--- |
| `[ ]` **Hero 3D Impact:** Frosted transmission cube, chrome clasp, basalt & silk shader render at 60fps | `[ ]` **Strict Zero Demo Data:** Zero hardcoded fake products, reviews, counters, or Lorem Ipsum |
| `[ ]` **Scroll Choreography:** GSAP ScrollTrigger smoothly morphs 3D camera across Craftsmanship chapters | `[ ]` **Graceful Empty States:** Empty catalog, cart, and search look intentional and editorial |
| `[ ]` **3D Studio Customizer:** Live PBR metal switching & real-time 3D engraving texture work cleanly | `[ ]` **Data Importer Ready:** JSON/form loader injects real catalog items cleanly without reloads |
| `[ ]` **Micro-Interactions:** Magnetic loupe cursor, 3D tilt cards, glint sweep, Lenis smooth scroll active | `[ ]` **Production Hygiene:** Zero console/hydration errors; live Vercel deployment + mobile tested |
