# Frontend ↔ Backend Integration Map

This document outlines the required integration changes between the existing Next.js frontend and the newly refactored Node.js backend.

## 1. Authentication Pages

### Login Page
- **Route:** `/login`
- **Component file:** `pages/login/index.js`
- **Redux action file:** `redux/actions/auth.js` (`loginUser`)
- **Current API endpoint:** `POST /auth/signin/local`
- **Target Backend endpoint:** `POST /api/auth/login`
- **Request body diff:** Frontend sends `{ email, password }`. Backend expects `{ emailOrPhone, password }`.
- **Response structure diff:** Frontend expects `res.data` to be a string token. Backend returns `{ success: true, message: "Login Successful", token, role }`.
- **Estimated effort:** Medium change (need to update Redux action payload format, endpoint URL, and response handling).

### Registration Page
- **Route:** `/register`
- **Component file:** `pages/register/index.js`
- **Redux action file:** `redux/actions/auth.js` (`registerUser`)
- **Current API endpoint:** `POST /auth/signup`
- **Target Backend endpoint:** `POST /api/auth/signup`
- **Request body diff:** Frontend sends `creds` with email/password. Backend expects `{ name, email, phone, address, state, city, password }`.
- **Response structure diff:** Frontend expects success status. Backend returns `{ success, message, user }`.
- **Estimated effort:** Major rewrite (Frontend UI needs to collect name, phone, and other required fields).

### Forgot Password Page
- **Route:** `/forgot`
- **Component file:** `pages/forgot/index.js`
- **Redux action file:** `redux/actions/auth.js` (`sendPasswordResetEmail`)
- **Current API endpoint:** `POST /auth/send-password-reset-email`
- **Target Backend endpoint:** `POST /api/auth/forgot-password`
- **Request body diff:** None (`{ email }`).
- **Response structure diff:** Backend returns `{ success: true, message: "Reset link sent" }`.
- **Estimated effort:** Small change (update URL).

### Reset Password Page
- **Route:** `/reset`
- **Component file:** `pages/reset/index.js`
- **Redux action file:** `redux/actions/auth.js` (`resetPassword`)
- **Current API endpoint:** `PUT /auth/password-reset`
- **Target Backend endpoint:** `POST /api/auth/reset-password/:token`
- **Request body diff:** Frontend sends `{ token, password }` in body. Backend expects `token` in URL and `{ newPassword }` in body.
- **Response structure diff:** Backend returns `{ success, message }`.
- **Estimated effort:** Medium change (change HTTP method, URL structure, and request body field name).

### Verify Email Page
- **Route:** `/verify`
- **Component file:** `pages/verify/index.js`
- **Redux action file:** `redux/actions/auth.js` (`verifyEmail`)
- **Current API endpoint:** `PUT /auth/verify-email`
- **Target Backend endpoint:** `GET /api/auth/verify-email/:token`
- **Request body diff:** Frontend sends `{ token }` in body. Backend expects `token` in the URL parameter.
- **Response structure diff:** Backend returns `{ success, message }`.
- **Estimated effort:** Medium change (change HTTP method and move token to URL).

## 2. Customer Pages

### Profile / Account Settings
- **Route:** `/account`
- **Component file:** `pages/account/index.js`
- **Redux action file:** `redux/actions/auth.js` (`findMe` / `doInit`) & Users actions
- **Current API endpoint:** `GET /auth/me`, `PUT /users/{id}`
- **Target Backend endpoint:** `GET /api/auth/profile`, `PUT /api/auth/update_profile`
- **Request body diff:** Frontend sends full user object to `/users/{id}`. Backend expects `{ name, phone, address, state, city }` to `/update_profile`.
- **Response structure diff:** Backend wraps user in `{ success, user }` or `{ success, updatedUser }`.
- **Estimated effort:** Medium change (need to separate profile updates from general user updates).

### Cart Page
- **Route:** `/cart`
- **Component file:** `pages/cart/index.js`
- **Redux action file:** None (Managed via local state and direct Axios calls)
- **Current API endpoint:** `GET /orders?user={id}&status=in+cart`, `PUT /orders/{id}`
- **Target Backend endpoint:** `GET /api/cart/`, `POST /api/cart/add`, `PUT /api/cart/item/:itemId`, `DELETE /api/cart/item/:itemId`
- **Request body diff:** Frontend currently passes `{ data: { product, amount, status } }`. Backend expects `{ productId, quantity }` for add/update.
- **Response structure diff:** Backend sends structured cart object with populated `items`.
- **Estimated effort:** Major rewrite (The cart mechanism must be completely swapped from generic `/orders` polling to the dedicated Cart API).

### Wishlist Page
- **Route:** `/wishlist`
- **Component file:** `pages/wishlist/index.js`
- **Redux action file:** None (Managed via direct Axios calls)
- **Current API endpoint:** `GET /users/{id}` (wishlist array), `PUT /users/{id}` (update array)
- **Target Backend endpoint:** `GET /api/wishlist/`, `POST /api/wishlist/:productId`, `DELETE /api/wishlist/:productId`
- **Request body diff:** Frontend currently overwrites the whole user object. Backend uses RESTful product IDs in URL.
- **Response structure diff:** Backend returns updated wishlist array.
- **Estimated effort:** Major rewrite (The wishlist logic needs to be uncoupled from the User object and point to dedicated wishlist endpoints).

### Billing / Checkout Page
- **Route:** `/billing`
- **Component file:** `pages/billing/index.js`
- **Redux action file:** None
- **Current API endpoint:** `POST https://flatlogic-ecommerce-backend.herokuapp.com/payment/session-initiate`
- **Target Backend endpoint:** `POST /api/orders/`
- **Request body diff:** Currently making an external call to a legacy demo Stripe server. Backend expects `{ shippingAddress, paymentMethod, items }` or generates order directly from cart.
- **Response structure diff:** Backend creates a local DB order and returns `{ success, message, order }`.
- **Estimated effort:** Major rewrite (Stripe integration needs to be replaced or bridged with the local backend logic).

## 3. Product & Catalog Pages

### Products Listing / Shop
- **Route:** `/shop` / `/category`
- **Component file:** `pages/shop/index.js`
- **Redux action file:** `redux/actions/products/productsListActions.js`
- **Current API endpoint:** `GET /products`, `GET /categories`
- **Target Backend endpoint:** `GET /api/products`, `GET /api/categories`
- **Request body diff:** None (query strings might differ for filtering).
- **Response structure diff:** Backend may wrap rows in a different pagination structure (e.g., `{ success, products, pagination }`).
- **Estimated effort:** Small change (update base API URL and verify pagination mapping).

### Product Detail Page
- **Route:** `/products/[id]`
- **Component file:** `pages/products/[id].js`
- **Redux action file:** `redux/actions/products/productsListActions.js` / Direct Axios
- **Current API endpoint:** `GET /products/{id}`
- **Target Backend endpoint:** `GET /api/products/:id`
- **Request body diff:** None.
- **Response structure diff:** Backend returns `{ success, product }`.
- **Estimated effort:** Small change.

### Product Reviews (Part of Product Detail)
- **Route:** `/products/[id]`
- **Component file:** `pages/products/[id].js`
- **Redux action file:** N/A
- **Current API endpoint:** N/A (likely local or missing)
- **Target Backend endpoint:** `POST /api/reviews/:productId`, `GET /api/reviews/product/:productId`
- **Request body diff:** Needs to send `{ rating, comment }`.
- **Response structure diff:** Returns populated reviews.
- **Estimated effort:** Medium change (need to implement new review UI features).

## 4. Admin Pages

### Admin Dashboard / CRUD Operations
- **Route:** `/admin/*` (Products, Categories, Users, Orders)
- **Component files:** `pages/admin/products/index.js`, etc.
- **Redux action files:** `categoriesListActions.js`, `productsListActions.js`, `ordersListActions.js`, `usersListActions.js`
- **Current API endpoints:** `POST /products`, `PUT /products/{id}`, `DELETE /products/{id}` (same for categories, orders)
- **Target Backend endpoints:** `POST /api/products`, `PUT /api/products/:id`, `DELETE /api/products/:id` (must include Admin Authorization headers)
- **Request body diff:** Form payloads may need adjustment depending on backend validation schemas.
- **Response structure diff:** Wrapped in `{ success, message }`.
- **Estimated effort:** Medium change (need to globally configure axios to use the `/api` prefix and ensure the token injected has the correct `admin` role).

### Admin Product Images
- **Route:** `/admin/products/[id]` (or similar edit page)
- **Component file:** `components/admin/FormItems/uploaders/UploadService.js` (or similar)
- **Current API endpoint:** `POST /files/upload`
- **Target Backend endpoint:** `POST /api/products/:id/images`, `DELETE /api/products/:id/images/:imageId`
- **Request body diff:** Backend expects a `multipart/form-data` with an `image` field.
- **Response structure diff:** Returns `{ success, message, product }`.
- **Estimated effort:** Major rewrite (Image uploading is no longer a generic file upload, it's tied strictly to the Product ID).
