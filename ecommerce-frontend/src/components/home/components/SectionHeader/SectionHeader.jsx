import React from 'react';
import { motion } from 'framer-motion';
import { fadeUpItem } from '../../../../utils/motion';
import styles from './SectionHeader.module.scss';

export const SectionHeader = ({ title, description, action }) => {
  return (
    <motion.div 
      className={styles.header}
      variants={fadeUpItem}
    >
      <div className={styles.content}>
        <h2 className="heading-2">{title}</h2>
        {description && <p className="body-md color-text-secondary">{description}</p>}
      </div>
      {action && <div className={styles.action}>{action}</div>}
    </motion.div>
  );
};
