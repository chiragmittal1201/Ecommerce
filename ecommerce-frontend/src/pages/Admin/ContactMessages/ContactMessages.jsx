import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminContactService } from '../../../services/adminContactService';
import { 
  AdminPage, 
  PageHeader, 
  AdminCard, 
  DataTable, 
  StatusBadge 
} from '../../../components/admin/ui';
import { Input, Select, Button, Toast } from '../../../components/ui';
import { Search, Mail, MailOpen, Reply, Archive, Trash2 } from 'lucide-react';
import styles from './ContactMessages.module.scss';

export const ContactMessages = () => {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);

  // Pagination & Filtering
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const fetchMessages = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await adminContactService.getMessages({
        page,
        limit: 10,
        search,
        status: statusFilter
      });
      if (response.success) {
        setMessages(response.data);
        setTotalPages(response.pagination.pages);
      }
    } catch (err) {
      setError('Failed to fetch contact messages');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchMessages();
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [page, search, statusFilter]);

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const handleStatusChange = (e) => {
    setStatusFilter(e.target.value);
    setPage(1);
  };

  const handleRowClick = (row) => {
    navigate(`/admin/contact-messages/${row._id}`);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Unread': return 'warning'; // Orange usually
      case 'Read': return 'info'; // Blue usually
      case 'Replied': return 'success'; // Green usually
      case 'Archived': return 'secondary'; // Gray
      default: return 'default';
    }
  };

  const columns = [
    { 
      header: "Status", 
      accessor: "status", 
      cell: (row) => <StatusBadge status={row.status} type={getStatusColor(row.status)} /> 
    },
    { header: "Name", accessor: "name" },
    { header: "Email", accessor: "email" },
    { header: "Subject", accessor: "subject" },
    { 
      header: "Received", 
      accessor: "createdAt", 
      cell: (row) => new Date(row.createdAt).toLocaleDateString() 
    },
    {
      header: "Actions",
      id: "actions",
      cell: (row) => (
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={(e) => {
            e.stopPropagation();
            handleRowClick(row);
          }}
        >
          View
        </Button>
      )
    }
  ];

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
      
      <PageHeader 
        title="Contact Messages" 
        subtitle="View and manage messages from the contact form." 
      />

      <AdminCard>
        <div className={styles.toolbar}>
          <div className={styles.searchBar}>
            <Search size={20} className={styles.searchIcon} />
            <Input 
              placeholder="Search by name, email, or subject..." 
              value={search}
              onChange={handleSearchChange}
              className={styles.searchInput}
            />
          </div>
          <div className={styles.filters}>
            <Select 
              value={statusFilter} 
              onChange={handleStatusChange}
              options={[
                { value: 'All', label: 'All Statuses' },
                { value: 'Unread', label: 'Unread' },
                { value: 'Read', label: 'Read' },
                { value: 'Replied', label: 'Replied' },
                { value: 'Archived', label: 'Archived' }
              ]}
            />
          </div>
        </div>

        {error ? (
          <div className={styles.errorState}>{error}</div>
        ) : (
          <DataTable 
            columns={columns} 
            data={messages} 
            loading={loading}
            keyExtractor={(row) => row._id}
            onRowClick={handleRowClick}
            emptyMessage="No contact messages found."
            pagination={{
              page,
              totalPages,
              onPageChange: setPage
            }}
          />
        )}
      </AdminCard>
    </AdminPage>
  );
};

export default ContactMessages;
