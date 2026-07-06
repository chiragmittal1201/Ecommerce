import React from 'react';
import { Container, Breadcrumb } from '../../ui';
import styles from './ShopBanner.module.scss';

export const ShopBanner = ({ 
  title, 
  subtitle, 
  image, 
  breadcrumbs,
  textTheme = 'light',
  overlayOpacity = 'medium',
  objectPosition = 'center',
  contentAlignment = 'center'
}) => {
  return (
    <section className={`${styles.banner} ${styles[`theme-${textTheme}`]} ${styles[`align-${contentAlignment}`]}`}>
      <div 
        className={styles.background} 
        style={{ 
          backgroundImage: `url(${image})`,
          backgroundPosition: objectPosition
        }} 
      />
      <div className={`${styles.overlay} ${styles[`overlay-${overlayOpacity}`]}`} />
      
      <Container className={styles.content}>
        <div className={styles.breadcrumbWrapper}>
          <Breadcrumb items={breadcrumbs} className={styles.breadcrumb} />
        </div>
        <h1 className={styles.title}>{title}</h1>
        {subtitle && <p className={styles.description}>{subtitle}</p>}
      </Container>
    </section>
  );
};
