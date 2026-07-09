import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminPage, PageHeader } from '../../../components/admin/ui/AdminPage';
import { DataTable } from '../../../components/admin/ui/DataTable';
import { StatusBadge } from '../../../components/admin/ui/StatusBadge';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { ConfirmModal } from '../../../components/admin/ui/ConfirmModal';
import { Plus, Edit, Trash2, Globe, EyeOff, Search } from 'lucide-react';
import { adminProductService } from '../../../services/adminProductService';
import { categoryService } from '../../../services/categoryService';
import { getImageUrl } from '../../../utils/imageUtils';
import { toast } from 'react-toastify';
import { ROUTES } from '../../../constants/routes';

// Debounce hook
function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}

export const ProductsList = () => {
  const navigate = useNavigate();
  
  // Data State
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, totalPages: 1 });
  const [isLoading, setIsLoading] = useState(true);

  // Filter State
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput, 500);
  const [filterCategory, setFilterCategory] = useState('');
  const [filterStatus, setFilterStatus] = useState(''); // '' | 'true' | 'false'
  const [sortBy, setSortBy] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);

  // Modals
  const [productToDelete, setProductToDelete] = useState(null);

  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = {
        page: currentPage,
        limit: 10,
        sort: sortBy,
      };
      if (debouncedSearch) params.search = debouncedSearch;
      if (filterCategory) params.category = filterCategory;
      if (filterStatus) params.published = filterStatus;

      const res = await adminProductService.getProducts(params);
      setProducts(res.products || []);
      setPagination(res.pagination || { page: 1, limit: 10, totalPages: 1 });
    } catch (error) {
      toast.error('Failed to load products');
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, debouncedSearch, filterCategory, filterStatus, sortBy]);

  useEffect(() => {
    const fetchCats = async () => {
      try {
        const res = await categoryService.getCategories();
        setCategories(res.data?.categories || res.categories || []);
      } catch (error) {
        console.error('Failed to load categories');
      }
    };
    fetchCats();
  }, []);

  useEffect(() => {
    // Reset to page 1 when filters change
    setCurrentPage(1);
  }, [debouncedSearch, filterCategory, filterStatus, sortBy]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleTogglePublish = async (id) => {
    try {
      await adminProductService.togglePublish(id);
      toast.success('Publish status updated');
      fetchProducts();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const confirmDelete = async () => {
    if (!productToDelete) return;
    try {
      await adminProductService.deleteProduct(productToDelete._id);
      toast.success('Product deleted successfully');
      fetchProducts();
    } catch (error) {
      toast.error('Failed to delete product');
    } finally {
      setProductToDelete(null);
    }
  };

  const columns = [
    {
      header: 'Image',
      accessor: 'image',
      cell: (product) => {
        const primaryImage = product.images?.find(img => img.isPrimary) || product.images?.[0];
        return (
          <div style={{ width: 40, height: 40, borderRadius: 4, overflow: 'hidden', backgroundColor: 'var(--surface-secondary)' }}>
            {primaryImage ? (
              <img src={getImageUrl(primaryImage.path)} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : null}
          </div>
        );
      }
    },
    {
      header: 'Product',
      accessor: 'name',
      cell: (product) => (
        <div>
          <div style={{ fontWeight: 600 }}>{product.name}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{product.sku}</div>
        </div>
      )
    },
    {
      header: 'Category',
      accessor: 'category',
      cell: (product) => product.category?.name || '-'
    },
    {
      header: 'Price',
      accessor: 'price',
      cell: (product) => `₹${product.price?.toFixed(2)}`
    },
    {
      header: 'Stock',
      accessor: 'stock',
      cell: (product) => (
        <span style={{ color: product.stock <= 0 ? 'var(--danger-main)' : product.stock <= 5 ? 'var(--warning-main)' : 'inherit' }}>
          {product.stock}
        </span>
      )
    },
    {
      header: 'Status',
      accessor: 'status',
      cell: (product) => (
        <StatusBadge 
          status={product.isPublished ? 'Active' : 'Draft'} 
          variant={product.isPublished ? 'success' : 'warning'} 
        />
      )
    },
    {
      header: 'Actions',
      accessor: 'actions',
      cell: (product) => (
        <div style={{ display: 'flex', gap: 'var(--spacing-2)' }}>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => handleTogglePublish(product._id)}
            title={product.isPublished ? 'Unpublish' : 'Publish'}
          >
            {product.isPublished ? <EyeOff size={16} /> : <Globe size={16} />}
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => navigate(ROUTES.ADMIN_PRODUCT_EDIT(product._id))}
            title="Edit"
          >
            <Edit size={16} />
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setProductToDelete(product)}
            title="Delete"
            style={{ color: 'var(--danger-main)' }}
          >
            <Trash2 size={16} />
          </Button>
        </div>
      )
    }
  ];

  const headerActions = (
    <Button 
      icon={Plus} 
      onClick={() => navigate(ROUTES.ADMIN_PRODUCT_CREATE)}
    >
      Add Product
    </Button>
  );

  return (
    <AdminPage>
      <PageHeader 
        title="Products" 
        action={headerActions}
      />

      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
        gap: 'var(--spacing-4)', 
        marginBottom: 'var(--spacing-6)' 
      }}>
        <div style={{ position: 'relative' }}>
          <Input 
            placeholder="Search products..." 
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
          <Search size={18} style={{ position: 'absolute', right: '12px', top: '10px', color: 'var(--text-muted)' }} />
        </div>
        
        <Select 
          value={filterCategory} 
          onChange={(e) => setFilterCategory(e.target.value)}
        >
          <option value="">All Categories</option>
          {categories.map(c => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </Select>

        <Select 
          value={filterStatus} 
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="true">Published</option>
          <option value="false">Draft</option>
        </Select>

        <Select 
          value={sortBy} 
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="name_asc">Name (A-Z)</option>
          <option value="name_desc">Name (Z-A)</option>
          <option value="price_asc">Price (Low-High)</option>
          <option value="price_desc">Price (High-Low)</option>
        </Select>
      </div>

      <DataTable 
        columns={columns} 
        data={products} 
        loading={isLoading} 
        keyExtractor={(row) => row._id}
        emptyMessage="No products found matching your filters."
      />

      {/* Basic Pagination Controls */}
      {!isLoading && pagination.totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--spacing-2)', marginTop: 'var(--spacing-4)' }}>
          <Button 
            variant="outline" 
            size="sm" 
            disabled={!pagination.hasPrevious}
            onClick={() => setCurrentPage(p => p - 1)}
          >
            Previous
          </Button>
          <div style={{ display: 'flex', alignItems: 'center', padding: '0 var(--spacing-2)' }}>
            Page {pagination.page} of {pagination.totalPages}
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            disabled={!pagination.hasNext}
            onClick={() => setCurrentPage(p => p + 1)}
          >
            Next
          </Button>
        </div>
      )}

      <ConfirmModal
        isOpen={!!productToDelete}
        onClose={() => setProductToDelete(null)}
        onConfirm={confirmDelete}
        title="Delete Product"
        message={`Are you sure you want to delete "${productToDelete?.name}"?`}
        confirmText="Delete"
      />
    </AdminPage>
  );
};
