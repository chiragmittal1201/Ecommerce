import React, { useState, useEffect } from 'react';
import { Star } from 'lucide-react';
import { Button, Spinner, ConfirmModal } from '../../../../components/ui';
import { ReviewCard, ReviewFormModal } from '../../../../components/reviews';
import { reviewService } from '../../../../services/reviewService';
import { orderService } from '../../../../services/orderService';
import { useAuth } from '../../../../contexts/AuthContext';
import styles from './ProductReviews.module.scss';

export const ProductReviews = ({ product }) => {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [canReview, setCanReview] = useState(false);
  const [userReview, setUserReview] = useState(null);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deleteModalState, setDeleteModalState] = useState({ isOpen: false, reviewId: null });

  useEffect(() => {
    fetchReviews();
    if (user) {
      checkReviewEligibility();
    }
  }, [product.id, user]);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const res = await reviewService.getProductReviews(product.id);
      const fetchedReviews = res.reviews || [];
      setReviews(fetchedReviews);
      
      if (user) {
        const existing = fetchedReviews.find(r => r.user?._id === user._id || r.user === user._id);
        if (existing) {
          setUserReview(existing);
        }
      }
    } catch (error) {
      console.error('Error fetching reviews:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkReviewEligibility = async () => {
    try {
      // Fetch user's orders to see if they bought this product and it was delivered
      const orders = await orderService.getMyOrders();
      const hasPurchased = orders.some(order => 
        order.status === 'Delivered' && 
        order.items?.some(item => item.productId === product.id || item.product?.id === product.id)
      );
      setCanReview(hasPurchased);
    } catch (error) {
      console.error('Error checking eligibility:', error);
    }
  };

  const handleOpenModal = () => {
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleSubmitReview = async ({ rating, comment }) => {
    try {
      setSubmitting(true);
      if (userReview) {
        await reviewService.updateReview(userReview._id, { rating, comment });
      } else {
        await reviewService.createReview(product.id, { rating, comment });
      }
      await fetchReviews();
      setIsModalOpen(false);
    } catch (error) {
      console.error('Error submitting review:', error);
      throw error;
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDeleteReview = (reviewId) => {
    setDeleteModalState({ isOpen: true, reviewId });
  };

  const handleDeleteReview = async () => {
    const { reviewId } = deleteModalState;
    if (!reviewId) return;
    
    await reviewService.deleteReview(reviewId);
    setUserReview(null);
    await fetchReviews();
    setDeleteModalState({ isOpen: false, reviewId: null });
  };

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <Spinner size="md" />
        <p>Loading reviews...</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.summarySection}>
        <div className={styles.ratingStats}>
          <div className={styles.averageRating}>
            <span className={styles.score}>{product.averageRating?.toFixed(1) || '0.0'}</span>
            <div className={styles.stars}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  size={20}
                  className={star <= Math.round(product.averageRating || 0) ? styles.starFilled : styles.starEmpty}
                  fill={star <= Math.round(product.averageRating || 0) ? 'currentColor' : 'none'}
                />
              ))}
            </div>
            <span className={styles.totalCount}>Based on {product.totalReviews || 0} reviews</span>
          </div>
        </div>

        <div className={styles.actionSection}>
          {user ? (
            canReview ? (
              userReview ? (
                <div className={styles.reviewPrompt}>
                  <p>You have already reviewed this product.</p>
                  <Button variant="outline" onClick={handleOpenModal}>Edit Your Review</Button>
                </div>
              ) : (
                <div className={styles.reviewPrompt}>
                  <p>Share your thoughts with other customers.</p>
                  <Button variant="primary" onClick={handleOpenModal}>Write a Review</Button>
                </div>
              )
            ) : (
              <p className={styles.notice}>You must purchase and receive this product to write a review.</p>
            )
          ) : (
            <p className={styles.notice}>Please log in to write a review.</p>
          )}
        </div>
      </div>

      <div className={styles.reviewsList}>
        {reviews.length === 0 ? (
          <div className={styles.emptyState}>
            <p>No reviews yet. Be the first to review this product!</p>
          </div>
        ) : (
          reviews.map(review => (
            <ReviewCard 
              key={review._id} 
              review={review} 
              currentUserId={user?._id}
              onEdit={handleOpenModal}
              onDelete={confirmDeleteReview}
            />
          ))
        )}
      </div>

      <ReviewFormModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSubmit={handleSubmitReview}
        initialData={userReview}
        isLoading={submitting}
      />
      
      <ConfirmModal
        isOpen={deleteModalState.isOpen}
        onClose={() => setDeleteModalState({ isOpen: false, reviewId: null })}
        onConfirm={handleDeleteReview}
        title="Delete Review"
        message="Are you sure you want to delete your review?&#10;&#10;This action cannot be undone."
        confirmText="Delete Review"
        isDanger={true}
      />
    </div>
  );
};

export default ProductReviews;
