import React from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { ROUTES } from '../constants/routes';

// Layouts
import MainLayout from '../layouts/MainLayout';
import AuthLayout from '../layouts/AuthLayout';
import BlankLayout from '../layouts/BlankLayout';
import AdminLayout from '../layouts/AdminLayout';

// Auth Guard

import AdminRoute from '../components/admin/AdminRoute';
import ProtectedRoute from '../components/auth/ProtectedRoute';

// Admin Shared
import { AdminPlaceholder } from '../components/admin/ui/AdminPlaceholder';

const router = createBrowserRouter([
  {
    path: ROUTES.ADMIN,
    element: <AdminRoute />,
    children: [
      {
        path: '',
        element: <AdminLayout />,
        children: [
          {
            index: true,
            element: <Navigate to={ROUTES.ADMIN_DASHBOARD} replace />
          },
          {
            path: ROUTES.ADMIN_DASHBOARD,
            async lazy() {
              const { Dashboard } = await import('../pages/Admin/Dashboard/Dashboard.jsx');
              return { Component: Dashboard };
            }
          },
          {
            path: ROUTES.ADMIN_PRODUCTS,
            async lazy() {
              const { ProductsList } = await import('../pages/Admin/Products/ProductsList.jsx');
              return { Component: ProductsList };
            }
          },
          {
            path: ROUTES.ADMIN_PRODUCT_CREATE,
            async lazy() {
              const { CreateProduct } = await import('../pages/Admin/Products/CreateProduct.jsx');
              return { Component: CreateProduct };
            }
          },
          {
            path: '/admin/products/:id/edit',
            async lazy() {
              const { EditProduct } = await import('../pages/Admin/Products/EditProduct.jsx');
              return { Component: EditProduct };
            }
          },
          {
            path: ROUTES.ADMIN_CATEGORIES,
            async lazy() {
              const { Categories } = await import('../pages/Admin/Categories/Categories.jsx');
              return { Component: Categories };
            }
          },
          {
            path: ROUTES.ADMIN_ORDERS,
            async lazy() {
              const { Orders } = await import('../pages/Admin/Orders/Orders.jsx');
              return { Component: Orders };
            }
          },
          {
            path: ROUTES.ADMIN_CUSTOMERS,
            async lazy() {
              const { Customers } = await import('../pages/Admin/Customers/Customers.jsx');
              return { Component: Customers };
            }
          },
          {
            path: ROUTES.ADMIN_COUPONS,
            element: <AdminPlaceholder title="Coupons" description="Create and manage discount codes." />
          },
          {
    path: ROUTES.ADMIN_BANNERS,
    async lazy() {
        const { Banners } = await import("../pages/Admin/Banners/Banners.jsx");
        return { Component: Banners };
    }
},
          {
  path: "/admin/banners/new",
  async lazy() {
    const { CreateBanner } = await import("../pages/Admin/Banners/CreateBanner.jsx");
    return { Component: CreateBanner };
  }
},
{
  path: "/admin/banners/:id/edit",
  async lazy() {
    const { EditBanner } = await import("../pages/Admin/Banners/EditBanner.jsx");
    return { Component: EditBanner };
  }
},
          {
            path: ROUTES.ADMIN_CONTACT_MESSAGES,
            async lazy() {
              const { ContactMessages } = await import('../pages/Admin/ContactMessages/ContactMessages.jsx');
              return { Component: ContactMessages };
            }
          },
          {
            path: '/admin/contact-messages/:id',
            async lazy() {
              const { ContactMessageDetail } = await import('../pages/Admin/ContactMessages/ContactMessageDetail.jsx');
              return { Component: ContactMessageDetail };
            }
          },
          {
            path: ROUTES.ADMIN_SETTINGS,
            element: <AdminPlaceholder title="Settings" description="Configure global store settings." />
          },
          {
            path: ROUTES.ADMIN_PAYMENT_SETTINGS,
            async lazy() {
              const { PaymentSettings } = await import('../pages/Admin/PaymentSettings/PaymentSettings.jsx');
              return { Component: PaymentSettings };
            }
          },
          {
            path: ROUTES.ADMIN_DELIVERY_SETTINGS,
            async lazy() {
              const DeliverySettings = await import('../pages/Admin/DeliverySettings/DeliverySettings.jsx');
              return { Component: DeliverySettings.default };
            }
          }
        ]
      }
    ]
  },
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
        element: <ProtectedRoute />,
        children: [
          {
            path: '',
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
          }
        ]
      },
      { path: ROUTES.BLOG, element: <h1>Blog Page</h1> },
      { 
        path: ROUTES.ABOUT, 
        async lazy() {
          const { About } = await import('../pages/About/About.jsx');
          return { Component: About };
        }
      },
      { 
        path: ROUTES.CONTACT, 
        async lazy() {
          const { Contact } = await import('../pages/Contact/Contact.jsx');
          return { Component: Contact };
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
      },
      {
        path: "/403",
        async lazy() {
          const { Forbidden } = await import('../pages/Auth/Forbidden/Forbidden.jsx');
          return { Component: Forbidden };
        }
      },
      { path: ROUTES.NOT_FOUND, element: <h1>Not Found Page</h1> }
    ]
  }
]);

export default router;
