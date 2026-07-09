import React, { useState, useEffect } from 'react';
import { Eye, Mail, Phone } from 'lucide-react';
import { toast } from 'react-toastify';
import { 
  AdminPage, 
  PageHeader, 
  AdminCard, 
  DataTable, 
  StatusBadge, 
  TableSkeleton
} from '../../../components/admin/ui';
import { 
  Button, 
  Modal, 
  Input, 
  Select
} from '../../../components/ui';
import { adminService } from '../../../services/adminService';
import { formatCurrency } from '../../../utils/currency';

// Privacy masking utilities
const maskEmail = (email) => {
  if (!email) return 'N/A';
  const [local, domain] = email.split('@');
  if (!domain) return '****';
  const maskedLocal = local.length <= 2 
    ? local[0] + '****' 
    : local.substring(0, 2) + '****';
  return `${maskedLocal}@${domain}`;
};

const maskPhone = (phone) => {
  if (!phone) return 'N/A';
  const cleaned = phone.replace(/\s/g, '');
  if (cleaned.length <= 4) return '****';
  return cleaned.substring(0, 2) + '******' + cleaned.substring(cleaned.length - 2);
};

export const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  // Customer Details Modal
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedCustomerDetails, setSelectedCustomerDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const params = {};
      if (searchTerm) params.search = searchTerm;
      if (roleFilter) params.role = roleFilter;

      const response = await adminService.getCustomers(params);
      setCustomers(response.users || []);
    } catch (error) {
      toast.error('Failed to load customers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [roleFilter]);

  // Debounced search
  useEffect(() => {
    const handler = setTimeout(() => {
      fetchCustomers();
    }, 500);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  const handleViewDetails = async (id) => {
    setIsDetailsModalOpen(true);
    setDetailsLoading(true);
    setSelectedCustomerDetails(null);
    try {
      const response = await adminService.getCustomerDetails(id);
      setSelectedCustomerDetails(response.customer);
    } catch (error) {
      toast.error('Failed to load customer details');
      setIsDetailsModalOpen(false);
    } finally {
      setDetailsLoading(false);
    }
  };

  const columns = [
    { 
      header: "Name", 
      accessor: "name",
      cell: (row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ 
            width: '32px', height: '32px', borderRadius: '50%', 
            backgroundColor: '#f3f4f6', display: 'flex', 
            alignItems: 'center', justifyContent: 'center',
            fontWeight: 'bold', color: '#4b5563'
          }}>
            {row.name.charAt(0).toUpperCase()}
          </div>
          <span style={{ fontWeight: '500' }}>{row.name}</span>
        </div>
      )
    },
    { 
      header: "Role", 
      accessor: "role", 
      cell: (row) => (
        <span style={{ 
          padding: '0.25rem 0.5rem', 
          borderRadius: '9999px', 
          fontSize: '0.75rem', 
          fontWeight: '500',
          backgroundColor: row.role === 'admin' ? '#fee2e2' : '#e0e7ff',
          color: row.role === 'admin' ? '#991b1b' : '#3730a3'
        }}>
          {row.role.toUpperCase()}
        </span>
      )
    },
    { 
      header: "Joined", 
      accessor: "createdAt", 
      cell: (row) => new Date(row.createdAt).toLocaleDateString() 
    },
    {
      header: "Actions",
      accessor: "actions",
      align: 'right',
      cell: (row) => (
        <Button variant="ghost" size="sm" onClick={() => handleViewDetails(row._id)}>
          <Eye size={16} style={{ marginRight: '0.25rem' }} /> View
        </Button>
      )
    }
  ];

  return (
    <AdminPage>
      <PageHeader 
        title="Customers" 
        subtitle="Manage customer accounts and view their activity."
      />

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
        <div style={{ flex: 1 }}>
          <Input 
            placeholder="Search by Name..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div style={{ width: '200px' }}>
          <Select 
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="">All Roles</option>
            <option value="customer">Customer</option>
            <option value="admin">Admin</option>
          </Select>
        </div>
      </div>

      <AdminCard>
        {loading && customers.length === 0 ? (
          <TableSkeleton />
        ) : (
          <DataTable 
            columns={columns} 
            data={customers} 
            keyExtractor={(row) => row._id}
            emptyMessage="No customers found."
          />
        )}
      </AdminCard>

      <Modal
        isOpen={isDetailsModalOpen}
        onClose={() => setIsDetailsModalOpen(false)}
        title="Customer Details"
      >
        {detailsLoading || !selectedCustomerDetails ? (
          <div style={{ padding: '2rem', textAlign: 'center' }}>Loading details...</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginTop: '1rem' }}>
            
            {/* Header Info */}
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', paddingBottom: '1rem', borderBottom: '1px solid #e5e7eb' }}>
               <div style={{ 
                  width: '64px', height: '64px', borderRadius: '50%', 
                  backgroundColor: '#f3f4f6', display: 'flex', 
                  alignItems: 'center', justifyContent: 'center',
                  fontSize: '1.5rem', fontWeight: 'bold', color: '#4b5563'
                }}>
                  {selectedCustomerDetails.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '600' }}>{selectedCustomerDetails.name}</h3>
                  <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem', color: '#6b7280', fontSize: '0.875rem' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Mail size={14} /> {maskEmail(selectedCustomerDetails.email)}</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Phone size={14} /> {maskPhone(selectedCustomerDetails.phone)}</span>
                  </div>
                </div>
            </div>

            {/* Statistics */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
              <div style={{ backgroundColor: '#f9fafb', padding: '1rem', borderRadius: '0.5rem' }}>
                <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Total Spent</div>
                <div style={{ fontSize: '1.25rem', fontWeight: '600', marginTop: '0.25rem' }}>
                  {formatCurrency(selectedCustomerDetails.statistics?.totalSpent ?? 0)}
                </div>
              </div>
              <div style={{ backgroundColor: '#f9fafb', padding: '1rem', borderRadius: '0.5rem' }}>
                <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Total Orders</div>
                <div style={{ fontSize: '1.25rem', fontWeight: '600', marginTop: '0.25rem' }}>
                  {selectedCustomerDetails.statistics?.totalOrders ?? 0}
                </div>
              </div>
              <div style={{ backgroundColor: '#f9fafb', padding: '1rem', borderRadius: '0.5rem' }}>
                <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Avg. Order Value</div>
                <div style={{ fontSize: '1.25rem', fontWeight: '600', marginTop: '0.25rem' }}>
                  {formatCurrency(selectedCustomerDetails.statistics?.averageOrderValue ?? 0)}
                </div>
              </div>
              <div style={{ backgroundColor: '#f9fafb', padding: '1rem', borderRadius: '0.5rem' }}>
                <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Wishlist / Cart</div>
                <div style={{ fontSize: '1.25rem', fontWeight: '600', marginTop: '0.25rem' }}>
                  {selectedCustomerDetails.wishlistCount ?? 0} / {selectedCustomerDetails.cartItems ?? 0}
                </div>
              </div>
            </div>

            {/* Recent Orders */}
            <div>
              <h4 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '0.5rem' }}>Recent Orders</h4>
              {selectedCustomerDetails.recentOrders && selectedCustomerDetails.recentOrders.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {selectedCustomerDetails.recentOrders.map(order => {
                    const orderId = String(order.id || order._id || '');
                    return (
                      <div key={orderId} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem', border: '1px solid #e5e7eb', borderRadius: '0.5rem' }}>
                        <div>
                          <div style={{ fontWeight: '500', fontSize: '0.875rem' }}>Order #{orderId.substring(orderId.length - 8).toUpperCase()}</div>
                          <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>{new Date(order.createdAt).toLocaleDateString()}</div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontWeight: '500', fontSize: '0.875rem' }}>{formatCurrency(order.total)}</div>
                          <StatusBadge status={order.status} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div style={{ color: '#6b7280', fontSize: '0.875rem' }}>No recent orders.</div>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
              <Button onClick={() => setIsDetailsModalOpen(false)}>Close</Button>
            </div>
          </div>
        )}
      </Modal>
    </AdminPage>
  );
};

export default Customers;
