import React from 'react';
import { PageHeader } from './AdminPage';
import { AdminCard } from './AdminCard';

export const AdminPlaceholder = ({ title, description }) => {
  return (
    <>
      <PageHeader 
        title={title} 
        subtitle="This module will be implemented in the next phase." 
      />
      <AdminCard>
        <p style={{ color: 'var(--text-secondary)' }}>{description}</p>
      </AdminCard>
    </>
  );
};
