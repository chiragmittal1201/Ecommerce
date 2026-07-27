import React from 'react';
import { Star } from 'lucide-react';
import styles from './ReviewCard.module.scss';

export const ReviewCard = ({ review, currentUserId, onEdit, onDelete }) => {
  const isOwner = currentUserId && review.user && (review.user._id === currentUserId || review.user === currentUserId);
  const authorName = review.user?.name || review.user?.firstName || 'Anonymous';
  const dateStr = new Date(review.createdAt || Date.now()).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <div className={styles.authorInfo}>
          <div className={styles.avatar}>
            {authorName.charAt(0).toUpperCase()}
          </div>
          <div>
            <span className={styles.name}>{authorName}</span>
            <span className={styles.date}>{dateStr}</span>
          </div>
        </div>
        {isOwner && (
          <div className={styles.actions}>
            {onEdit && <button onClick={() => onEdit(review)} className={styles.actionBtn}>Edit</button>}
            {onDelete && <button onClick={() => onDelete(review._id)} className={styles.actionBtn + ' ' + styles.dangerBtn}>Delete</button>}
          </div>
        )}
      </div>

      <div className={styles.rating}>
        {[1, 2, 3, 4, 5].map(star => (
          <Star 
            key={star} 
            size={16} 
            className={star <= review.rating ? styles.starFilled : styles.starEmpty} 
            fill={star <= review.rating ? 'currentColor' : 'none'}
          />
        ))}
      </div>

      {review.comment && (
        <p className={styles.comment}>{review.comment}</p>
      )}
    </div>
  );
};

export default ReviewCard;
