# Project Inventory & Analysis

## 1. Folder Tree
```text
Ecommerce
├── ecommerce-frontend/
│   ├── components/           # Reusable UI components
│   │   ├── admin/            # Admin dashboard components
│   │   └── e-commerce/       # Storefront components (Header, Footer, Sidebar, etc.)
│   ├── constants/            # Configuration constants and theme variables
│   ├── core/                 # Core layout wrappers and HOCs
│   ├── pages/                # Next.js pages for routing
│   ├── public/               # Static assets (images, icons)
│   ├── redux/                # State management
│   │   ├── actions/          # Redux action creators (API calls)
│   │   └── reducers/         # Redux reducers
│   ├── styles/               # Global SCSS styles
│   └── utils/                # Helper functions
└── ecommerce-backend/
    ├── src/
    │   ├── config/           # Database and third-party integrations (e.g., Google, Nodemailer)
    │   ├── controllers/      # Route handlers and business logic
    │   ├── middlewares/      # Express middlewares (auth, validation)
    │   ├── models/           # Mongoose schemas
    │   ├── routes/           # Express router definitions
    │   ├── utils/            # Shared utilities (error handlers, etc.)
    │   └── validators/       # Joi/Express-validator schemas
    └── package.json          # Backend dependencies
```

## 2. Routes (Backend API)
The backend exposes the following modular routes via Express routers:
- `/api/auth`: Login, signup, password reset, email verification, profile updates.
- `/api/admin`: Admin dashboard, retrieve all users, update passwords.
- `/api/categories`: CRUD operations for product categories.
- `/api/subcategories`: CRUD operations for subcategories.
- `/api/products`: CRUD operations for products.
- `/api/product-images`: Product image upload handling.
- `/api/reviews`: CRUD operations for product reviews.
- `/api/wishlist`: Add, view, or remove products from wishlist.
- `/api/cart`: Add, view, or remove products from the cart.
- `/api/orders`: Order placement, tracking, and admin status updates.

## 3. Components (Frontend)
- **Storefront Components (`components/e-commerce/`)**:
  - `Header`: Main navigation and search bar.
  - `Footer`: Page footer links.
  - `Sidebar`: Product filtering and category navigation.
  - `InfoBlock`: Promotional or informational banners.
  - `Instagram`: Instagram widget integration.
- **Admin Components (`components/admin/`)**:
  - Data tables for CRUD operations (Users, Products, Orders, Categories, Blogs, Feedback).
  - Form items, charts, and layout structural blocks for the dashboard.

## 4. Pages (Frontend)
Next.js dynamically routes these pages based on the `pages/` directory:
- **Authentication**: `/login`, `/register`, `/forgot`, `/reset`, `/verify`.
- **Shop & Discovery**: `/shop`, `/products`, `/categories`, `/search`, `/search-results`.
- **Shopping Flow**: `/cart`, `/wishlist`, `/billing` (checkout).
- **User Management**: `/account` (Profile settings and order history).
- **Admin Dashboard**: `/admin` (Metrics, product/user/category management).
- **Static/Informational**: `/home`, `/about`, `/contact`, `/faq`, `/blog`.

## 5. Layouts (Frontend)
- **Global Layout**: Handled in `pages/_app.js` using Next.js global application wrapping.
- **Storefront Layout**: Controlled by `components/e-commerce/Header` and `Footer`, combined with Next.js page components.
- **Admin Layout**: Wrapped in a specialized dashboard layout (`components/admin/layout`) to include admin sidebars, top navigation, and breadcrumbs.

## 6. API Services
- **Client**: `axios` is used directly inside Redux action creators (`redux/actions/`).
- **Configuration**: Base URLs and host settings are managed in `constants/config.js`.
- **Server**: Express.js REST API using MongoDB (Mongoose) for data persistence.

## 7. State Management
- **Library**: Redux (`react-redux`, `redux-thunk` for async actions, `reselect` for selectors).
- **Structure**: Logic is split across `actions/` and `reducers/`.
- **Modules**: State is deeply modularized by domains:
  - `auth` (Session, tokens, profile)
  - `products` (Listings, details)
  - `categories`
  - `orders` (Cart and placed orders)
  - `users` (Admin user management)
  - `blogs`, `feedback`, `alerts`

## 8. Missing Ecommerce Functionality
Based on an end-to-end analysis, the following standard ecommerce functionalities are missing or incomplete:
- **Payment Processing Completeness**: While Stripe is included in the frontend (`@stripe/react-stripe-js` on the `/billing` page), there are no corresponding backend webhook handlers or payment intent endpoints in the Express routes to securely process and validate transactions.
- **Shipping & Tax Calculation**: No backend schemas or frontend logic for dynamically calculating shipping costs, regional taxes, or handling multiple shipping addresses.
- **Real-Time Inventory Management**: While "out of stock" exists as a status, there is no robust backend logic to decrement stock quantities automatically when an order is placed, or to handle concurrency (overselling).
- **Discounts & Coupons**: Missing promotional code logic, discount application, and cart-level price reductions.
- **Transactional Emails**: Nodemailer is used for Authentication (verify/reset), but missing order confirmation, shipping updates, and cart abandonment emails.
- **Reviews UI Integration**: The backend has `reviewRoutes.js`, but it lacks comprehensive frontend integration for users to leave and read reviews directly on the product detail pages.
