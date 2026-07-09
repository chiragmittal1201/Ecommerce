import React, { useState, useEffect } from 'react';
import { Eye, Edit2 } from 'lucide-react';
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
  Select, 
  Input,
  Pagination 
} from '../../../components/ui';
import { orderService } from '../../../services/orderService';
import { formatCurrency } from '../../../utils/currency';

export const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, totalPages: 1 });
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  
  // Status Update Modal
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState(null);
  const [newStatus, setNewStatus] = useState('');

  const STATUS_OPTIONS = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled', 'Returned'];

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params = {
        page: pagination.page,
        limit: pagination.limit
      };
      if (searchTerm) params.search = searchTerm;
      if (statusFilter) params.status = statusFilter;

      const response = await orderService.getOrders(params);
      setOrders(response.orders || []);
      if (response.pagination) {
        setPagination(prev => ({ ...prev, ...response.pagination }));
      }
    } catch (error) {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [pagination.page, pagination.limit, statusFilter]);

  // Debounced search
  useEffect(() => {
    const handler = setTimeout(() => {
      if (pagination.page !== 1) {
        setPagination(prev => ({ ...prev, page: 1 }));
      } else {
        fetchOrders();
      }
    }, 500);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  const handleOpenStatusModal = (order) => {
    setEditingOrder(order);
    setNewStatus(order.status);
    setIsStatusModalOpen(true);
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    if (!editingOrder) return;
    
    // Explicitly validate status
    if (!newStatus) {
      toast.error('Please select a status');
      return;
    }
    
    try {
      // Validate order ID
      const orderId = editingOrder.id || editingOrder._id;
      if (!orderId) {
         toast.error('Invalid order ID reference');
         return;
      }
      
      const prevStatus = editingOrder.status;
      if (prevStatus === newStatus) {
         toast.error(`Order is already marked as ${newStatus}`);
         return;
      }

      await orderService.updateOrderStatus(orderId, newStatus);
      toast.success('Order status updated');
      setIsStatusModalOpen(false);
      fetchOrders();
    } catch (error) {
      console.error('Update Status Error:', error);
      toast.error(error.message || 'Failed to update order status');
    }
  };

  const handlePageChange = (newPage) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  const columns = [
    { 
      header: "Order ID", 
      accessor: "id", 
      cell: (row) => {
        const id = row.id || row._id || '';
        return <span style={{ fontFamily: 'monospace' }}>{id.substring(id.length - 8).toUpperCase()}</span>;
      }
    },
    { 
      header: "Customer", 
      accessor: "customer",
      cell: (row) => (
        <div>
          <div style={{ fontWeight: '500' }}>{row.customer?.name || 'N/A'}</div>
          {row.customer?.email && (
            <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>{row.customer.email}</div>
          )}
        </div>
      )
    },
    { 
      header: "Date", 
      accessor: "createdAt", 
      cell: (row) => new Date(row.createdAt).toLocaleDateString() 
    },
    { 
      header: "Total", 
      accessor: "total", 
      cell: (row) => formatCurrency(row.pricing?.total ?? row.subtotal ?? 0),
      align: 'right'
    },
    { 
      header: "Status", 
      accessor: "status", 
      cell: (row) => <StatusBadge status={row.status} /> 
    },
    {
      header: "Actions",
      accessor: "actions",
      align: 'right',
      cell: (row) => (
        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
          <Button variant="ghost" size="sm" icon={Edit2} onClick={() => handleOpenStatusModal(row)}>
            Update Status
          </Button>
        </div>
      )
    }
  ];

  return (
    <AdminPage>
      <PageHeader 
        title="Orders" 
        subtitle="Manage and track customer orders."
      />

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
        <div style={{ flex: 1 }}>
          <Input 
            placeholder="Search by ID, Name or Email..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div style={{ width: '200px' }}>
          <Select 
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPagination(prev => ({ ...prev, page: 1 }));
            }}
          >
            <option value="">All Statuses</option>
            {STATUS_OPTIONS.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </Select>
        </div>
      </div>

      <AdminCard>
        {loading && orders.length === 0 ? (
          <TableSkeleton />
        ) : (
          <>
            <DataTable 
              columns={columns} 
              data={orders} 
              keyExtractor={(row) => row.id || row._id}
              emptyMessage="No orders found."
            />
            {pagination.totalPages > 1 && (
              <div style={{ marginTop: '1rem' }}>
                <Pagination 
                  currentPage={pagination.page}
                  totalPages={pagination.totalPages}
                  onPageChange={handlePageChange}
                />
              </div>
            )}
          </>
        )}
      </AdminCard>

      <Modal
        isOpen={isStatusModalOpen}
        onClose={() => setIsStatusModalOpen(false)}
        title="Update Order Status"
      >
        <form onSubmit={handleUpdateStatus} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
          <Select 
            label="New Status" 
            value={newStatus}
            onChange={(e) => setNewStatus(e.target.value)}
            required
          >
            <option value="">Select Status</option>
            {STATUS_OPTIONS.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </Select>
          <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
            Note: Status transitions are restricted by the backend. Moving backwards (e.g. Delivered to Processing) will be rejected.
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
            <Button type="button" variant="outline" onClick={() => setIsStatusModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Confirm</Button>
          </div>
        </form>
      </Modal>
    </AdminPage>
  );
};

export default Orders;
