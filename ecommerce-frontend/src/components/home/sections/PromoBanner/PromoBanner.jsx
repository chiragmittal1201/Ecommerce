import React from 'react';
import { Container } from '../../../ui';
import { PromoBannerCard } from '../../components';
import { motion } from 'framer-motion';
import { fadeUpItem } from '../../../../utils/motion';
import styles from './PromoBanner.module.scss';

export const PromoBanner = ({ banner }) => {
  return (
    <section className={styles.section}>
      <Container>
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-100px" }}
          variants={fadeUpItem}
        >
          <PromoBannerCard banner={banner} />
        </motion.div>
      </Container>
    </section>
  );
};
