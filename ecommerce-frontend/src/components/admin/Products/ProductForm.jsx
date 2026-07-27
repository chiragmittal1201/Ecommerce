import React, { useEffect, useState } from 'react';
import { useForm, Controller, useFieldArray } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { Input } from '../../ui/Input';
import { Select } from '../../ui/Select';
import { Textarea } from '../../ui/Textarea';
import { Button } from '../../ui/Button';
import { ConfirmModal } from '../ui/ConfirmModal';
import { VariantBuilder } from './VariantBuilder';
import { AttributeModal } from './AttributeModal';
import styles from './ProductForm.module.scss';
import { toast } from 'react-toastify';
import { adminProductService } from '../../../services/adminProductService';
import { ROUTES } from '../../../constants/routes';
import { attributeService } from '../../../services/attributeService';

export const ProductForm = ({
  mode = 'create',
  initialData = null,
  categories = [],
  subcategories = [],
  onSubmitSuccess,
}) => {
  const navigate = useNavigate();
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [isAttributeModalOpen, setIsAttributeModalOpen] = useState(false);
  const [attributesList, setAttributesList] = useState([]);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);

  const { register, handleSubmit, control, watch, setValue, formState: { errors, isDirty, isSubmitting }, reset } = useForm({
    defaultValues: {
      name: initialData?.name || '',
      slug: initialData?.slug || '',
      sku: initialData?.sku || '',
      description: initialData?.description || '',
      shortDescription: initialData?.shortDescription || '',
      category: initialData?.category?._id || initialData?.category || '',
      subcategory: initialData?.subcategory?._id || initialData?.subcategory || '',
      price: initialData?.price || '',
      compareAtPrice: initialData?.compareAtPrice || '',
      costPrice: initialData?.costPrice || '',
      stock: initialData?.stock || 0,
      inventoryStatus: initialData?.inventoryStatus || 'in-stock',
      brand: initialData?.brand || '',
      tags: initialData?.tags?.join(', ') || '',
      hasVariants: initialData?.hasVariants || false,

      attributes: initialData?.attributes?.map(attr => ({
        attribute: attr.attribute?._id || attr.attribute || '',
        value: attr.value || '',
      })) || [],

      variantConfig: initialData?.variantConfig
        ? {
          primaryAttribute:
            initialData.variantConfig.primaryAttribute?._id ||
            initialData.variantConfig.primaryAttribute ||
            '',

          subAttribute:
            initialData.variantConfig.subAttribute?._id ||
            initialData.variantConfig.subAttribute ||
            '',
        }
        : {
          primaryAttribute: '',
          subAttribute: '',
        },

      variants: initialData?.variants || [],
    },
  });

  const {
    fields: specificationFields,
    append: appendSpecification,
    remove: removeSpecification,
  } = useFieldArray({
    control,
    name: 'attributes',
  });

  // Load available attributes for VariantBuilder
  useEffect(() => {
    const load = async () => {
      try {
        const res = await attributeService.getAttributes();
        setAttributesList(res.attributes || []);
      } catch (e) {
        console.error('Failed to load attributes', e);
      }
    };
    load();
  }, []);

  const watchName = watch('name');
  const watchCategory = watch('category');
  const watchHasVariants = watch('hasVariants');

  // Smart slug generation
  useEffect(() => {
    if (mode === 'create' && !slugManuallyEdited && watchName) {
      const generatedSlug = watchName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');
      setValue('slug', generatedSlug, { shouldValidate: true });
    }
  }, [watchName, slugManuallyEdited, mode, setValue]);

  const derivedStockStatus = React.useMemo(() => {
    const stockVal = Number(watch('stock')) || 0;
    if (stockVal <= 0) return 'Out of Stock';
    if (stockVal <= 5) return 'Low Stock';
    return 'In Stock';
  }, [watch('stock')]);

  const handleSlugChange = (e) => {
    setSlugManuallyEdited(true);
    setValue('slug', e.target.value, { shouldValidate: true, shouldDirty: true });
  };

  const onSubmit = async (data) => {
    try {
      const payload = {
        ...data,
        price: Number(data.price),
        compareAtPrice: data.compareAtPrice ? Number(data.compareAtPrice) : undefined,
        costPrice: data.costPrice ? Number(data.costPrice) : undefined,
        stock: Number(data.stock) || 0,
        tags: data.tags ? data.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      };

      if (mode === 'create') {
        const product = await adminProductService.createProduct(payload);
        toast.success('Product created successfully!');
        reset(payload);
        if (onSubmitSuccess) onSubmitSuccess(product._id);
      } else {
        const product = await adminProductService.updateProduct(initialData._id, payload);
        toast.success('Product updated successfully!');
        reset(payload);
        if (onSubmitSuccess) onSubmitSuccess(product._id);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save product');
    }
  };

  const handleCancel = () => {
    if (isDirty) setIsConfirmModalOpen(true);
    else navigate(ROUTES.ADMIN_PRODUCTS);
  };

  const confirmDiscard = () => {
    setIsConfirmModalOpen(false);
    navigate(ROUTES.ADMIN_PRODUCTS);
  };

  const availableSubcategories = subcategories.filter(
    sub => sub.category === watchCategory || sub.category?._id === watchCategory
  );

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
        <div className={styles.grid}>
          {/* Main Info */}
          <div className={styles.mainColumn}>
            <div className={styles.section}>
              <h3 className={styles.sectionTitle}>General Information</h3>
              <div className={styles.formGroup}>
                <Input
                  label="Product Name"
                  {...register('name', { required: 'Name is required' })}
                  error={errors.name?.message}
                />
              </div>
              <div className={styles.formGroup}>
                <Input
                  label="Slug"
                  {...register('slug', { required: 'Slug is required' })}
                  onChange={handleSlugChange}
                  error={errors.slug?.message}
                  helperText="Unique identifier used in URLs"
                />
              </div>
              <div className={styles.formGroup}>
                <Textarea
                  label="Description"
                  {...register('description', { required: 'Description is required' })}
                  error={errors.description?.message}
                  rows={6}
                />
              </div>
              <div className={styles.formGroup}>
                <Textarea
                  label="Short Description"
                  {...register('shortDescription')}
                  error={errors.shortDescription?.message}
                  rows={2}
                />
              </div>
            </div>


            {/* Variant Builder */}
            {watchHasVariants && (
              <VariantBuilder
                control={control}
                register={register}
                errors={errors}
                watch={watch}
                setValue={setValue}
                availableAttributes={attributesList}
              />
            )}
          </div>

          <div className={styles.section}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '1rem',
              }}
            >
              <h3 className={styles.sectionTitle}>Specifications</h3>

              <Button
                type="button"
                variant="outline"
                onClick={() => setIsAttributeModalOpen(true)}
              >
                Add Attribute
              </Button>
            </div>

            {specificationFields.map((fieldItem, index) => (
              <div
                key={fieldItem.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr auto',
                  gap: '1rem',
                  marginBottom: '1rem',
                }}
              >
                <Controller
                  control={control}
                  name={`attributes.${index}.attribute`}
                  render={({ field }) => (
                    <Select {...field}>
                      <option value="">Select Attribute</option>

                      {attributesList.map(attr => (
                        <option key={attr._id} value={attr._id}>
                          {attr.name}
                        </option>
                      ))}
                    </Select>
                  )}
                />

                <Input
                  {...register(`attributes.${index}.value`)}
                  placeholder="Value"
                />

                <Button
                  type="button"
                  variant="danger"
                  onClick={() => removeSpecification(index)}
                >
                  Remove
                </Button>
              </div>
            ))}

            <Button
              type="button"
              onClick={() => appendSpecification({
                attribute: '',
                value: '',
              })}

            >
              + Add Specification
            </Button>
          </div>

          {/* Sidebar */}
          <div className={styles.sideColumn}>
            <div className={styles.section}>
              <h3 className={styles.sectionTitle}>Organization</h3>

              <div className={styles.formGroup}>
                <Input
                  label="SKU"
                  {...register('sku', { required: 'SKU is required' })}
                  error={errors.sku?.message}
                />
              </div>

              <div className={styles.formGroup}>
                <Select
                  label="Category"
                  {...register('category', { required: 'Category is required' })}
                  error={errors.category?.message}
                >
                  <option value="">Select Category</option>
                  {categories.map(cat => (
                    <option key={cat._id} value={cat._id}>{cat.name}</option>
                  ))}
                </Select>
              </div>

              <div className={styles.formGroup}>
                <Select
                  label="Subcategory"
                  {...register('subcategory', { required: 'Subcategory is required' })}
                  error={errors.subcategory?.message}
                  disabled={!watchCategory}
                >
                  <option value="">Select Subcategory</option>
                  {availableSubcategories.map(sub => (
                    <option key={sub._id} value={sub._id}>{sub.name}</option>
                  ))}
                </Select>
              </div>

              <div className={styles.formGroup}>
                <Input
                  label="Brand"
                  {...register('brand')}
                  placeholder="Future ready"
                />
              </div>

              <div className={styles.formGroup}>
                <Input
                  label="Tags"
                  {...register('tags')}
                  placeholder="summer, casual, etc."
                />
              </div>

              {/* Has Variants toggle */}
              <div className={styles.formGroup}>
                <label style={{ display: 'flex', alignItems: 'center' }}>
                  <input type="checkbox" {...register('hasVariants')} style={{ marginRight: '0.5rem' }} />
                  Enable Variants
                </label>
              </div>
            </div>

            <div className={styles.section}>
              <h3 className={styles.sectionTitle}>Pricing</h3>
              <div className={styles.formGroup}>
                <Input
                  type="number"
                  step="0.01"
                  label="Price"
                  {...register('price', { required: 'Price is required', min: 0 })}
                  error={errors.price?.message}
                />
              </div>
              <div className={styles.formGroup}>
                <Input
                  type="number"
                  step="0.01"
                  label="Compare At Price"
                  {...register('compareAtPrice')}
                />
              </div>
              <div className={styles.formGroup}>
                <Input
                  type="number"
                  step="0.01"
                  label="Cost Price"
                  {...register('costPrice')}
                />
              </div>
            </div>

            <div className={styles.section}>
              <h3 className={styles.sectionTitle}>Inventory</h3>
              <div className={styles.twoCol}>
                <Input
                  type="number"
                  min="0"
                  label="Stock"
                  {...register('stock', { min: 0 })}
                  onKeyDown={e => {
                    if (['-', '+', 'e', 'E', '.'].includes(e.key)) e.preventDefault();
                  }}
                  onInput={e => {
                    if (e.target.value !== '' && Number(e.target.value) < 0) {
                      e.target.value = 0;
                    }
                  }}
                  error={errors.stock?.message}
                />
              </div>
              <p className={styles.stockStatus}>Status: <strong data-status={derivedStockStatus}>{derivedStockStatus}</strong></p>
            </div>
          </div>
        </div>

        <div className={styles.formActions}>
          <Button type="button" variant="outline" onClick={handleCancel}>Cancel</Button>
          <Button type="submit" isLoading={isSubmitting}>{mode === 'create' ? 'Save and Continue' : 'Save Changes'}</Button>
        </div>
      </form>

      <ConfirmModal
        isOpen={isConfirmModalOpen}
        onClose={() => setIsConfirmModalOpen(false)}
        onConfirm={confirmDiscard}
        title="Discard Changes?"
        message="You have unsaved changes. Are you sure you want to leave without saving?"
        confirmText="Discard"
        cancelText="Keep Editing"
      />

      <AttributeModal
        isOpen={isAttributeModalOpen}
        onClose={() => setIsAttributeModalOpen(false)}
        onSuccess={async () => {
          const res = await attributeService.getAttributes();
          setAttributesList(res.attributes || []);
          setIsAttributeModalOpen(false);
        }}
      />
    </>
  );
};
