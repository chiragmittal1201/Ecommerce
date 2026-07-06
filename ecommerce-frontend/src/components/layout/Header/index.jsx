import React, { useState } from 'react';
import { Menu } from 'lucide-react';
import { Container, Button } from '../../ui';
import { Logo } from '../Logo';
import { Navigation } from '../Navigation';
import { SearchTrigger } from '../SearchTrigger';
import { WishlistButton } from '../WishlistButton';
import { CartButton } from '../CartButton';
import { AccountButton } from '../AccountButton';
import { MobileMenu } from '../MobileMenu';
import { useCart } from '../../../contexts/CartContext';
import { useWishlist } from '../../../contexts/WishlistContext';
import styles from './Header.module.scss';

export const Header = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { cartItemCount } = useCart();
  const { wishlistCount } = useWishlist();

  return (
    <header className={styles.header}>
      <Container className={styles.container}>
        {/* Mobile Menu Trigger */}
        <div className={styles.mobileNav}>
          <Button
            variant="ghost"
            onClick={() => setIsMobileMenuOpen(true)}
            aria-label="Open menu"
            className={styles.menuTrigger}
          >
            <Menu size={24} />
          </Button>
        </div>

        {/* Logo */}
        <div className={styles.logoWrapper}>
          <Logo />
        </div>

        {/* Desktop Navigation */}
        <div className={styles.desktopNav}>
          <Navigation />
        </div>

        {/* Actions (Search, Wishlist, Cart, Account) */}
        <div className={styles.actions}>
          <SearchTrigger className={styles.search} />
          <WishlistButton badgeCount={wishlistCount} className={styles.wishlist} />
          <CartButton badgeCount={cartItemCount} className={styles.cart} />
          <AccountButton className={styles.account} />
        </div>
      </Container>

      {/* Mobile Drawer */}
      <MobileMenu
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />
    </header>
  );
};
