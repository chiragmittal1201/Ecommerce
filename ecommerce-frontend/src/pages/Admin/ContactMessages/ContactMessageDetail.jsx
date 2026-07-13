import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { adminContactService } from '../../../services/adminContactService';
import { 
  AdminPage, 
  PageHeader, 
  AdminCard
} from '../../../components/admin/ui';
import { Button, Toast, Select, Textarea } from '../../../components/ui';
import { ArrowLeft, Trash2, Save, User, MapPin, Monitor, Clock, Mail, Phone } from 'lucide-react';
import styles from './ContactMessageDetail.module.scss';

export const ContactMessageDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);
  
  const [status, setStatus] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    const fetchMessage = async () => {
      try {
        const response = await adminContactService.getMessageById(id);
        if (response.success) {
          setMessage(response.data);
          setStatus(response.data.status);
          setNotes(response.data.notes || '');
        }
      } catch (err) {
        setError('Failed to load message details.');
      } finally {
        setLoading(false);
      }
    };
    fetchMessage();
  }, [id]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await adminContactService.updateMessage(id, { status, notes });
      if (response.success) {
        setToast({ type: 'success', title: 'Saved', message: 'Message updated successfully.' });
        setMessage(response.data);
      }
    } catch (err) {
      setToast({ type: 'error', title: 'Error', message: 'Failed to update message.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this message?')) {
      try {
        const response = await adminContactService.deleteMessage(id);
        if (response.success) {
          setToast({ type: 'success', title: 'Deleted', message: 'Message deleted successfully.' });
          setTimeout(() => navigate('/admin/contact-messages'), 1500);
        }
      } catch (err) {
        setToast({ type: 'error', title: 'Error', message: 'Failed to delete message.' });
      }
    }
  };

  if (loading) return <AdminPage><p>Loading...</p></AdminPage>;
  if (error) return <AdminPage><p className={styles.error}>{error}</p></AdminPage>;
  if (!message) return <AdminPage><p>Message not found.</p></AdminPage>;

  return (
    <AdminPage>
      {toast && (
        <Toast
          type={toast.type}
          title={toast.title}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}

      <div className={styles.headerActions}>
        <Button variant="ghost" onClick={() => navigate('/admin/contact-messages')} className={styles.backBtn}>
          <ArrowLeft size={16} /> Back to Messages
        </Button>
      </div>

      <PageHeader 
        title={`Message from ${message.name}`} 
        subtitle={`Subject: ${message.subject}`}
        action={
          <div className={styles.actionButtons}>
            <Button variant="outline" onClick={handleDelete} className={styles.deleteBtn}>
              <Trash2 size={16} /> Delete
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              <Save size={16} /> {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        }
      />

      <div className={styles.grid}>
        <div className={styles.mainColumn}>
          <AdminCard title="Message Content">
            <div className={styles.messageContent}>
              <p>{message.message}</p>
            </div>
          </AdminCard>

          <AdminCard title="Admin Notes">
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add internal notes about this message..."
              rows={4}
            />
          </AdminCard>
        </div>

        <div className={styles.sideColumn}>
          <AdminCard title="Sender Information">
            <div className={styles.infoList}>
              <div className={styles.infoItem}>
                <User size={16} className={styles.infoIcon} />
                <div>
                  <span className={styles.infoLabel}>Name</span>
                  <span className={styles.infoValue}>{message.name}</span>
                </div>
              </div>
              <div className={styles.infoItem}>
                <Mail size={16} className={styles.infoIcon} />
                <div>
                  <span className={styles.infoLabel}>Email</span>
                  <span className={styles.infoValue}>
                    <a href={`mailto:${message.email}`}>{message.email}</a>
                  </span>
                </div>
              </div>
              {message.phone && (
                <div className={styles.infoItem}>
                  <Phone size={16} className={styles.infoIcon} />
                  <div>
                    <span className={styles.infoLabel}>Phone</span>
                    <span className={styles.infoValue}>{message.phone}</span>
                  </div>
                </div>
              )}
            </div>
          </AdminCard>

          <AdminCard title="Message Details">
            <div className={styles.infoList}>
              <div className={styles.infoItem}>
                <Clock size={16} className={styles.infoIcon} />
                <div>
                  <span className={styles.infoLabel}>Received On</span>
                  <span className={styles.infoValue}>{new Date(message.createdAt).toLocaleString()}</span>
                </div>
              </div>
              <div className={styles.infoItem}>
                <MapPin size={16} className={styles.infoIcon} />
                <div>
                  <span className={styles.infoLabel}>IP Address</span>
                  <span className={styles.infoValue}>{message.ipAddress || 'Unknown'}</span>
                </div>
              </div>
              <div className={styles.infoItem}>
                <Monitor size={16} className={styles.infoIcon} />
                <div>
                  <span className={styles.infoLabel}>User Agent</span>
                  <span className={styles.infoValue}>{message.userAgent || 'Unknown'}</span>
                </div>
              </div>
              
              <div className={styles.statusSection}>
                <label className={styles.infoLabel}>Status</label>
                <Select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="Unread">Unread</option>
                  <option value="Read">Read</option>
                  {message.status === 'Replied' && <option value="Replied">Replied</option>}
                  <option value="Archived">Archived</option>
                </Select>
              </div>
            </div>
          </AdminCard>
        </div>
      </div>
    </AdminPage>
  );
};

export default ContactMessageDetail;
