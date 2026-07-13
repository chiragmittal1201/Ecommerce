import React, { useState, useEffect } from 'react';
import { 
  IndianRupee, 
  ShoppingCart, 
  Users, 
  Package, 
  Layers,
  Mail
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { adminService } from '../../../services/adminService';
import { formatCurrency } from '../../../utils/currency';
import { 
  AdminPage, 
  PageHeader, 
  AdminCard, 
  StatCard, 
  DataTable, 
  StatusBadge,
  DashboardSkeleton
} from '../../../components/admin/ui';
import { Button, EmptyState } from '../../../components/ui';
import styles from './Dashboard.module.scss';

export const Dashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      // Use Promise.allSettled for extensibility as requested
      const results = await Promise.allSettled([
        adminService.getDashboardMetrics()
      ]);

      const dashboardResult = results[0];

      if (dashboardResult.status === 'fulfilled' && dashboardResult.value.success) {
        setData(dashboardResult.value.dashboard);
      } else {
        throw new Error('Failed to load dashboard data');
      }
    } catch (err) {
      console.error(err);
      setError('An error occurred while fetching dashboard metrics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <AdminPage>
        <PageHeader title="Dashboard" subtitle="Overview of your store's performance." />
        <DashboardSkeleton />
      </AdminPage>
    );
  }

  if (error) {
    return (
      <AdminPage>
        <PageHeader title="Dashboard" subtitle="Overview of your store's performance." />
        <EmptyState 
          title="Failed to Load" 
          description={error}
          action={<Button onClick={fetchDashboardData}>Retry</Button>}
        />
      </AdminPage>
    );
  }

  if (!data) return null;

  // StatCards Configuration
  const metrics = [
    { title: "Total Revenue", value: formatCurrency(data.totalRevenue), icon: IndianRupee },
    { title: "Total Orders", value: data.totalOrders, icon: ShoppingCart },
    { title: "Customers", value: data.totalCustomers, icon: Users },
    { title: "Products", value: data.totalProducts, icon: Package },
    { title: "Categories", value: data.totalCategories, icon: Layers },
    { title: "Unread Messages", value: data.unreadContactMessages || 0, icon: Mail }
  ];

  // DataTable Columns Configurations
  const recentOrderColumns = [
    { header: "Order ID", accessor: "id", cell: (row) => <span className={styles.monoId}>{row.id.substring(row.id.length - 8).toUpperCase()}</span> },
    { header: "Customer", accessor: "customerName" },
    { header: "Date", accessor: "createdAt", cell: (row) => new Date(row.createdAt).toLocaleDateString() },
    { header: "Status", accessor: "status", cell: (row) => <StatusBadge status={row.status} /> },
    { header: "Total", accessor: "total", cell: (row) => formatCurrency(row.total), align: 'right' }
  ];

  const lowStockColumns = [
    { header: "Product", accessor: "name", cell: (row) => (
      <div className={styles.productCell}>
        {row.image && <img src={row.image} alt={row.name} className={styles.productImg} />}
        <span>{row.name}</span>
      </div>
    )},
    { header: "Stock", accessor: "stock", cell: (row) => (
      <span className={styles.stockWarning}>{row.stock} left</span>
    ), align: 'right' }
  ];

  const monthlyRevenueColumns = [
    { header: "Month", accessor: "month", cell: row => `${row.month} ${row.year}` },
    { header: "Orders", accessor: "orders", align: 'right' },
    { header: "Revenue", accessor: "revenue", cell: (row) => formatCurrency(row.revenue), align: 'right' }
  ];

  return (
    <AdminPage>
      <PageHeader 
        title="Dashboard" 
        subtitle="Overview of your store's performance." 
      />

      {/* Top Metrics Grid */}
      <div className={styles.metricsGrid}>
        {metrics.map((metric, index) => (
          <div 
            key={index} 
            onClick={() => metric.title === 'Unread Messages' ? navigate('/admin/contact-messages?status=Unread') : undefined}
            style={{ cursor: metric.title === 'Unread Messages' ? 'pointer' : 'default' }}
          >
            <StatCard 
              title={metric.title}
              value={metric.value}
              icon={metric.icon}
            />
          </div>
        ))}
      </div>

      <div className={styles.mainGrid}>
        {/* Left Column */}
        <div className={styles.columnLeft}>
          <AdminCard title="Recent Orders">
            <DataTable 
              columns={recentOrderColumns} 
              data={data.recentOrders} 
              keyExtractor={(row) => row.id}
              emptyMessage="No recent orders."
            />
          </AdminCard>

          <AdminCard title="Monthly Revenue (Trailing 12 Months)">
             <DataTable 
              columns={monthlyRevenueColumns} 
              data={data.monthlyRevenue} 
              keyExtractor={(row) => `${row.year}-${row.month}`}
            />
          </AdminCard>
        </div>

        {/* Right Column */}
        <div className={styles.columnRight}>
          <AdminCard title="Order Status Overview">
            <div className={styles.statusGrid}>
              {Object.entries(data.orderStatus).map(([status, count]) => (
                <div key={status} className={styles.statusItem}>
                  <div className={styles.statusLabel}>
                    <StatusBadge status={status} />
                  </div>
                  <div className={styles.statusCount}>{count}</div>
                </div>
              ))}
            </div>
          </AdminCard>

          <AdminCard title="Low Stock Alerts">
            <DataTable 
              columns={lowStockColumns} 
              data={data.lowStockProducts} 
              keyExtractor={(row) => row.id}
              emptyMessage="All products are well stocked."
            />
          </AdminCard>
        </div>
      </div>
    </AdminPage>
  );
};

export default Dashboard;
