import { createBrowserRouter } from 'react-router-dom';
import { ROUTES } from '../constants/routes';

// Layouts
import MainLayout from '../layouts/MainLayout';
import AuthLayout from '../layouts/AuthLayout';
import BlankLayout from '../layouts/BlankLayout';

const router = createBrowserRouter([
  {
    element: <MainLayout />,
    children: [
      { 
        path: ROUTES.HOME, 
        async lazy() {
          const { Home } = await import('../pages/Home/Home.jsx');
          return { Component: Home };
        }
      },
      { 
        path: ROUTES.SHOP, 
        async lazy() {
          const { Shop } = await import('../pages/Shop/Shop.jsx');
          return { Component: Shop };
        }
      },
      { path: ROUTES.CATEGORY, element: <h1>Category Page</h1> },
      { 
        path: ROUTES.PRODUCT, 
        async lazy() {
          const { Product } = await import('../pages/Product/Product.jsx');
          return { Component: Product };
        }
      },
      { 
        path: ROUTES.CART, 
        async lazy() {
          const { Cart } = await import('../pages/Cart/Cart.jsx');
          return { Component: Cart };
        }
      },
      {
        path: ROUTES.WISHLIST,
        async lazy() {
          const { Wishlist } = await import('../pages/Account/Wishlist.jsx');
          return { Component: Wishlist };
        }
      },
      { 
        path: ROUTES.CHECKOUT, 
        async lazy() {
          const { Checkout } = await import('../pages/Checkout/Checkout.jsx');
          return { Component: Checkout };
        }
      },
      { 
        path: ROUTES.ORDER_SUCCESS, 
        async lazy() {
          const { OrderSuccess } = await import('../pages/Checkout/OrderSuccess.jsx');
          return { Component: OrderSuccess };
        }
      },
      { 
        path: ROUTES.ACCOUNT, 
        async lazy() {
          const { AccountLayout } = await import('../pages/Account/AccountLayout.jsx');
          return { Component: AccountLayout };
        },
        children: [
          {
            index: true,
            async lazy() {
              const { Dashboard } = await import('../pages/Account/Dashboard.jsx');
              return { Component: Dashboard };
            }
          },
          {
            path: ROUTES.ACCOUNT_ORDERS,
            async lazy() {
              const { Orders } = await import('../pages/Account/Orders.jsx');
              return { Component: Orders };
            }
          },
          {
            path: ROUTES.ACCOUNT_WISHLIST,
            async lazy() {
              const { Wishlist } = await import('../pages/Account/Wishlist.jsx');
              return { Component: Wishlist };
            }
          },
          {
            path: ROUTES.ACCOUNT_ADDRESSES,
            async lazy() {
              const { Addresses } = await import('../pages/Account/Addresses.jsx');
              return { Component: Addresses };
            }
          },
          {
            path: ROUTES.ACCOUNT_PROFILE,
            async lazy() {
              const { Profile } = await import('../pages/Account/Profile.jsx');
              return { Component: Profile };
            }
          },
          {
            path: ROUTES.ACCOUNT_PASSWORD,
            async lazy() {
              const { ChangePassword } = await import('../pages/Account/ChangePassword.jsx');
              return { Component: ChangePassword };
            }
          }
        ]
      },
      { path: ROUTES.BLOG, element: <h1>Blog Page</h1> },
      { path: ROUTES.ABOUT, element: <h1>About Page</h1> },
      { path: ROUTES.CONTACT, element: <h1>Contact Page</h1> },
      {
        path: ROUTES.DESIGN_SYSTEM,
        async lazy() {
          const { DesignSystem } = await import('../pages/DesignSystem/DesignSystem.jsx');
          return { Component: DesignSystem };
        }
      },
      {
        path: ROUTES.PRODUCT_SHOWCASE,
        async lazy() {
          const { ProductShowcase } = await import('../pages/ProductShowcase/ProductShowcase.jsx');
          return { Component: ProductShowcase };
        }
      }
    ]
  },
  {
    element: <AuthLayout />,
    children: [
      { 
        path: ROUTES.LOGIN, 
        async lazy() {
          const { Login } = await import('../pages/Auth/Login/Login.jsx');
          return { Component: Login };
        }
      },
      { 
        path: ROUTES.REGISTER, 
        async lazy() {
          const { Register } = await import('../pages/Auth/Register/Register.jsx');
          return { Component: Register };
        }
      },
      { 
        path: ROUTES.FORGOT_PASSWORD, 
        async lazy() {
          const { ForgotPassword } = await import('../pages/Auth/ForgotPassword/ForgotPassword.jsx');
          return { Component: ForgotPassword };
        }
      },
      { 
        path: ROUTES.EMAIL_SENT, 
        async lazy() {
          const { EmailSent } = await import('../pages/Auth/EmailSent/EmailSent.jsx');
          return { Component: EmailSent };
        }
      },
      { 
        path: ROUTES.VERIFY_EMAIL, 
        async lazy() {
          const { VerifyEmail } = await import('../pages/Auth/VerifyEmail/VerifyEmail.jsx');
          return { Component: VerifyEmail };
        }
      },
      { 
        path: ROUTES.RESET_PASSWORD, 
        async lazy() {
          const { ResetPassword } = await import('../pages/Auth/ResetPassword/ResetPassword.jsx');
          return { Component: ResetPassword };
        }
      },
    ]
  },
  {
    element: <BlankLayout />,
    children: [
      { path: ROUTES.NOT_FOUND, element: <h1>Not Found Page</h1> },
    ]
  }
]);

export default router;
