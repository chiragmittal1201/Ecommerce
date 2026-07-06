# Frontend Design Blueprint

This document serves as the absolute visual and structural specification for rebuilding the customer-facing frontend. The legacy codebase will be discarded entirely. **Only the design, layouts, and component structures detailed below are to be preserved.**

---

## 1. Page Specifications

### Home
**Purpose:** The main entry point engaging users with featured collections, new arrivals, and content highlights.
**Layout:**
- Header (Navigation)
- Hero Banner (Full-width image carousel with text overlay)
- New Arrivals (Grid of product cards)
- Promo Section (Split layout with countdown timer and pricing)
- Top Selling Products (Masonry/Bento grid of promotional banners)
- Blog Highlights (Row of recent articles)
- Instagram Widget (Row of social images)
- Info Block (Features/guarantees)
- Footer
**Components Used:** Header, Footer, Carousel, Product Card, Countdown Timer, Banner Card, Article Card, Instagram Widget, Info Block.
**Responsive Behaviour:** 
- *Desktop:* Multi-column grids (4-col for products, 3-col for blogs).
- *Tablet:* Grids reduce to 2 columns. Hero text scales down.
- *Mobile:* Single column layout. Hero image adjusts aspect ratio.
**Animations:** Carousel slide transitions. Product card hover (image zoom, action icons slide in).
**Images:** Hero (16:9 widescreen), Product (1:1 square).

### Shop
**Purpose:** The main catalog for browsing all available products with filtering.
**Layout:**
- Header
- Breadcrumb
- Two-Column Layout:
  - Sidebar (Filters: Categories, Brands, Price Slider, Size)
  - Main Content (Active filters, Product Grid, Pagination)
- Footer
**Components Used:** Sidebar Filter, Breadcrumb, Product Card, Range Slider, Checkbox, Pagination.
**Responsive Behaviour:**
- *Mobile/Tablet:* Sidebar collapses into a modal or drawer accessible via a "Filter" button. Product grid becomes 2 or 1 column.

### Product Detail
**Purpose:** In-depth view of a single product to drive conversion.
**Layout:**
- Header
- Breadcrumb
- Top Section (Two columns: Image Gallery on left, Product Details on right)
- Description/Reviews Tabs (Full width)
- Related Products (Row)
- Footer
**Components Used:** Image Slider/Magnifier, Quantity Selector, Rating Stars, Tabs, Accordion, Product Card.
**Animations:** Image magnifier on hover. Tab sliding transitions.
**Images:** High-res product shots (1:1 or 3:4 aspect ratio).

### Category
**Purpose:** A specialized view of the Shop page filtered automatically by a specific category.
**Layout:** Visually identical to the **Shop** page, but with a contextual Hero banner or Title header indicating the current category.

### Cart
**Purpose:** Review items intended for purchase and view order totals.
**Layout:**
- Header
- Two-Column Layout:
  - Main (Cart Table with item image, name, quantity controls, price, remove button)
  - Sidebar (Order Summary: Subtotal, Shipping info, Total, Checkout Button)
- Footer
**Components Used:** Table, Quantity Selector, Button.
**Responsive Behaviour:** Table collapses into stacked card-like rows on mobile. Sidebar stacks below the main content.

### Wishlist
**Purpose:** Save items for later.
**Layout:**
- Header
- Single Column (Wishlist Table with item image, name, price, stock status, 'Add to Cart' button, remove button)
- Footer
**Components Used:** Table, Button.
**Responsive Behaviour:** Table collapses into cards on mobile.

### Checkout / Billing
**Purpose:** Collect user information and payment to finalize the order.
**Layout:**
- Header
- Login Prompt (Link for returning customers)
- Payment Method Selector (Toggle buttons: Credit Card, PayPal, Cash)
- Two-Column Layout:
  - Main (Billing Address Form: Name, Country, City, ZIP, Phone, Email)
  - Sidebar (Credit Card Form: Name, Card Number, Expiry, CVV, Submit Button)
- Footer
**Components Used:** Button Group, Form Inputs, Select Dropdowns, Checkbox, Masked Input.
**Responsive Behaviour:** Stacks into a single column on mobile.

### Account
**Purpose:** User dashboard for managing profile and viewing past orders.
**Layout:**
- Header
- Promo Banners (Row of two banners)
- Two-Column Layout:
  - Main (My Orders Table: Date, Product, Status, Price)
  - Sidebar (Profile Card: Avatar, Name, Email, Stats, Delivery Address, Payment Method, Billing Address)
- Footer
**Components Used:** Table, Avatar, Banner Card, Icon Button.

### Login / Register
**Purpose:** User authentication.
**Layout:**
- Split Screen or Centered Card layout.
- Logo, Title, Social Login Buttons, Divider ("or"), Form (Email, Password), Submit Button, Footer Links.
**Components Used:** Auth Card, Form Inputs, Social Buttons.

### Forgot / Reset Password
**Purpose:** Account recovery.
**Layout:** Centered Card layout containing a simple form (Email input for Forgot; New Password inputs for Reset).

### About / About Team
**Purpose:** Corporate information and team showcase.
**Layout:**
- Hero Banner (Text overlay)
- Text blocks (Mission, Vision)
- Team Grid (Avatars, Names, Roles, Social links)
**Components Used:** Hero Banner, Avatar Card.

### Contact
**Purpose:** Support and inquiries.
**Layout:**
- Map Header (Full width)
- Two-Column Layout:
  - Contact Form
  - Contact Details (Address, Phone, Email)
**Components Used:** Form Inputs, Map Component, Icons.

### FAQ
**Purpose:** Answer common questions.
**Layout:** Centered column of Accordion items categorized by topic.
**Components Used:** Accordion.

### Blog / Blog Article
**Purpose:** Content marketing and SEO.
**Layout (Blog):** Featured article (large), Grid of older articles, Pagination.
**Layout (Article):** Hero Image, Centered rich text content, Social share buttons, Author bio, Comments section.
**Images:** 16:9 landscape banners.

### Search / Search Results
**Purpose:** Find products quickly.
**Layout (Search):** Full-screen overlay or dropdown with a large input field.
**Layout (Results):** Identical to the **Shop** page, displaying query matches.

### Error Pages (404/500)
**Purpose:** Graceful failure states.
**Layout:** Centered content with a large graphic/illustration, error code, friendly message, and "Back to Home" button.

---

## 2. Global Design System

### Color Palette
- **Primary:** `#bd744c` (Copper/Brown - main accent color)
- **Secondary / Text Muted:** `#555555` / `#798892`
- **Text Color:** `#262626`
- **Background (Body):** `#ffffff`
- **Addition/Light BG:** `#f5f5f5`
- **Danger (Error):** `#fd5f00`
- **Success:** `#21ae8c`
- **Info:** `#1a86d0`
- **Warning:** `#fda700`

### Typography
- **Font Family:** `Montserrat`, sans-serif
- **Base Size:** `16px` (1rem)
- **Headings:** Normal weight (`400`) or Bold (`700`) depending on context.
- **Buttons:** Uppercase, Bold (`700`).

### Spacing & Layout
- **Grid Gutter:** `40px`
- **Content Padding:** `40px` (desktop), `15px` (mobile).

### UI Elements
- **Border Radius:** `0.3rem` (default), `0.35rem` (large), `0.25rem` (small).
- **Shadows:** Soft, subtle drop shadows on cards and dropdowns (`-1px 0 8px rgba(0, 0, 0, 0.2)`).
- **Buttons:** Solid primary background, outline variants, transparent icon buttons.
- **Inputs:** Simple borders, focus state highlights border color (`#4d90fe`).
- **Toast Style:** Floating notifications, right-aligned, color-coded (success/error).

---

## 3. Reusable Component Library

1. **Header (Navbar):** Fixed or sticky. Includes Logo, Desktop links, Search Icon, Cart/Wishlist icons with badge counters, Mobile hamburger menu.
2. **Footer:** Multi-column. Links, Newsletter signup, Social icons, Copyright.
3. **Product Card:** Image (1:1), Category (muted), Title, Price. Hover state reveals Add to Cart/Wishlist icons over the image.
4. **Category Card / Banner:** Image background, Text overlay, Call-to-action link.
5. **Quantity Selector:** `[-] [Number] [+]` inline layout.
6. **Breadcrumbs:** `Home > Category > Product` format.
7. **Pagination:** Standard numbered blocks with Prev/Next arrows.
8. **Rating Stars:** 5-star SVG row (filled/empty states).
9. **Sidebar Filter:** Accordion-style collapsible filter groups (Checkboxes, Range Sliders).
10. **Info Block / Guarantee:** Icon + Title + Subtitle layout (e.g., "Free Shipping").

---

## 4. Page Hierarchy

```text
Home
├── Shop
│   ├── Category (Filtered View)
│   └── Search Results
├── Product Detail
├── Cart
│   └── Checkout / Billing
├── Wishlist
├── Account
│   ├── Orders (Default)
│   └── Settings (Mocked)
├── Blog
│   └── Blog Article
├── Company
│   ├── About
│   ├── About Team
│   ├── Contact
│   └── FAQ
└── Authentication
    ├── Login
    ├── Register
    ├── Forgot Password
    └── Reset Password
```

---

## 5. Assets Inventory

- **Fonts:** Google Fonts - `Montserrat`
- **Icons:** SVG-based custom icons (e.g., `heart.svg`, `arrow-right.svg`, `close.svg`, `stars.svg`).
- **Logos:** Flatlogic standard branding (replace with actual brand).
- **SCSS Architecture (For Reference ONLY):** Variables (`_variables.scss`), Mixins (`_mixins.scss`), Theme Overrides (`_theme-variables.scss`).

---

## 6. Design Features to Keep

- The sophisticated, minimalist layout and whitespace usage.
- Product card hover animations (sliding action icons).
- The Copper/Brown (`#bd744c`) primary brand color accenting buttons and highlights.
- The 16:9 Hero carousel format.
- The clear, easy-to-read table layouts for Cart and Orders.
- The masonry/bento-grid style promo banners on the Homepage.
- The sticky Sidebar filter experience on the Shop page.

---

## 7. THINGS TO IGNORE (Do NOT Rebuild)

**The following legacy implementation details WILL NOT be reused and must be ignored during the rebuild:**

- Redux (Store, Thunks, Reducers)
- Axios implementation
- The newly built Services (`CartService`, `AuthService`, etc. - these will be rebuilt on the new stack)
- Authentication logic
- API calls and Endpoints
- Pages Router architecture
- Next.js version (10.x)
- Webpack 4 configurations
- Current folder structure
- Business logic (e.g., local storage cart fallback)
- `package.json` and all current dependencies
- Legacy lifecycle methods or Class components
- SSR implementation (`getServerSideProps`)
- Any backend URL configurations

*(End of Blueprint)*
