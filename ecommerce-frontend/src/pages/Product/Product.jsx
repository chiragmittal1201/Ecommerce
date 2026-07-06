import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { PackageOpen } from 'lucide-react';
import { Container, EmptyState, Breadcrumb, Button } from '../../components/ui';
import { ProductGallery } from './components/ProductGallery/ProductGallery';
import { ProductInfo } from './components/ProductInfo/ProductInfo';
import { VariantSelector } from './components/VariantSelector/VariantSelector';
import { ProductActions } from './components/ProductActions/ProductActions';
import { ProductTabs } from './components/ProductTabs/ProductTabs';
import { RelatedProducts } from './components/RelatedProducts/RelatedProducts';
import { productService } from '../../services/productService';
import styles from './Product.module.scss';
import { ROUTES } from '../../constants/routes';

export const Product = () => {
  const { id } = useParams();
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Local presentation state
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await productService.getProducts();
        setAllProducts(data || []);
      } catch (err) {
        console.error('Failed to load products', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const product = useMemo(() => {
    return allProducts.find(p => String(p.id) === String(id));
  }, [allProducts, id]);

  useEffect(() => {
    if (product) {
      // Preselect first variants if available
      setSelectedColor(product.availableColors?.[0] || product.colors?.[0] || '');
      setSelectedSize(product.availableSizes?.[0] || product.sizes?.[0] || '');
      setQuantity(1);
    }
  }, [product]);

  // Compute related products excluding current
  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return allProducts
      .filter(p => p.category === product.category && String(p.id) !== String(product.id))
      .slice(0, 4);
  }, [product, allProducts]);

  if (loading) {
    return (
      <Container className={styles.productPage}>
        <div className={styles.loadingState}>Loading product...</div>
      </Container>
    );
  }

  if (!product) {
    return (
      <Container className={styles.productPage}>
        <div className={styles.emptyWrap}>
          <EmptyState 
            title="Product Not Found"
            description="The product you are looking for does not exist or has been removed."
            illustration={<PackageOpen size={64} strokeWidth={1} />}
            action={
              <Link to={ROUTES.SHOP}>
                <Button variant="primary">Return to Shop</Button>
              </Link>
            }
          />
        </div>
      </Container>
    );
  }

  const breadcrumbItems = [
    { label: 'Home', href: ROUTES.HOME },
    { label: 'Shop', href: ROUTES.SHOP },
    { label: product.category || 'Category' },
    { label: product.name }
  ];

  return (
    <main className={`animate-in fade-in duration-500 ${styles.productPage}`}>
      <Container>
        <div className={styles.breadcrumbWrap}>
          <Breadcrumb items={breadcrumbItems} />
        </div>
        
        <div className={styles.mainLayout}>
          <div className={styles.galleryColumn}>
            <ProductGallery images={product.images || (product.image ? [product.image] : [])} />
          </div>
          
          <div className={styles.infoColumn}>
            <ProductInfo product={product} />
            
            <VariantSelector 
              availableColors={product.availableColors || product.colors}
              availableSizes={product.availableSizes || product.sizes}
              selectedColor={selectedColor}
              setSelectedColor={setSelectedColor}
              selectedSize={selectedSize}
              setSelectedSize={setSelectedSize}
            />
            
            <ProductActions 
              product={product}
              selectedColor={selectedColor}
              selectedSize={selectedSize}
              quantity={quantity}
              setQuantity={setQuantity}
            />
          </div>
        </div>

        <ProductTabs product={product} />
        
        <RelatedProducts products={relatedProducts} />
      </Container>
    </main>
  );
};

export default Product;
