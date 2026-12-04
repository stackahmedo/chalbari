# Chalbari — Minimalist Direct-to-Home Rice Storefront

Chalbari is a modern, faster, minimalist redesign of **Chalnin.com**, reimagined as a crisp contemporary pantry storefront for farm-direct Bangladeshi rice varieties (fiber-rich red rice, daily staples, and aromatic polao grains). It streamlines discovery and repeat household ordering with bilingual EN/বাংলা support, instant on-card pack-size switching, a monthly family rice calculator, and a zero-friction slide-out cart supporting Cash on Delivery, bKash, and Nagad.

---

## User Review & Critical Decisions

> [!IMPORTANT]
> All core product, visual, and checkout preferences were confirmed during discovery and are locked into this blueprint. Review the architecture below and click **Proceed** to begin implementation, or share any adjustments before code generation begins.

- **Brand & Localization (Confirmed)**: Rebranded from Chalnin to **Chalbari (চালবাড়ি)** with an instant **EN / বাংলা** language toggle across every heading, product name, filter, cooking guide, and checkout step, priced transparently in BDT (`৳`).
- **Visual Direction (Confirmed)**: **Crisp Modern Pantry** — sunlit off-white canvas, deep paddy green primary accents, and charcoal typography, replacing cluttered marketplace banners with a calm, high-speed editorial storefront.
- **Checkout & Payment Flow (Confirmed)**: **Fast Slide-Out Cart & Checkout** supporting Cash on Delivery (COD), bKash, and Nagad with Dhaka vs. Nationwide delivery calculation, a free-delivery threshold indicator, and instant order confirmation receipts.
- **Fast-Shopping Features (Confirmed)**: All four prioritized capabilities are included:
  1. Instant `5kg` / `10kg` / `25kg` pack-size selector on every product card with live per-kg pricing.
  2. Instant live search and diet/variety filters (`All`, `Fiber & Health`, `Daily Staple`, `Aromatic & Polao`).
  3. Interactive **Monthly Family Rice Calculator & Repeat Refill Planner** with 1-click bundle add-to-bag.
  4. **Quick Product Detail Drawer** with grain profile, milling origin, cooking water ratio, and contiguous purchase controls.
- **Data Persistence (Default)**: Browser `localStorage` will persist the shopping bag, selected language, saved refill preferences, and recent order receipts for instant zero-login speed (no account wall required).

---

## 1. Overview & Core Concept

- **What It Does**: Chalbari connects Bangladeshi households directly with mill-fresh rice varieties originally popularized on Chalnin—such as Amon Full & Half Fiber Red Rice, Ganjia Full Fiber, Dinajpur Miniket, Jira Shail, Najirshail, and Chinigura Polao—inside a fast, single-page shopping experience with zero page reloads.
- **Target Audience / Persona**: Urban and suburban families in Dhaka and across Bangladesh who buy 10kg–50kg of rice monthly, health-conscious buyers seeking authentic unpolished/fiber-rich red rice (diabetic-friendly & weight management), and busy home cooks wanting dependable quality without navigating slow, cluttered grocery portals.
- **Key Value**: Cuts order time from several minutes of multi-page browsing down to under 20 seconds: select variety, toggle `5kg / 10kg / 25kg` right on the card, add to bag, and confirm with COD, bKash, or Nagad in a single slide-over drawer.

---

## 2. User Experience & Visual Design

### Key User Flows

1. **Instant Arrival & Discovery**:
   - Customers land on a focused split-screen Hero featuring a crisp editorial value proposition, direct route to the harvest catalog, and a concise sourcing highlight (mill-direct from Dinajpur, Naogaon & Sherpur; same-day Dhaka dispatch).
   - Immediately below, the **Catalog Toolbar** provides instant live search, category/diet tabs (`All`, `Fiber & Health`, `Daily Staple`, `Aromatic & Polao`), and sorting (`Featured`, `Price: Low to High`, `Highest Fiber`), plus the `EN / বাংলা` toggle cleanly placed inside the workspace bar so the top header stays uncluttered.
2. **Fast On-Card Shopping**:
   - Each card in the 3-column desktop grid leads with studio photography (`4:3` uniform aspect ratio), followed by unboxed origin/category metadata, product title, per-kg rate, an interactive `5kg | 10kg | 25kg` pack selector, and a direct **Add to Bag** CTA.
   - Clicking any product image or title opens the **Quick Product Detail Drawer** without leaving the page—displaying grain elongation, glycemic/fiber profile, milling origin, step-by-step cooking water ratio, pack-size selector, and Add to Bag button.
3. **Monthly Family Rice Calculator & Repeat Refill Planner**:
   - Below the catalog, an interactive planning band lets shoppers set household size (1–10 members), rice meals per day (1–3), and preferred grain mix (Daily Staple, Fiber Health, or Balanced Split).
   - It dynamically computes monthly consumption in kilograms, suggests the most economical sack combination (`25kg` / `10kg` / `5kg`), shows per-kg bulk savings, lets users choose a repeat cadence (`One-Time`, `Every 30 Days`, `Every 45 Days`), and adds the entire monthly plan to the cart in one click.
4. **Slide-Out Cart & Checkout**:
   - Adding any item updates the header bag counter immediately and reveals subtle toast feedback.
   - Opening the slide-over drawer shows itemized sacks, quantity steppers, a progress bar toward free Dhaka delivery (orders `৳2,500+`), and a seamless transition into the **Checkout View** inside the same drawer:
     - Customer details (Name, BD Mobile `01XXXXXXXXX`, Delivery Zone: Inside Dhaka `৳60` / Outside Dhaka `৳130`, Full Address).
     - Payment method selector: **Cash on Delivery**, **bKash**, or **Nagad** (selecting bKash/Nagad displays the merchant payment instructions and Transaction ID / sender number input).
     - Submission generates a persistent **Order Confirmation Receipt** (e.g., `Order #CB-4829 Confirmed`) with itemized breakdown, estimated delivery window, and printable/copyable summary.

### Visual Identity & Theme

- **Aesthetic Direction**: **Crisp Modern Pantry** — minimalist, calm, agricultural-editorial retail inspired by contemporary specialty food purveyors. High whitespace, hairline structural dividers, zero flash-sale noise, zero colored pill spam.
- **Color Palette & Mood (60-30-10 Discipline)**:
  - `--background` (60% Dominant Canvas): `#F9F8F5` (warm sunlit off-white, <3% saturation).
  - `--surface` (30% Structural Surface): `#FFFFFF` for cards and drawers, `#F2F0EA` for subtle secondary panels and product studio backdrops, with `#E6E3DA` 1px hairline borders.
  - `--foreground`: `#171A18` (deep charcoal ink) and `#5A625D` (muted slate-olive secondary copy).
  - `--primary` (10% Accent Budget): `#1B4332` (deep paddy green) with `#133124` hover state for primary CTAs, active tabs, and focus rings; `#9A6B2F` (muted golden husk) reserved sparingly for fiber/harvest highlights.
- **Typography & Hierarchy (2+1 Font Rule + Bangla Script Pairing)**:
  - *Display / Headings*: `Fraunces` (editorial organic serif, SemiBold 600) for calm culinary warmth and distinction.
  - *UI & Body Prose*: `Plus Jakarta Sans` paired seamlessly with `Hind Siliguri` for crisp, legible Bengali (`বাংলা`) rendering.
  - *Prices & Weights*: `tabular-nums` strictly enforced across all `৳` prices, per-kg unit rates, pack weights, and calculator totals for clean vertical alignment.
- **Layout & Component Discipline**:
  - **Top Bar Contract**: Strict single-row 3-zone header — Zone 1: `Chalbari` wordmark (single line); Zone 2: 4 concise links (`Catalog`, `Rice Calculator`, `Our Sourcing`, `Orders`); Zone 3: 1 primary action (`Bag (N)` button). All controls single-line (`whitespace-nowrap shrink-0`).
  - **Homepage Section Rhythm (4 Sections)**: `Hero` → `Catalog & Instant Filters` → `Monthly Rice Calculator & Sourcing Craft` → `Minimal Footer`.
  - **Product Imagery**: 6 bespoke, high-fidelity studio photographs generated in a single parallel batch (1 landscape hero composition of fresh Bangladeshi rice grains & ceramic bowls on raw linen + 5 studio `4:3` product shots for Fiber Red Rice, Miniket, Jira Shail, Chinigura Aromatic, and Najirshail). Remaining varieties use clean custom typographic grain-profile cards or matched photography with zero broken-image fallbacks.
  - **Zero-Pill Metadata**: Origins, fiber ratings, and harvest years render as quiet inline text separated by `·` (e.g., `Dinajpur · Full Fiber · Diabetic Friendly`).

### Interactive Feedback & Motion

- Routine hover lifts (`2px translateY`), filter switches, and pack-size price updates settle within `150–200ms` using smooth GPU-composited transforms (`transform`, `opacity`).
- Slide-over drawers (Product Detail, Cart/Checkout, Past Orders) animate cleanly from the right with backdrop blur, `Escape` key dismissal, and zero-latency DOM availability.
- Inline validation on checkout phone numbers and bKash/Nagad fields, empty-state guidance when search returns no matches (with 1-click "Reset Filters"), and subtle non-blocking toast confirmations on cart actions.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1: On-Card Pack-Size Switching (`5kg` / `10kg` / `25kg`) vs. Separate Product Listings**
  - *Chosen Approach*: Consolidate each rice variety into a single clean card with an interactive `5kg | 10kg | 25kg` segmented selector that immediately recalculates sack price and per-kg rate.
  - *Why*: Traditional rice sites like Chalnin often repeat the same variety across multiple listings for different weights, creating visual clutter and slow scrolling. Consolidating weights makes price-per-kg savings obvious and speeds up ordering.
  - *Alternatives Considered*: Requiring users to click into a separate page to pick sack size (adds unnecessary friction for repeat staple buyers).

- **Decision 2: Slide-Over Drawers for Product Details & Checkout vs. Multi-Page Routing**
  - *Chosen Approach*: Keep browsing, product inspection, cart management, and checkout in a single-page flow using slide-over drawers.
  - *Why*: Eliminates full-page transitions, preserves scroll position and active search/diet filters, and feels noticeably faster on both desktop and mobile networks.
  - *Alternatives Considered*: Separate `/product/:id` and `/checkout` pages (slower perceived speed and loses browse context).

- **Decision 3: Client-Side State with `localStorage` Persistence vs. Mandatory Login Backend**
  - *Chosen Approach*: Persist cart contents, language choice, refill planner configuration, and confirmed order receipts locally in the browser with a lightweight Orders Drawer to review past receipts.
  - *Why*: Bangladeshi grocery shoppers heavily favor guest checkout without password friction. Instant client-side state guarantees sub-50ms interactions while preserving cart items and order history across reloads.
  - *Alternatives Considered*: Requiring Firebase Auth sign-in before checkout (adds unnecessary drop-off friction for a fast minimalist storefront).

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

### Architecture & Component Diagram

```text
┌───────────────────────────────────────────────────────────────────────────┐
│                         Browser LocalStorage                              │
│   (Cart Items · Language EN/BN · Refill Plan · Confirmed Order History)   │
└───────────────────────────────────┬───────────────────────────────────────┘
                                    │ hydrate & sync
┌───────────────────────────────────▼───────────────────────────────────────┐
│                      App State & Bilingual Provider                       │
│  [lang: 'en'|'bn']  [search & diet filters]  [cart & drawer controllers]  │
└───────────┬───────────────────────┬───────────────────────┬───────────────┘
            │                       │                       │
            ▼                       ▼                       ▼
┌───────────────────────┐ ┌─────────────────────┐ ┌─────────────────────────┐
│   Top Bar (3-Zone)    │ │   Main Storefront   │ │   Slide-Over Drawers    │
│ ┌───────────────────┐ │ │ ┌─────────────────┐ │ │ ┌─────────────────────┐ │
│ │ Brand: Chalbari   │ │ │ │ Split Editorial │ │ │ │ Product Detail      │ │
│ │ Nav (4 links)     │ │ │ │ Hero Section    │ │ │ │ (Origin, Cooking    │ │
│ │ CTA: Bag (Count)  │ │ │ └────────┬────────┘ │ │ │  Ratio, Buy Module) │ │
│ └───────────────────┘ │ │          ▼          │ │ └─────────────────────┘ │
└───────────────────────┘ │ ┌─────────────────┐ │ │ ┌─────────────────────┐ │
                          │ │ Catalog Toolbar │ │ │ │ Cart & Checkout     │ │
                          │ │ Search · Tabs   │ │ │ │ (Stepper, Delivery, │ │
                          │ │ Sort · EN/বাংলা  │ │ │ │  COD/bKash/Nagad,   │ │
                          │ └────────┬────────┘ │ │ │  Order Receipt)     │ │
                          │          ▼          │ │ └─────────────────────┘ │
                          │ ┌─────────────────┐ │ │ ┌─────────────────────┐ │
                          │ │ 3-Col Product   │ │ │ │ Order History       │ │
                          │ │ Grid (5/10/25kg │ │ │ │ Drawer (Saved       │ │
                          │ │ On-Card Toggle) │ │ │ │ Receipts & Reorder) │ │
                          │ └────────┬────────┘ │ │ └─────────────────────┘ │
                          │          ▼          │ └─────────────────────────┘
                          │ ┌─────────────────┐ │
                          │ │ Monthly Family  │ │
                          │ │ Rice Calculator │ │
                          │ │ & Sourcing Band │ │
                          │ └────────┬────────┘ │
                          │          ▼          │
                          │ ┌─────────────────┐ │
                          │ │ Minimal Footer  │ │
                          │ └─────────────────┘ │
                          └─────────────────────┘
```

### Data Model & State

- **Rice Product Catalog (`Product`)**: Each item stores bilingual fields (`name: { en, bn }`, `subtitle`, `origin`, `cookingNotes`), category (`fiber` | `daily` | `aromatic`), nutritional attributes (`fiberLevel`, `glycemicNote`, `grainType`, `waterRatio`, `cookTimeMin`), image path, and structured weight variants (`5kg`, `10kg`, `25kg`) with exact sack price in BDT and computed `pricePerKg`.
  - Core Chalnin-inspired varieties included:
    1. *Amon Full Fiber Red Rice* (আমন ফুল ফাইবার লাল চাল) — Dinajpur
    2. *Amon Half Fiber Red Rice* (আমন হাফ ফাইবার চাল) — Dinajpur
    3. *Ganjia Full Fiber Rice* (গাঞ্জিয়া ফুল ফাইবার চাল) — Thakurgaon
    4. *Premium Miniket Rice* (প্রিমিয়াম মিনিকেট চাল) — Naogaon
    5. *Jira Shail Fine Rice* (জিরা শাইল চাল) — Bogura
    6. *Dinajpur Chinigura Polao* (দিনাজপুর চিনিগুঁড়া পোলাও) — Dinajpur
    7. *Old-Crop Najirshail* (পুরাতন নাজিরশাইল চাল) — Sherpur
    8. *Tipa Boro Daily Rice* (টিপা বোরো চাল) — Mymensingh
- **Cart Item (`CartItem`)**: Composite key (`productId + weightKg`), selected weight, unit sack price, quantity, and optional repeat cadence tag (`one-time` | `monthly` | `45-days`).
- **Confirmed Order (`OrderReceipt`)**: Unique order number (`#CB-XXXX`), timestamp, customer contact & delivery zone, payment method (`cod` | `bkash` | `nagad`) with optional transaction reference, line items, delivery fee, and grand total.

### Interactive Component & State Mapping

- **Language Switcher (`EN / বাংলা`)**: Updates context locale immediately, persists to `localStorage`, and switches all UI strings, product titles, cooking guides, and formatted BDT digits cleanly with zero layout shift.
- **Live Search & Category Filter Bar**: Filters products in real time across both English and Bengali names/origins (`Fiber & Health`, `Daily Staple`, `Aromatic & Polao`), applies sort order, and renders a clear empty state with one-click reset when no grains match.
- **Product Card Pack Selector**: Maintains local active weight state (`5 | 10 | 25`, defaulting to `10kg` or `5kg` for aromatic rice), dynamically updating the displayed sack price, per-kg unit rate, and bulk discount savings before pushing directly to Cart state with toast confirmation.
- **Quick Product Detail Drawer**: Opens from any card click with synced weight selection, cooking water-to-rice ratio guide, origin/harvest details, and contiguous Add to Bag CTA.
- **Monthly Family Rice Calculator**: Reactively computes `monthlyKg = members × mealsPerDay × 0.12kg × 30`, recommends optimal sack combinations (e.g., `1 × 25kg Miniket + 1 × 10kg Amon Full Fiber`), calculates monthly budget and bulk savings, and exposes a working **Add Monthly Plan to Bag** handler.
- **Cart, Checkout & Order History Drawers**: Supports quantity increment/decrement/remove, free-delivery threshold meter (`৳2,500`), validated BD mobile number (`01[3-9]XXXXXXXX`) and address fields, interactive COD / bKash / Nagad payment selection, instant order receipt generation, and a 1-click **Reorder** action inside the Orders Drawer.
