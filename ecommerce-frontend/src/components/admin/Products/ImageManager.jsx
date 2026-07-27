import React, { useRef, useState } from 'react';
import { Upload, X, Star } from 'lucide-react';
import { Button } from '../../ui/Button';
import { ConfirmModal } from '../ui/ConfirmModal';
import { adminProductService } from '../../../services/adminProductService';
import { toast } from 'react-toastify';
import styles from './ImageManager.module.scss';
import { getImageUrl } from '../../../utils/imageUtils';

export const ImageManager = ({ product, variant = null, onUpdate }) => {
  const fileInputRef = useRef(null);
  const [isUploading, setIsUploading] = useState(false);
  const [imageToDelete, setImageToDelete] = useState(null);

  const images = variant ? (variant.images || []) : (product?.images || []);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    setIsUploading(true);
    let successCount = 0;

    for (const file of files) {
      try {
        await adminProductService.uploadImage(product._id, file, {
          isPrimary: images.length === 0 && successCount === 0,
          variantId: variant ? variant._id : undefined
        });
        successCount++;
      } catch (error) {
        toast.error(`Failed to upload ${file.name}`);
      }
    }

    if (successCount > 0) {
      toast.success(`Successfully uploaded ${successCount} image(s)`);
      if (onUpdate) onUpdate(); // Refresh product data
    }

    setIsUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const confirmDelete = async () => {
    if (!imageToDelete) return;
    
    try {
      await adminProductService.deleteImage(product._id, imageToDelete._id, variant ? variant._id : null);
      toast.success('Image deleted successfully');
      if (onUpdate) onUpdate();
    } catch (error) {
      toast.error('Failed to delete image');
    } finally {
      setImageToDelete(null);
    }
  };

  const handleSetPrimary = async (image) => {
    try {
      await adminProductService.setPrimaryImage(product._id, image._id, variant ? variant._id : null);
      toast.success('Primary image updated');
      if (onUpdate) onUpdate();
    } catch (error) {
      toast.error('Failed to update primary image');
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h3 className={styles.title}>{variant ? `Images - ${variant.primaryValue}` : 'Product Images'}</h3>
        <input
          type="file"
          ref={fileInputRef}
          className={styles.hiddenInput}
          multiple
          accept="image/jpeg, image/png, image/webp"
          onChange={handleFileChange}
        />
        <Button 
          variant="outline" 
          size="sm" 
          icon={Upload} 
          onClick={handleUploadClick}
          isLoading={isUploading}
        >
          Upload Images
        </Button>
      </div>

      <div className={styles.grid}>
        {images.map((image) => (
          <div key={image._id} className={styles.imageCard}>
            <div className={styles.imageWrapper}>
              <img src={getImageUrl(image.path)} alt={image.altText || product.name} />
              
              <div className={styles.overlay}>
                {image.isPrimary ? (
                  <span className={styles.primaryBadge}>
                    <Star size={12} fill="currentColor" /> Primary
                  </span>
                ) : (
                  <button
                    type="button"
                    className={styles.makePrimaryButton}
                    onClick={() => handleSetPrimary(image)}
                  >
                    Make Primary
                  </button>
                )}
                <button
                  type="button"
                  className={styles.deleteButton}
                  onClick={() => setImageToDelete(image)}
                  aria-label="Delete image"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}

        {images.length === 0 && !isUploading && (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>
              <Upload size={32} />
            </div>
            <p>No images uploaded yet.</p>
            <span>Upload up to 5MB per image (JPEG, PNG, WEBP)</span>
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={!!imageToDelete}
        onClose={() => setImageToDelete(null)}
        onConfirm={confirmDelete}
        title="Delete Image"
        message="Are you sure you want to delete this image? This action cannot be undone."
        confirmText="Delete Image"
      />
    </div>
  );
};
