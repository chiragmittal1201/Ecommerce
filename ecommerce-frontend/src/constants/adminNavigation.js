import { 
  LayoutDashboard, 
  Package, 
  Layers, 
  ShoppingCart, 
  Users, 
  Ticket, 
  Image as ImageIcon, 
  Settings,
  CreditCard,
  Truck,
  Mail
} from 'lucide-react';
import { ROUTES } from './routes';

export const ADMIN_NAVIGATION = [
  {
    label: 'Dashboard',
    icon: LayoutDashboard,
    route: ROUTES.ADMIN_DASHBOARD,
    permission: 'dashboard'
  },
  {
    label: 'Products',
    icon: Package,
    route: ROUTES.ADMIN_PRODUCTS,
    permission: 'products'
  },
  {
    label: 'Categories',
    icon: Layers,
    route: ROUTES.ADMIN_CATEGORIES,
    permission: 'categories'
  },
  {
    label: 'Orders',
    icon: ShoppingCart,
    route: ROUTES.ADMIN_ORDERS,
    permission: 'orders'
  },
  {
    label: 'Customers',
    icon: Users,
    route: ROUTES.ADMIN_CUSTOMERS,
    permission: 'customers'
  },
  {
    label: 'Coupons',
    icon: Ticket,
    route: ROUTES.ADMIN_COUPONS,
    permission: 'coupons'
  },
  {
    label: 'Banners',
    icon: ImageIcon,
    route: ROUTES.ADMIN_BANNERS,
    permission: 'banners'
  },
  {
    label: 'Contact Messages',
    icon: Mail,
    route: ROUTES.ADMIN_CONTACT_MESSAGES,
    permission: 'settings' // or a new permission 'contact' if it exists, let's use 'settings' or 'customers'
  },
  {
    label: 'Settings',
    icon: Settings,
    route: ROUTES.ADMIN_SETTINGS,
    permission: 'settings'
  },
  {
    label: 'Payment Settings',
    icon: CreditCard,
    route: ROUTES.ADMIN_PAYMENT_SETTINGS,
    permission: 'settings'
  },
  {
    label: 'Delivery Settings',
    icon: Truck,
    route: ROUTES.ADMIN_DELIVERY_SETTINGS,
    permission: 'settings'
  }
];
