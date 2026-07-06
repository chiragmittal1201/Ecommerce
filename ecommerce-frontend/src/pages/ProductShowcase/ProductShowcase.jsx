import React, { useState } from 'react';
import { Container } from '../../components/ui';
import { FadeUp, StaggerContainer } from '../../utils/motion';
import {
  ProductCard,
  ProductGrid,
  ProductImage,
  ProductBadge,
  ProductPrice,
  ProductRating,
  ProductQuantity,
  ProductActions,
  ProductGridSkeleton
} from '../../components/product';
import styles from './ProductShowcase.module.scss';

const MOCK_PRODUCTS = [
  {
    id: 1,
    title: 'Premium Leather Minimalist Wallet',
    category: 'Accessories',
    price: 49.99,
    originalPrice: 65.00,
    rating: 4.8,
    reviewCount: 124,
    image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&q=80&w=400',
    badge: { type: 'sale', label: 'Sale' }
  },
  {
    id: 2,
    title: 'Wireless Active Noise Cancelling Headphones',
    category: 'Electronics',
    price: 299.00,
    originalPrice: null,
    rating: 4.5,
    reviewCount: 89,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=400',
    badge: { type: 'new', label: 'New Arrival' }
  },
  {
    id: 3,
    title: 'Organic Cotton Classic Crew T-Shirt',
    category: 'Apparel',
    price: 24.00,
    originalPrice: null,
    rating: 4.2,
    reviewCount: 45,
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&q=80&w=400',
    badge: null
  },
  {
    id: 4,
    title: 'Handcrafted Ceramic Coffee Mug',
    category: 'Home & Living',
    price: 18.50,
    originalPrice: 22.00,
    rating: 4.9,
    reviewCount: 210,
    image: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&q=80&w=400',
    badge: { type: 'limited', label: 'Limited Edition' }
  },
  {
    id: 5,
    title: 'Ergonomic Backlit Mechanical Keyboard',
    category: 'Electronics',
    price: 129.99,
    originalPrice: 149.99,
    rating: 4.7,
    reviewCount: 78,
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&q=80&w=400',
    badge: { type: 'primary', label: 'Featured' }
  },
  {
    id: 6,
    title: 'Smart Fitness Tracker Smartwatch',
    category: 'Electronics',
    price: 89.00,
    originalPrice: null,
    rating: 4.0,
    reviewCount: 32,
    image: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&q=80&w=400',
    badge: { type: 'danger', label: 'Out of Stock' }
  },
  {
    id: 7,
    title: 'Double-Wall Insulated Stainless Steel Tumbler',
    category: 'Home & Living',
    price: 32.50,
    originalPrice: 40.00,
    rating: 3.5,
    reviewCount: 56,
    image: 'https://images.unsplash.com/photo-1577937927133-66ef06acdf18?auto=format&fit=crop&q=80&w=400',
    badge: { type: 'warning', label: 'Limited Stock' }
  },
  {
    id: 8,
    title: 'Ultra-Soft Bamboo Bed Sheets Set',
    category: 'Home & Living',
    price: 110.00,
    originalPrice: 150.00,
    rating: 5.0,
    reviewCount: 17,
    image: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&q=80&w=400',
    badge: { type: 'success', label: 'New' }
  }
];

export const ProductShowcase = () => {
  const [columns, setColumns] = useState(4);
  const [aspectRatio, setAspectRatio] = useState('1/1');
  const [cardLayout, setCardLayout] = useState('default');
  const [isLoading, setIsLoading] = useState(false);
  const [wishlist, setWishlist] = useState({});

  const toggleWishlist = (productId) => {
    setWishlist(prev => ({
      ...prev,
      [productId]: !prev[productId]
    }));
  };

  return (
    <Container className={styles.showcase}>
      <FadeUp>
        <div className={styles.header}>
          <h1 className="heading-1">Product Domain Foundation</h1>
          <p className="body-lg">
            A presentation testing ground for reusable eCommerce components inheriting global styles, animations, and motion tokens.
          </p>
        </div>
      </FadeUp>

      {/* Control Panel */}
      <section className={styles.controlsSection}>
        <FadeUp>
          <h3 className="heading-3 mb-2">Showcase Controls</h3>
          <div className={styles.controlGrid}>
            <div>
              <span className={styles.controlLabel}>Grid Columns: {columns}</span>
              <div className={styles.buttonGroup}>
                {[2, 3, 4, 5, 6].map(cols => (
                  <button
                    key={cols}
                    className={`button size-sm ${columns === cols ? 'variant-primary' : 'variant-outline'}`}
                    onClick={() => setColumns(cols)}
                  >
                    {cols} Cols
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className={styles.controlLabel}>Image Aspect Ratio</span>
              <div className={styles.buttonGroup}>
                {['1/1', '4/3', '16/9', '2/3'].map(ratio => (
                  <button
                    key={ratio}
                    className={`button size-sm ${aspectRatio === ratio ? 'variant-primary' : 'variant-outline'}`}
                    onClick={() => setAspectRatio(ratio)}
                  >
                    {ratio === '1/1' ? 'Square (1:1)' : ratio === '4/3' ? 'Standard (4:3)' : ratio === '16/9' ? 'Widescreen (16:9)' : 'Portrait (2:3)'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className={styles.controlLabel}>Card Layout</span>
              <div className={styles.buttonGroup}>
                {['default', 'compact'].map(layout => (
                  <button
                    key={layout}
                    className={`button size-sm ${cardLayout === layout ? 'variant-primary' : 'variant-outline'}`}
                    onClick={() => setCardLayout(layout)}
                  >
                    {layout.charAt(0).toUpperCase() + layout.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </FadeUp>
      </section>

      {/* Product Grid Section */}
      <section className={styles.section}>
        <FadeUp>
          <h2 className="heading-2">1. Responsive Product Grid</h2>
          <p className="body-md text-muted mb-4">
            Interactive grid presenting mock products with different badges, prices, ratings, and image aspect ratios.
          </p>
        </FadeUp>

        <StaggerContainer>
          <ProductGrid columns={columns} gap="normal">
            {MOCK_PRODUCTS.slice(0, columns * 2 > 8 ? 8 : columns * 2).map(product => (
              <ProductCard key={product.id} layout={cardLayout}>
                <ProductCard.ImageWrapper>
                  <ProductImage
                    src={product.image}
                    alt={product.title}
                    aspectRatio={aspectRatio}
                  />
                  {product.badge && (
                    <ProductCard.BadgeOverlay>
                      <ProductBadge variant={product.badge.type}>
                        {product.badge.label}
                      </ProductBadge>
                    </ProductCard.BadgeOverlay>
                  )}
                  <ProductCard.HoverActions>
                    <ProductActions
                      isWishlisted={!!wishlist[product.id]}
                      onWishlist={() => toggleWishlist(product.id)}
                      onQuickView={() => console.log('Quick View clicked', product.id)}
                      onAddToCart={product.badge?.type === 'danger' ? null : () => console.log('Add to Cart clicked', product.id)}
                    />
                  </ProductCard.HoverActions>
                </ProductCard.ImageWrapper>

                <ProductCard.Body>
                  <ProductCard.Category>{product.category}</ProductCard.Category>
                  <ProductCard.Title>{product.title}</ProductCard.Title>
                  <ProductRating rating={product.rating} reviewCount={product.reviewCount} />
                  <ProductPrice price={product.price} originalPrice={product.originalPrice} />
                </ProductCard.Body>
              </ProductCard>
            ))}
          </ProductGrid>
        </StaggerContainer>
      </section>

      {/* Horizontal List Layout Section */}
      <section className={styles.section}>
        <FadeUp>
          <h2 className="heading-2">2. Horizontal List Layout</h2>
          <p className="body-md text-muted mb-4">
            Perfect for shopping cart, wishlists, or traditional search result layouts.
          </p>
        </FadeUp>

        <div className={styles.horizontalGrid}>
          {MOCK_PRODUCTS.slice(0, 2).map(product => (
            <ProductCard key={`horizontal-${product.id}`} layout="horizontal" className={styles.horizontalCard}>
              <ProductCard.ImageWrapper>
                <ProductImage src={product.image} alt={product.title} aspectRatio="1/1" />
                {product.badge && (
                  <ProductCard.BadgeOverlay>
                    <ProductBadge variant={product.badge.type}>
                      {product.badge.label}
                    </ProductBadge>
                  </ProductCard.BadgeOverlay>
                )}
              </ProductCard.ImageWrapper>

              <ProductCard.Body>
                <ProductCard.Category>{product.category}</ProductCard.Category>
                <ProductCard.Title>{product.title}</ProductCard.Title>
                <ProductRating rating={product.rating} reviewCount={product.reviewCount} />
                <ProductPrice price={product.price} originalPrice={product.originalPrice} />

                <div className={styles.horizontalActions}>
                  <ProductQuantity min={1} max={10} initialValue={1} onChange={(val) => console.log('Qty changed:', val)} />
                  <ProductActions
                    isWishlisted={!!wishlist[product.id]}
                    onWishlist={() => toggleWishlist(product.id)}
                    onAddToCart={() => console.log('Add to Cart clicked', product.id)}
                  />
                </div>
              </ProductCard.Body>
            </ProductCard>
          ))}
        </div>
      </section>

      {/* Loading Skeletons Section */}
      <section className={styles.section}>
        <FadeUp>
          <div className={styles.flexHeader}>
            <h2 className="heading-2">3. Loading Skeletons</h2>
            <button
              className={`button size-sm ${isLoading ? 'variant-primary' : 'variant-outline'}`}
              onClick={() => setIsLoading(!isLoading)}
            >
              {isLoading ? 'Hide Skeletons' : 'Show Skeletons'}
            </button>
          </div>
          <p className="body-md text-muted mb-4">
            Skeletons matched exactly to the current grid and column configurations.
          </p>
        </FadeUp>

        {isLoading ? (
          <div className="fade-in">
            <ProductGridSkeleton columns={columns} count={columns} />
          </div>
        ) : (
          <div className={styles.placeholderBox}>
            <p className="body-sm text-muted">Click "Show Skeletons" above to view loading placeholder cards.</p>
          </div>
        )}
      </section>
    </Container>
  );
};
