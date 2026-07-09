import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminPage, PageHeader } from '../../../components/admin/ui/AdminPage';
import { ProductForm } from '../../../components/admin/Products/ProductForm';
import { categoryService } from '../../../services/categoryService';
import { toast } from 'react-toastify';
import { ROUTES } from '../../../constants/routes';

export const CreateProduct = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const [catsRes, subsRes] = await Promise.all([
          categoryService.getCategories(),
          categoryService.getSubcategories()
        ]);
        // Handle axios response wrapper
        setCategories(catsRes.data?.categories || catsRes.categories || []);
        setSubcategories(subsRes.data?.subcategories || subsRes.subcategories || []);
      } catch (error) {
        toast.error('Failed to load categories');
      } finally {
        setIsLoading(false);
      }
    };
    fetchMetadata();
  }, []);

  const handleSuccess = (newProductId) => {
    // Navigate to edit mode so images can be uploaded
    navigate(ROUTES.ADMIN_PRODUCT_EDIT(newProductId), { replace: true });
  };

  if (isLoading) {
    return (
      <AdminPage>
        <PageHeader title="Create Product" />
        <p>Loading form...</p>
      </AdminPage>
    );
  }

  return (
    <AdminPage>
      <PageHeader 
        title="Create Product"
        breadcrumbs={[
          { label: 'Products', href: ROUTES.ADMIN_PRODUCTS },
          { label: 'Create' }
        ]}
      />
      <div style={{ marginBottom: 'var(--spacing-6)' }}>
        <p style={{ color: 'var(--text-secondary)' }}>
          Tip: You must save the product first before you can upload images or publish it.
        </p>
      </div>
      
      <ProductForm 
        mode="create" 
        categories={categories} 
        subcategories={subcategories} 
        onSubmitSuccess={handleSuccess} 
      />
    </AdminPage>
  );
};
