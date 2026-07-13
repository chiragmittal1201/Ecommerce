import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Container, Button, Input, Textarea, Toast } from '../../components/ui';
import { Mail, Phone, MapPin, Clock, ChevronDown, Globe, Share2, MessageCircle, Briefcase, Map as MapIcon } from 'lucide-react';
import { STORE_INFO } from '../../config/storeInfo';
import { contactService } from '../../services/contactService';
import styles from './Contact.module.scss';

export const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });
  
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    if (formData.name && formData.email && formData.message && formData.subject) {
      setLoading(true);
      try {
        const response = await contactService.submitMessage(formData);
        if (response.success) {
          setToast({
            type: 'success',
            title: 'Message Sent',
            message: 'Thank you for contacting us. We will get back to you shortly.'
          });
          setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
        }
      } catch (error) {
        setToast({
          type: 'error',
          title: 'Error',
          message: error.response?.data?.message || 'Failed to send message. Please try again later.'
        });
      } finally {
        setLoading(false);
      }
    } else {
      setToast({
        type: 'error',
        title: 'Validation Error',
        message: 'Please fill in all required fields.'
      });
    }
  };

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const faqs = [
    {
      question: 'What are your shipping options?',
      answer: 'We offer standard, expedited, and overnight shipping options. Shipping costs are calculated at checkout based on your location and the selected method.'
    },
    {
      question: 'What is your return policy?',
      answer: 'We accept returns within 30 days of purchase for a full refund or exchange. Items must be in their original condition and packaging. Please visit our Returns page for detailed instructions.'
    },
    {
      question: 'What payment methods do you accept?',
      answer: 'We accept all major credit cards (Visa, MasterCard, American Express, Discover), PayPal, and Apple Pay.'
    },
    {
      question: 'How can I track my order?',
      answer: 'Once your order ships, you will receive a confirmation email with a tracking number. You can use this number to track your package on our website or the carrier\'s site.'
    }
  ];

  return (
    <motion.main
      className={styles.contactPage}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      {toast && (
        <Toast
          type={toast.type}
          title={toast.title}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}

      {/* Hero Section */}
      <section className={styles.hero}>
        <Container>
          <h1 className={styles.title}>Contact Us</h1>
          <p className={styles.description}>
            Have a question or need assistance? Our team is here to help. 
            Reach out to us using any of the methods below.
          </p>
        </Container>
      </section>

      {/* Contact Grid Section */}
      <section className={styles.section}>
        <Container>
          <div className={styles.contactGrid}>
            
            {/* Info Column */}
            <div className={styles.infoColumn}>
              <div className={styles.infoCard}>
                <div className={styles.iconWrapper}>
                  <Mail size={24} />
                </div>
                <div className={styles.infoContent}>
                  <h3>Email</h3>
                  <p>{STORE_INFO.email || 'N/A'}</p>
                </div>
              </div>
              
              <div className={styles.infoCard}>
                <div className={styles.iconWrapper}>
                  <Phone size={24} />
                </div>
                <div className={styles.infoContent}>
                  <h3>Phone</h3>
                  <p>{STORE_INFO.phone || 'N/A'}</p>
                </div>
              </div>
              
              <div className={styles.infoCard}>
                <div className={styles.iconWrapper}>
                  <MapPin size={24} />
                </div>
                <div className={styles.infoContent}>
                  <h3>Address</h3>
                  <p>{STORE_INFO.address || 'N/A'}</p>
                </div>
              </div>
              
              <div className={styles.infoCard}>
                <div className={styles.iconWrapper}>
                  <Clock size={24} />
                </div>
                <div className={styles.infoContent}>
                  <h3>Working Hours</h3>
                  <p>{STORE_INFO.workingHours || 'N/A'}</p>
                </div>
              </div>
            </div>

            {/* Form Column */}
            <div className={styles.formColumn}>
              <h3>Send us a Message</h3>
              <form onSubmit={handleSubmit} className={styles.contactForm}>
                <div className={styles.formRow}>
                  <Input
                    name="name"
                    label="Full Name"
                    placeholder="John Doe"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                  <Input
                    name="email"
                    type="email"
                    label="Email Address"
                    placeholder="john@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>
                <Input
                  name="phone"
                  type="tel"
                  label="Phone Number (Optional)"
                  placeholder="+1 (555) 000-0000"
                  value={formData.phone}
                  onChange={handleChange}
                />
                <Input
                  name="subject"
                  label="Subject"
                  placeholder="How can we help?"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                />
                <Textarea
                  name="message"
                  label="Message"
                  placeholder="Your message here..."
                  rows={5}
                  value={formData.message}
                  onChange={handleChange}
                  required
                />
                <Button type="submit" variant="primary" className={styles.submitBtn} disabled={loading}>
                  {loading ? 'Sending...' : 'Send Message'}
                </Button>
              </form>
            </div>
            
          </div>
        </Container>
      </section>

      {/* Map Placeholder Section */}
      <section className={`${styles.section} ${styles.altBackground} ${styles.mapSection}`}>
        <Container>
          <h2 className={styles.sectionTitle}>Find Us</h2>
          <div className={styles.mapPlaceholder}>
            <MapIcon size={48} />
            <p>Interactive Map Integration Ready</p>
            <span style={{ fontSize: '0.875rem', marginTop: '8px' }}>Replace with Google Maps or Mapbox embed</span>
          </div>
        </Container>
      </section>

      {/* FAQ Section */}
      <section className={styles.section}>
        <Container>
          <h2 className={styles.sectionTitle}>Frequently Asked Questions</h2>
          <div className={styles.faqContainer}>
            {faqs.map((faq, index) => (
              <div key={index} className={styles.faqItem}>
                <button 
                  className={styles.faqHeader} 
                  onClick={() => toggleFaq(index)}
                  aria-expanded={openFaq === index}
                >
                  <span>{faq.question}</span>
                  <ChevronDown 
                    className={`${styles.icon} ${openFaq === index ? styles.open : ''}`} 
                    size={20} 
                  />
                </button>
                <AnimatePresence>
                  {openFaq === index && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className={styles.faqContent}
                    >
                      <p>{faq.answer}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Social Links */}
      <section className={`${styles.section} ${styles.altBackground} ${styles.socialSection}`}>
        <Container>
          <h2 className={styles.sectionTitle}>Connect With Us</h2>
          <div className={styles.socialLinks}>
            {STORE_INFO.social?.facebook && (
              <a href={STORE_INFO.social.facebook} target="_blank" rel="noopener noreferrer" className={styles.socialLink} aria-label="Facebook">
                <Globe size={24} />
              </a>
            )}
            {STORE_INFO.social?.instagram && (
              <a href={STORE_INFO.social.instagram} target="_blank" rel="noopener noreferrer" className={styles.socialLink} aria-label="Instagram">
                <Share2 size={24} />
              </a>
            )}
            {STORE_INFO.social?.twitter && (
              <a href={STORE_INFO.social.twitter} target="_blank" rel="noopener noreferrer" className={styles.socialLink} aria-label="Twitter">
                <MessageCircle size={24} />
              </a>
            )}
            {STORE_INFO.social?.linkedin && (
              <a href={STORE_INFO.social.linkedin} target="_blank" rel="noopener noreferrer" className={styles.socialLink} aria-label="LinkedIn">
                <Briefcase size={24} />
              </a>
            )}
          </div>
        </Container>
      </section>

    </motion.main>
  );
};

export default Contact;
