import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Container, EmptyState, Pagination, Button } from '../../components/ui';
import { 
  ShopBanner, 
  ResultsHeader, 
  ProductToolbar,
  SidebarFilters,
  ActiveFilters
} from '../../components/shop';
import { 
  ProductGrid, 
  StandardProductCard 
} from '../../components/product';
import { ProductGridSkeleton, ProductListSkeleton } from '../../components/product/ProductSkeleton/ProductSkeleton';
import { ShopViewProvider, useShopView } from '../../contexts/ShopViewContext';
import { productService } from '../../services/productService';
import { categoryService } from '../../services/categoryService';
import { shopData } from './mockData';
import styles from './Shop.module.scss';
import { PackageOpen, XCircle } from 'lucide-react';

const ITEMS_PER_PAGE = 8;

const ShopInner = () => {
  const { view } = useShopView();
  const [searchParams] = useSearchParams();
  const categoryParam = searchParams.get('category');
  
  const [allProducts, setAllProducts] = useState([]);
  const [allCategories, setAllCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [sortOption, setSortOption] = useState('featured');
  const [filters, setFilters] = useState({
    categories: categoryParam ? [categoryParam] : [],
    brands: [],
    minPrice: 0,
    maxPrice: 100000,
    ratings: [],
    availability: [],
    colors: [],
    sizes: []
  });
  const [currentPage, setCurrentPage] = useState(1);
  
  // React to ?category= changes
  useEffect(() => {
    if (categoryParam) {
      setFilters(prev => ({ ...prev, categories: [categoryParam] }));
      setCurrentPage(1);
    } else {
      setFilters(prev => ({ ...prev, categories: [] }));
      setCurrentPage(1);
    }
  }, [categoryParam]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productsData, categoriesData] = await Promise.all([
          productService.getProducts(),
          categoryService.getCategories()
        ]);
        setAllProducts(productsData || []);
        setAllCategories(categoriesData?.categories || []);
      } catch (error) {
        console.error('Failed to load shop data', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  const handleSearchChange = (val) => {
    setSearchQuery(val);
    setCurrentPage(1);
  };

  const handleSortChange = (val) => {
    setSortOption(val);
    setCurrentPage(1);
  };

  const handleRemoveFilter = (key, value) => {
    if (key === 'search') {
      handleSearchChange('');
    } else if (key === 'price') {
      setFilters(prev => ({ ...prev, minPrice: 0, maxPrice: 100000 }));
      setCurrentPage(1);
    } else {
      const current = filters[key] || [];
      handleFilterChange(key, current.filter(item => item !== value));
    }
  };

  const handleClearAll = () => {
    setSearchQuery('');
    setSortOption('featured');
    setFilters({
      categories: [],
      brands: [],
      minPrice: 0,
      maxPrice: 100000,
      ratings: [],
      availability: [],
      colors: [],
      sizes: []
    });
    setCurrentPage(1);
  };

  // Pipeline
  const filteredAndSortedProducts = useMemo(() => {
    let result = [...allProducts];

    // Search
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(p => 
        (p.name && p.name.toLowerCase().includes(q)) || 
        (p.brand && p.brand.toLowerCase().includes(q)) || 
        (p.category && p.category.toLowerCase().includes(q))
      );
    }

    // Filter - Category (OR)
    if (filters.categories.length > 0) {
      result = result.filter(p => p.category && filters.categories.includes(p.category));
    }

    // Filter - Brand (OR)
    if (filters.brands.length > 0) {
      result = result.filter(p => p.brand && filters.brands.includes(p.brand));
    }

    // Filter - Color (OR)
    if (filters.colors.length > 0) {
      result = result.filter(p => p.colors && p.colors.some(c => filters.colors.includes(c)));
    }

    // Filter - Size (OR)
    if (filters.sizes.length > 0) {
      result = result.filter(p => p.sizes && p.sizes.some(s => filters.sizes.includes(s)));
    }

    // Filter - Availability (OR/Exact)
    if (filters.availability.length > 0) {
      result = result.filter(p => p.availability && filters.availability.includes(p.availability));
    }

    // Filter - Rating (MINIMUM OR)
    if (filters.ratings.length > 0) {
      const minRating = Math.min(...filters.ratings);
      result = result.filter(p => p.rating && p.rating >= minRating);
    }

    // Filter - Price (AND)
    result = result.filter(p => p.price >= filters.minPrice && p.price <= filters.maxPrice);

    // Sort
    switch (sortOption) {
      case 'newest':
        result.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
        break;
      case 'price-asc':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      case 'featured':
      default:
        break;
    }

    return result;
  }, [searchQuery, filters, sortOption, allProducts]);

  const totalCount = filteredAndSortedProducts.length;
  const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE);
  const startIndex = totalCount === 0 ? 0 : (currentPage - 1) * ITEMS_PER_PAGE + 1;
  const endIndex = Math.min(currentPage * ITEMS_PER_PAGE, totalCount);

  const paginatedProducts = useMemo(() => {
    return filteredAndSortedProducts.slice(startIndex > 0 ? startIndex - 1 : 0, endIndex);
  }, [filteredAndSortedProducts, startIndex, endIndex]);

  const renderProductArea = () => {
    if (loading) {
      if (view === 'list') {
        return (
          <div className={styles.listView}>
            <ProductListSkeleton count={ITEMS_PER_PAGE} />
          </div>
        );
      }
      return <ProductGridSkeleton count={ITEMS_PER_PAGE} />;
    }

    // Invalid category check
    if (categoryParam) {
      const categoryExists = allCategories.some(c => c.name.toLowerCase() === categoryParam.toLowerCase());
      if (!categoryExists) {
        return (
          <EmptyState 
            title="Category Not Found"
            description={`We couldn't find a category named "${categoryParam}".`}
            illustration={<XCircle size={64} strokeWidth={1} color="var(--color-danger)" />}
            action={<Button variant="primary" onClick={handleClearAll}>Browse All Products</Button>}
          />
        );
      }
    }

    if (paginatedProducts.length === 0) {
      return (
        <EmptyState 
          title="No products found"
          description="Try adjusting your filters or search query."
          illustration={<PackageOpen size={64} strokeWidth={1} />}
          action={<Button variant="outline" onClick={handleClearAll}>Clear Filters</Button>}
        />
      );
    }

    if (view === 'list') {
      return (
        <div className={styles.listView}>
          {paginatedProducts.map((product) => (
            <StandardProductCard 
              key={product.id} 
              product={product} 
              layout="horizontal" 
            />
          ))}
        </div>
      );
    }

    return (
      <ProductGrid>
        {paginatedProducts.map((product) => (
          <StandardProductCard 
            key={product.id} 
            product={product} 
          />
        ))}
      </ProductGrid>
    );
  };

  return (
    <motion.main 
      className={styles.shopPage}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <ShopBanner 
        title={shopData.banner.title}
        subtitle={shopData.banner.subtitle}
        image={shopData.banner.image}
        breadcrumbs={shopData.banner.breadcrumbs}
        textTheme={shopData.banner.textTheme}
        overlayOpacity={shopData.banner.overlayOpacity}
        objectPosition={shopData.banner.objectPosition}
      />
      
      <Container className={styles.mainContainer}>
        <div className={styles.layout}>
          <aside className={styles.sidebar}>
            <SidebarFilters 
              filters={filters} 
              onFilterChange={handleFilterChange} 
              products={allProducts} 
            />
          </aside>
          
          <section className={styles.content}>
            <ResultsHeader 
              totalCount={totalCount} 
              startIndex={startIndex}
              endIndex={endIndex}
            />
            
            <ProductToolbar 
              searchQuery={searchQuery}
              setSearchQuery={handleSearchChange}
              sortOption={sortOption}
              setSortOption={handleSortChange}
            />
            
            <ActiveFilters 
              filters={filters}
              searchQuery={searchQuery}
              onRemoveFilter={handleRemoveFilter}
              onClearAll={handleClearAll}
            />
            
            <div className={styles.productArea}>
              {renderProductArea()}
            </div>

            {totalCount > 0 && !loading && (
              <div className={styles.paginationWrapper}>
                <Pagination 
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={setCurrentPage}
                />
              </div>
            )}
          </section>
        </div>
      </Container>
    </motion.main>
  );
};

export const Shop = () => {
  return (
    <ShopViewProvider>
      <ShopInner />
    </ShopViewProvider>
  );
};

export default Shop;
