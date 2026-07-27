import React, { useState, useEffect } from 'react';
import { Star } from 'lucide-react';
import { Modal, Button, Textarea } from '../ui';
import styles from './ReviewFormModal.module.scss';

export const ReviewFormModal = ({ isOpen, onClose, onSubmit, initialData = null, isLoading = false }) => {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setRating(initialData?.rating || 0);
      setComment(initialData?.comment || '');
      setError('');
    }
  }, [isOpen, initialData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) {
      setError('Please select a rating.');
      return;
    }
    
    try {
      setError('');
      await onSubmit({ rating, comment });
    } catch (err) {
      setError(err.message || 'An unexpected error occurred.');
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialData ? "Edit Your Review" : "Write a Review"}>
      <form onSubmit={handleSubmit} className={styles.form}>
        {error && <div className={styles.error}>{error}</div>}
        
        <div className={styles.ratingSection}>
          <label className={styles.label}>Your Rating <span className="text-danger">*</span></label>
          <div className={styles.stars}>
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                className={styles.starBtn}
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoveredRating(star)}
                onMouseLeave={() => setHoveredRating(0)}
              >
                <Star
                  size={32}
                  className={(hoveredRating || rating) >= star ? styles.starFilled : styles.starEmpty}
                  fill={(hoveredRating || rating) >= star ? 'currentColor' : 'none'}
                />
              </button>
            ))}
          </div>
        </div>

        <div className={styles.commentSection}>
          <Textarea
            label="Your Review (Optional)"
            placeholder="What did you like or dislike? What should other shoppers know before buying?"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={5}
            maxLength={2000}
          />
        </div>

        <div className={styles.actions}>
          <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={isLoading || rating === 0}>
            {isLoading ? 'Submitting...' : 'Submit Review'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default ReviewFormModal;
