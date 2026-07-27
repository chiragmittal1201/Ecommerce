import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AdminPage, PageHeader } from '../../../components/admin/ui/AdminPage';
import { ProductForm } from '../../../components/admin/Products/ProductForm';
import { ImageManager } from '../../../components/admin/Products/ImageManager';
import { ConfirmModal } from '../../../components/admin/ui/ConfirmModal';
import { Button } from '../../../components/ui/Button';
import { Trash2, Globe, EyeOff } from 'lucide-react';
import { categoryService } from '../../../services/categoryService';
import { adminProductService } from '../../../services/adminProductService';
import { toast } from 'react-toastify';
import { ROUTES } from '../../../constants/routes';

export const EditProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [product, setProduct] = useState(null);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchProductAndMetadata = useCallback(async () => {
    try {
      const [productData, catsRes, subsRes] = await Promise.all([
        adminProductService.getProduct(id),
        categoryService.getCategories(),
        categoryService.getSubcategories()
      ]);
      setProduct(productData);
      setCategories(catsRes.data?.categories || catsRes.categories || []);
      setSubcategories(subsRes.data?.subcategories || subsRes.subcategories || []);
    } catch (error) {
      toast.error('Failed to load product details');
      navigate(ROUTES.ADMIN_PRODUCTS);
    } finally {
      setIsLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    fetchProductAndMetadata();
  }, [fetchProductAndMetadata]);

  const handleTogglePublish = async () => {
    setIsPublishing(true);
    try {
      const res = await adminProductService.togglePublish(id);
      toast.success(res.message || 'Publish status updated');
      setProduct(prev => ({ ...prev, isPublished: res.isPublished }));
    } catch (error) {
      toast.error('Failed to update publish status');
    } finally {
      setIsPublishing(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await adminProductService.deleteProduct(id);
      toast.success('Product deleted successfully');
      navigate(ROUTES.ADMIN_PRODUCTS);
    } catch (error) {
      toast.error('Failed to delete product');
      setIsDeleting(false);
      setIsDeleteModalOpen(false);
    }
  };

  if (isLoading) {
    return (
      <AdminPage>
        <PageHeader title="Edit Product" />
        <p>Loading product...</p>
      </AdminPage>
    );
  }

  const actions = (
    <div style={{ display: 'flex', gap: 'var(--spacing-3)' }}>
      <Button 
        variant={product.isPublished ? "outline" : "primary"}
        onClick={handleTogglePublish}
        isLoading={isPublishing}
        icon={product.isPublished ? EyeOff : Globe}
      >
        {product.isPublished ? 'Unpublish' : 'Publish'}
      </Button>
      <Button 
        variant="danger" 
        onClick={() => setIsDeleteModalOpen(true)}
        icon={Trash2}
      >
        Delete
      </Button>
    </div>
  );

  return (
    <AdminPage>
      <PageHeader 
        title={`Edit ${product.name}`}
        breadcrumbs={[
          { label: 'Products', href: ROUTES.ADMIN_PRODUCTS },
          { label: 'Edit Product' }
        ]}
        action={actions}
      />
      
      <ProductForm 
        mode="edit" 
        initialData={product}
        categories={categories} 
        subcategories={subcategories} 
        onSubmitSuccess={fetchProductAndMetadata} 
      />

      {product.hasVariants ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', marginTop: '2rem' }}>
          {product.variants?.map((variant) => (
            <ImageManager 
              key={variant._id}
              product={product} 
              variant={variant}
              onUpdate={fetchProductAndMetadata}
            />
          ))}
        </div>
      ) : (
        <ImageManager 
          product={product} 
          onUpdate={fetchProductAndMetadata}
        />
      )}

      <ConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="Delete Product"
        message="Are you sure you want to delete this product? This action will hide the product from customers, but historical order data will be preserved."
        confirmText="Delete Product"
        isLoading={isDeleting}
      />
    </AdminPage>
  );
};
