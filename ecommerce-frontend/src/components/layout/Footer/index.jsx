import React from 'react';
import { Link } from 'react-router-dom';
import { Globe, Link as LinkIcon, Share2, MessageCircle } from 'lucide-react';
import { ROUTES } from '../../../constants/routes';
import { CONFIG } from '../../../constants/config';
import { Container, Input, Button, Divider } from '../../ui';
import { Logo } from '../Logo';
import styles from './Footer.module.scss';

export const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <Container>
        <div className={styles.topSection}>
          {/* Brand & Newsletter */}
          <div className={styles.brandColumn}>
            <Logo className={styles.logo} />
            <p className="body-sm">
              Your one-stop destination for modern, high-quality products. We deliver excellence to your doorstep.
            </p>

            <div className={styles.trustIndicators}>
              <div className={styles.trustItem}>
                <span className={styles.trustIcon}>✓</span>
                <span className="caption">Premium Quality</span>
              </div>
              <div className={styles.trustItem}>
                <span className={styles.trustIcon}>✓</span>
                <span className="caption">Free Shipping</span>
              </div>
              <div className={styles.trustItem}>
                <span className={styles.trustIcon}>✓</span>
                <span className="caption">24/7 Support</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className={styles.linkColumn}>
            <h4 className="heading-4">Quick Links</h4>
            <ul className={styles.linkList}>
              <li><Link to={ROUTES.HOME} className={styles.link}>Home</Link></li>
              <li><Link to={ROUTES.SHOP} className={styles.link}>Shop</Link></li>
              <li><Link to={ROUTES.BLOG} className={styles.link}>Blog</Link></li>
              <li><Link to={ROUTES.ABOUT} className={styles.link}>About Us</Link></li>
              <li><Link to={ROUTES.CONTACT} className={styles.link}>Contact</Link></li>
            </ul>
          </div>

          {/* Customer Service */}
          <div className={styles.linkColumn}>
            <h4 className="heading-4">Customer Service</h4>
            <ul className={styles.linkList}>
              <li><Link to="#" className={styles.link}>FAQ</Link></li>
              <li><Link to="#" className={styles.link}>Shipping & Returns</Link></li>
              <li><Link to="#" className={styles.link}>Track Order</Link></li>
              <li><Link to="#" className={styles.link}>Privacy Policy</Link></li>
              <li><Link to="#" className={styles.link}>Terms of Service</Link></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className={styles.linkColumn}>
            <h4 className="heading-4">Contact Us</h4>
            <ul className={styles.linkList}>
              <li className="body-sm">123 Commerce St, Tech City, 12345</li>
              <li className="body-sm">support@example.com</li>
              <li className="body-sm">+1 (555) 123-4567</li>
            </ul>

            <div className={styles.socials}>
              <a href="#" aria-label="Facebook Placeholder" className={styles.socialLink}>
                <Globe size={20} />
              </a>
              <a href="#" aria-label="Twitter Placeholder" className={styles.socialLink}>
                <MessageCircle size={20} />
              </a>
              <a href="#" aria-label="Instagram Placeholder" className={styles.socialLink}>
                <Share2 size={20} />
              </a>
              <a href="#" aria-label="YouTube Placeholder" className={styles.socialLink}>
                <LinkIcon size={20} />
              </a>
            </div>
          </div>
        </div>

        <Divider />

        <div className={styles.bottomSection}>
          <p className="caption">
            &copy; {currentYear} {CONFIG.APP_NAME}. All rights reserved.
          </p>
          <div className={styles.paymentMethods}>
            {/* Payment method icons placeholder */}
            <span className="caption">Secure Payments</span>
          </div>
        </div>
      </Container>
    </footer>
  );
};
