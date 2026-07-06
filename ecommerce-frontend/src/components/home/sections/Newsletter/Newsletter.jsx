import React, { useState } from 'react';
import { Container, Input, Button } from '../../../ui';
import { motion } from 'framer-motion';
import { fadeUpItem } from '../../../../utils/motion';
import styles from './Newsletter.module.scss';

export const Newsletter = () => {
  const [email, setEmail] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    // In presentation layer, we just prevent default.
    console.log('Subscribed with:', email);
    setEmail('');
  };

  return (
    <section className={styles.section}>
      <Container>
        <motion.div 
          className={styles.wrapper}
          variants={fadeUpItem}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
        >
          <div className={styles.content}>
            <h2 className="heading-2">Join Our Newsletter</h2>
            <p className="body-lg">
              Subscribe to get special offers, free giveaways, and once-in-a-lifetime deals.
            </p>
          </div>
          
          <form className={styles.form} onSubmit={handleSubmit}>
            <div className={styles.inputGroup}>
              <Input 
                type="email" 
                placeholder="Enter your email address" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-label="Email address"
                required
                fullWidth
              />
              <Button type="submit" variant="primary" size="lg">
                Subscribe
              </Button>
            </div>
          </form>
        </motion.div>
      </Container>
    </section>
  );
};
