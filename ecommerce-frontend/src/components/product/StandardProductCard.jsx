import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import { useCart } from '../../contexts/CartContext';
import { useWishlist } from '../../contexts/WishlistContext';
import { 
  ProductCard, 
  ProductImage, 
  ProductBadge, 
  ProductPrice, 
  ProductRating, 
  ProductActions 
} from './index';

export const StandardProductCard = ({ product }) => {
  const navigate = useNavigate();
  const productUrl = ROUTES.PRODUCT.replace(':id', product.id);
  const { addToCart } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Select default variants if the product has them
    const defaultColor = product.colors?.[0] || null;
    const defaultSize = product.sizes?.[0] || null;
    
    addToCart(product, 1, defaultColor, defaultSize);
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  };

  const handleQuickView = (e) => {
    e.preventDefault();
    e.stopPropagation();
    navigate(productUrl);
  };

  return (
    <ProductCard>
      <ProductCard.ImageWrapper>
        <Link to={productUrl} style={{ display: 'block' }}>
          <ProductImage src={product.image} alt={product.name} />
        </Link>
        {product.isNew && <ProductBadge type="new">New</ProductBadge>}
        {product.originalPrice > product.price && <ProductBadge type="sale">Sale</ProductBadge>}
        <ProductCard.HoverActions>
          <ProductActions 
            onAddToCart={handleAddToCart} 
            onQuickView={handleQuickView} 
            onWishlist={handleWishlist}
            isWishlisted={isWishlisted(product.id || product._id)}
          />
        </ProductCard.HoverActions>
      </ProductCard.ImageWrapper>
      
      <ProductCard.Body>
        <ProductCard.Category>{product.category}</ProductCard.Category>
        <Link to={productUrl} style={{ textDecoration: 'none', color: 'inherit' }}>
          <ProductCard.Title>{product.name}</ProductCard.Title>
        </Link>
        <ProductRating rating={product.rating} reviews={product.reviews} />
        <ProductPrice price={product.price} originalPrice={product.originalPrice} />
      </ProductCard.Body>
    </ProductCard>
  );
};
