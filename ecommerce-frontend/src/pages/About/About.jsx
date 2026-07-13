import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Container, Button, Card } from '../../components/ui';
import { ShieldCheck, HeartHandshake, Lock, Truck, Award, Star, RefreshCcw, Headphones } from 'lucide-react';
import { ROUTES } from '../../constants/routes';
import styles from './About.module.scss';

export const About = () => {
  const navigate = useNavigate();

  const coreValues = [
    {
      icon: <Award size={32} />,
      title: 'Quality Products',
      description: 'We source only the highest quality items, ensuring excellence in every purchase you make.'
    },
    {
      icon: <HeartHandshake size={32} />,
      title: 'Customer First',
      description: 'Our customers are at the center of everything we do. We strive to exceed expectations.'
    },
    {
      icon: <Lock size={32} />,
      title: 'Secure Shopping',
      description: 'Your data and transactions are protected by industry-leading security standards.'
    },
    {
      icon: <Truck size={32} />,
      title: 'Fast Delivery',
      description: 'We partner with reliable carriers to get your orders to you as quickly as possible.'
    }
  ];

  const features = [
    {
      icon: <Star size={24} />,
      title: 'Trusted Products',
      description: 'Curated selection from reliable brands.'
    },
    {
      icon: <ShieldCheck size={24} />,
      title: 'Secure Payments',
      description: '100% secure payment processing.'
    },
    {
      icon: <RefreshCcw size={24} />,
      title: 'Easy Returns',
      description: 'Hassle-free return policy.'
    },
    {
      icon: <Headphones size={24} />,
      title: 'Customer Support',
      description: 'Dedicated support team ready to help.'
    }
  ];

  return (
    <motion.main
      className={styles.aboutPage}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Hero Section */}
      <section className={styles.hero}>
        <Container>
          <h1 className={styles.title}>Elevating Your Shopping Experience</h1>
          <p className={styles.description}>
            Discover a platform designed to connect you with the products you love, 
            backed by a commitment to quality and service.
          </p>
          <Button variant="primary" size="lg" onClick={() => navigate(ROUTES.SHOP)}>
            Shop Now
          </Button>
        </Container>
      </section>

      {/* Our Story Section */}
      <section className={styles.section}>
        <Container>
          <h2 className={styles.sectionTitle}>Our Story</h2>
          <div className={styles.storyContent}>
            <p>
              Founded with the vision of creating a seamless and enjoyable shopping journey, 
              our platform was built to bridge the gap between quality products and conscious consumers.
              We recognized the need for a reliable, modern ecommerce destination that prioritizes 
              user experience without compromising on variety or value.
            </p>
            <p>
              Today, we serve as a trusted hub for discovering exceptional items across diverse categories. 
              Our continuous growth is fueled by our dedication to adapting to our customers' needs 
              and embracing the latest innovations in online retail.
            </p>
          </div>
        </Container>
      </section>

      {/* Mission & Vision */}
      <section className={`${styles.section} ${styles.altBackground}`}>
        <Container>
          <div className={styles.missionVisionGrid}>
            <Card className={styles.missionCard} variant="elevated">
              <h3>Our Mission</h3>
              <p>
                To provide an unparalleled online shopping experience by offering a carefully 
                curated selection of products, ensuring exceptional customer service, and 
                maintaining the highest standards of integrity and security.
              </p>
            </Card>
            <Card className={styles.missionCard} variant="elevated">
              <h3>Our Vision</h3>
              <p>
                To be the most trusted and innovative ecommerce destination, empowering 
                customers with choices that enhance their lives while fostering a community 
                built on reliability and shared value.
              </p>
            </Card>
          </div>
        </Container>
      </section>

      {/* Core Values */}
      <section className={styles.section}>
        <Container>
          <h2 className={styles.sectionTitle}>Core Values</h2>
          <div className={styles.valuesGrid}>
            {coreValues.map((value, index) => (
              <Card key={index} className={styles.valueCard} variant="outlined">
                <div className={styles.iconWrapper}>
                  {value.icon}
                </div>
                <h3>{value.title}</h3>
                <p>{value.description}</p>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      {/* Why Choose Us */}
      <section className={`${styles.section} ${styles.altBackground}`}>
        <Container>
          <h2 className={styles.sectionTitle}>Why Choose Us</h2>
          <div className={styles.featuresGrid}>
            {features.map((feature, index) => (
              <div key={index} className={styles.featureCard}>
                <div className={styles.featureIcon}>
                  {feature.icon}
                </div>
                <h4>{feature.title}</h4>
                <p>{feature.description}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Customer Promise */}
      <section className={styles.section}>
        <Container>
          <div className={styles.promiseContent}>
            <h3>Our Promise to You</h3>
            <p>
              We stand behind every product we offer and every transaction we process. 
              Your satisfaction is our primary goal, and we are committed to continually 
              improving our platform to serve you better. Shop with confidence, knowing 
              we are here for you every step of the way.
            </p>
          </div>
        </Container>
      </section>

      {/* CTA Section */}
      <section className={styles.ctaSection}>
        <Container>
          <h2>Ready to discover more?</h2>
          <p>Browse our extensive collection of products and find exactly what you need.</p>
          <Button 
            variant="outline" 
            size="lg" 
            onClick={() => navigate(ROUTES.SHOP)}
            style={{ borderColor: 'white', color: 'white', hoverBackgroundColor: 'rgba(255,255,255,0.1)' }}
          >
            Explore Products
          </Button>
        </Container>
      </section>
    </motion.main>
  );
};

export default About;
