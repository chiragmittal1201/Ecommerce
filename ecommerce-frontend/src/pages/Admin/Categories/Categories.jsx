import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { toast } from 'react-toastify';
import { 
  AdminPage, 
  PageHeader, 
  AdminCard, 
  DataTable, 
  StatusBadge, 
  ConfirmModal,
  TableSkeleton
} from '../../../components/admin/ui';
import { 
  Button, 
  Modal, 
  Input, 
  Textarea, 
  Select, 
  EmptyState 
} from '../../../components/ui';
import { categoryService } from '../../../services/categoryService';

export const Categories = () => {
  // State
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modals
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isSubcategoryModalOpen, setIsSubcategoryModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  
  // Form & Edit State
  const [editingCategory, setEditingCategory] = useState(null);
  const [editingSubcategory, setEditingSubcategory] = useState(null);
  const [deletingItem, setDeletingItem] = useState(null); // { type: 'category' | 'subcategory', id }

  // Form Data
  const [categoryForm, setCategoryForm] = useState({ name: '', description: '', metaTitle: '', metaDescription: '' });
  const [subcategoryForm, setSubcategoryForm] = useState({ category: '', name: '', description: '', sortOrder: 0 });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [catsRes, subsRes] = await Promise.all([
        categoryService.getCategories(),
        categoryService.getSubcategories()
      ]);
      setCategories(catsRes.categories || []);
      setSubcategories(subsRes.subcategories || []);
    } catch (error) {
      toast.error('Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Category Actions
  const handleOpenCategoryModal = (cat = null) => {
    if (cat) {
      setEditingCategory(cat);
      setCategoryForm({
        name: cat.name,
        description: cat.description || '',
        metaTitle: cat.metaTitle || '',
        metaDescription: cat.metaDescription || ''
      });
    } else {
      setEditingCategory(null);
      setCategoryForm({ name: '', description: '', metaTitle: '', metaDescription: '' });
    }
    setIsCategoryModalOpen(true);
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    try {
      if (editingCategory) {
        await categoryService.updateCategory(editingCategory._id, categoryForm);
        toast.success('Category updated successfully');
      } else {
        await categoryService.createCategory(categoryForm);
        toast.success('Category created successfully');
      }
      setIsCategoryModalOpen(false);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save category');
    }
  };

  // Subcategory Actions
  const handleOpenSubcategoryModal = (sub = null) => {
    if (sub) {
      setEditingSubcategory(sub);
      setSubcategoryForm({
        category: sub.category?._id || sub.category || '',
        name: sub.name,
        description: sub.description || '',
        sortOrder: sub.sortOrder || 0
      });
    } else {
      setEditingSubcategory(null);
      setSubcategoryForm({ category: categories.length > 0 ? categories[0]._id : '', name: '', description: '', sortOrder: 0 });
    }
    setIsSubcategoryModalOpen(true);
  };

  const handleSaveSubcategory = async (e) => {
    e.preventDefault();
    try {
      if (editingSubcategory) {
        await categoryService.updateSubcategory(editingSubcategory._id, subcategoryForm);
        toast.success('Subcategory updated successfully');
      } else {
        await categoryService.createSubcategory(subcategoryForm);
        toast.success('Subcategory created successfully');
      }
      setIsSubcategoryModalOpen(false);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save subcategory');
    }
  };

  // Delete Actions
  const handleDeleteConfirm = async () => {
    if (!deletingItem) return;
    try {
      if (deletingItem.type === 'category') {
        await categoryService.deleteCategory(deletingItem.id);
        toast.success('Category deleted successfully');
      } else {
        await categoryService.deleteSubcategory(deletingItem.id);
        toast.success('Subcategory deleted successfully');
      }
      setIsDeleteModalOpen(false);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || `Failed to delete ${deletingItem.type}`);
    }
  };

  // Columns
  const categoryColumns = [
    { header: "Name", accessor: "name" },
    { header: "Slug", accessor: "slug" },
    { 
      header: "Status", 
      accessor: "isActive", 
      cell: (row) => <StatusBadge status={row.isActive ? 'published' : 'draft'} /> 
    },
    {
      header: "Actions",
      accessor: "actions",
      align: 'right',
      cell: (row) => (
        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
          <Button variant="ghost" size="sm" icon={Edit2} onClick={() => handleOpenCategoryModal(row)} />
          <Button variant="ghost" size="sm" icon={Trash2} onClick={() => {
            setDeletingItem({ type: 'category', id: row._id });
            setIsDeleteModalOpen(true);
          }} />
        </div>
      )
    }
  ];

  const subcategoryColumns = [
    { header: "Name", accessor: "name" },
    { 
      header: "Parent Category", 
      accessor: "category",
      cell: (row) => {
        // Handle populated vs unpopulated category
        const catId = typeof row.category === 'object' ? row.category._id : row.category;
        const parent = categories.find(c => c._id === catId);
        return parent ? parent.name : 'Unknown';
      }
    },
    { header: "Sort Order", accessor: "sortOrder", align: 'right' },
    { 
      header: "Status", 
      accessor: "isActive", 
      cell: (row) => <StatusBadge status={row.isActive ? 'published' : 'draft'} /> 
    },
    {
      header: "Actions",
      accessor: "actions",
      align: 'right',
      cell: (row) => (
        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
          <Button variant="ghost" size="sm" icon={Edit2} onClick={() => handleOpenSubcategoryModal(row)} />
          <Button variant="ghost" size="sm" icon={Trash2} onClick={() => {
            setDeletingItem({ type: 'subcategory', id: row._id });
            setIsDeleteModalOpen(true);
          }} />
        </div>
      )
    }
  ];

  if (loading) {
    return (
      <AdminPage>
        <PageHeader title="Categories" />
        <TableSkeleton />
      </AdminPage>
    );
  }

  return (
    <AdminPage>
      <PageHeader 
        title="Categories" 
        subtitle="Manage product categories and subcategories."
        action={
          <div style={{ display: 'flex', gap: '1rem' }}>
            <Button variant="outline" icon={Plus} onClick={() => handleOpenSubcategoryModal()}>Add Subcategory</Button>
            <Button variant="primary" icon={Plus} onClick={() => handleOpenCategoryModal()}>Add Category</Button>
          </div>
        }
      />

      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <AdminCard title="Parent Categories">
          <DataTable 
            columns={categoryColumns} 
            data={categories} 
            keyExtractor={(row) => row._id}
            emptyMessage="No categories found."
          />
        </AdminCard>

        <AdminCard title="Subcategories">
          <DataTable 
            columns={subcategoryColumns} 
            data={subcategories} 
            keyExtractor={(row) => row._id}
            emptyMessage="No subcategories found."
          />
        </AdminCard>
      </div>

      {/* Category Modal */}
      <Modal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        title={editingCategory ? "Edit Category" : "Add Category"}
      >
        <form onSubmit={handleSaveCategory} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
          <Input 
            label="Name" 
            value={categoryForm.name} 
            onChange={(e) => setCategoryForm({...categoryForm, name: e.target.value})} 
            required 
          />
          <Textarea 
            label="Description" 
            value={categoryForm.description} 
            onChange={(e) => setCategoryForm({...categoryForm, description: e.target.value})} 
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
            <Button type="button" variant="outline" onClick={() => setIsCategoryModalOpen(false)}>Cancel</Button>
            <Button type="submit">{editingCategory ? "Update" : "Create"}</Button>
          </div>
        </form>
      </Modal>

      {/* Subcategory Modal */}
      <Modal
        isOpen={isSubcategoryModalOpen}
        onClose={() => setIsSubcategoryModalOpen(false)}
        title={editingSubcategory ? "Edit Subcategory" : "Add Subcategory"}
      >
        <form onSubmit={handleSaveSubcategory} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
          <Input 
            label="Name" 
            value={subcategoryForm.name} 
            onChange={(e) => setSubcategoryForm({...subcategoryForm, name: e.target.value})} 
            required 
          />
          <Select 
            label="Parent Category" 
            value={subcategoryForm.category}
            onChange={(e) => setSubcategoryForm({...subcategoryForm, category: e.target.value})}
            required
          >
            <option value="">Select Category</option>
            {categories.map(c => (
              <option key={c._id} value={c._id}>{c.name}</option>
            ))}
          </Select>
          <Textarea 
            label="Description" 
            value={subcategoryForm.description} 
            onChange={(e) => setSubcategoryForm({...subcategoryForm, description: e.target.value})} 
          />
          <Input 
            type="number"
            label="Sort Order" 
            value={subcategoryForm.sortOrder} 
            onChange={(e) => setSubcategoryForm({...subcategoryForm, sortOrder: parseInt(e.target.value, 10) || 0})} 
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
            <Button type="button" variant="outline" onClick={() => setIsSubcategoryModalOpen(false)}>Cancel</Button>
            <Button type="submit">{editingSubcategory ? "Update" : "Create"}</Button>
          </div>
        </form>
      </Modal>

      {/* Delete Modal */}
      <ConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDeleteConfirm}
        title={`Delete ${deletingItem?.type === 'category' ? 'Category' : 'Subcategory'}`}
        message={`Are you sure you want to deactivate this ${deletingItem?.type}? It will no longer be available for products.`}
        confirmText="Delete"
      />
    </AdminPage>
  );
};

export default Categories;
