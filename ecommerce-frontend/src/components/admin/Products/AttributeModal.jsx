import React, { useState } from 'react';

import { Modal } from '../../ui/Modal/index';
import { Button } from '../../ui/Button';
import { Input } from '../../ui/Input';
import { attributeService } from '../../../services/attributeService';
import { toast } from 'react-toastify';

export const AttributeModal = ({ isOpen, onClose, onSuccess }) => {
  const [name, setName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Attribute name is required');
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);
      const res = await attributeService.createAttribute({ name: name.trim() });
      toast.success('Attribute created successfully!');
      setName('');
      onSuccess(res.attribute);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create attribute');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setName('');
    setError(null);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Add New Attribute">
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {error && (
          <div style={{ padding: '0.75rem', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--color-danger)', borderRadius: 'var(--radius-md)', fontSize: '0.875rem' }}>
            {error}
          </div>
        )}
        <Input
          label="Attribute Name"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (error) setError(null);
          }}
          placeholder="e.g. Memory, Camera, Material"
          autoFocus
        />

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
          <Button type="button" variant="outline" onClick={handleClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : 'Save'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
