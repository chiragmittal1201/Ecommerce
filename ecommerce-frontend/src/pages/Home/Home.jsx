import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  HeroCarousel, 
  CategorySection, 
  FeaturedProducts, 
  PromoBanner, 
  NewArrivals, 
  BestSellers, 
  Newsletter, 
  BrandLogos 
} from '../../components/home/sections';
import { productService } from '../../services/productService';
import { categoryService } from '../../services/categoryService';
import {
  promoBanner,
  brands
} from './mockData';
import styles from './Home.module.scss';
import { ProductGridSkeleton } from '../../components/product/ProductSkeleton/ProductSkeleton';
import { Container } from '../../components/ui';
import { bannerService } from "../../services/bannerService";

export const Home = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [banners, setBanners] = useState([]);

  // Fallback images based on slug
  const CATEGORY_IMAGES = {
    'fashion-apparel': 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&q=80&w=600',
    'electronics': 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=600',
    'home-living': 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&q=80&w=600',
    'accessories': 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&q=80&w=600',
    'male-fashion': 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&q=80&w=600', // Reusing placeholder
    'default': 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=600'
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productsData, categoriesData, bannersData] = await Promise.all([
    productService.getProducts(),
    categoryService.getCategories(),
    bannerService.getBanners()
]);
        setProducts(productsData || []);
        setBanners(bannersData || []);
        
        // Map category images and derive product counts
        const mappedCategories = (categoriesData?.categories || []).map(cat => {
          const count = (productsData || []).filter(p => p.category === cat.name).length;
          return {
            id: cat._id,
            name: cat.name,
            slug: cat.slug,
            productCount: count,
            image: CATEGORY_IMAGES[cat.slug] || CATEGORY_IMAGES['default']
          };
        });
        
        setCategories(mappedCategories);
      } catch (err) {
        console.error('Failed to fetch home data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const featured = products.filter(p => p.isFeatured).slice(0, 8);
  const newArrivals = [...products].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 8);
  const bestSellers = [...products].sort((a, b) => (b.salesCount || 0) - (a.salesCount || 0)).slice(0, 8);

  const displayFeatured = featured.length > 0 ? featured : newArrivals;
  const displayNewArrivals = newArrivals.length > 0 ? newArrivals : products.slice(0, 8);
  const displayBestSellers = bestSellers.length > 0 ? bestSellers : products.slice(0, 8);

  return (
    <motion.main 
      className={styles.home}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <HeroCarousel slides={banners} />
      
      {loading ? (
        <div style={{ padding: '4rem 0' }}>
          <Container>
            <ProductGridSkeleton count={8} />
          </Container>
        </div>
      ) : (
        <>
          <CategorySection categories={categories} />
          {displayFeatured.length > 0 && <FeaturedProducts products={displayFeatured} />}
          <PromoBanner banner={promoBanner} />
          {displayNewArrivals.length > 0 && <NewArrivals products={displayNewArrivals} />}
          {displayBestSellers.length > 0 && <BestSellers products={displayBestSellers} />}
        </>
      )}
      
      <Newsletter />
      <BrandLogos brands={brands} />
    </motion.main>
  );
};

export default Home;
