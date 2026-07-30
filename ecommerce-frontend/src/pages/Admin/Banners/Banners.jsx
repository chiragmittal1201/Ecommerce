import React, { useEffect, useState } from "react";
import { AdminPage, PageHeader } from "../../../components/admin/ui/AdminPage";
import { bannerService } from "../../../services/bannerService";
import { toast } from "react-toastify";
import { DataTable } from "../../../components/admin/ui/DataTable";
import { StatusBadge } from "../../../components/admin/ui/StatusBadge";
import { Button } from "../../../components/ui/Button";
import { Edit, Trash2, Plus } from "lucide-react";
import { getImageUrl } from "../../../utils/imageUtils";
import { ConfirmModal } from "../../../components/admin/ui/ConfirmModal";
import { useNavigate } from "react-router-dom";

export const Banners = () => {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bannerToDelete, setBannerToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const navigate = useNavigate();
  const fetchBanners = async () => {
    try {
      setLoading(true);

      const banners = await bannerService.getBanners();
setBanners(banners || []);
      toast.error("Failed to load banners");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
  fetchBanners();
}, []);

const confirmDelete = async () => {
  if (!bannerToDelete) return;

  try {
    setDeleteLoading(true);

    await bannerService.deleteBanner(bannerToDelete._id);

    toast.success("Banner deleted successfully");

    setBannerToDelete(null);

    fetchBanners();
  } catch (err) {
    toast.error("Failed to delete banner");
  } finally {
    setDeleteLoading(false);
  }
};

  const columns = [
  {
    header: "Image",
    accessor: "image",
    width: "90px",
    cell: (banner) => (
      <div
        style={{
          width: 80,
          height: 45,
          borderRadius: 6,
          overflow: "hidden",
          background: "#eee"
        }}
      >
        {banner.image && (
          <img
            src={getImageUrl(banner.image)}
            alt={banner.title}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover"
            }}
          />
        )}
      </div>
    )
  },
  {
    header: "Title",
    accessor: "title"
  },
  {
    header: "Status",
    accessor: "isActive",
    cell: (banner) => (
      <StatusBadge
        status={banner.isActive ? "Active" : "Inactive"}
        variant={banner.isActive ? "success" : "warning"}
      />
    )
  },
  {
    header: "Order",
    accessor: "sortOrder"
  },
  {
    header: "Actions",
    accessor: "actions",
    cell: (banner) => (
      <div style={{ display: "flex", gap: 8 }}>
       <Button
  variant="ghost"
  size="sm"
  onClick={() => navigate(`/admin/banners/${banner._id}/edit`)}
>
  <Edit size={16} />
</Button>
       <Button
  variant="ghost"
  size="sm"
  style={{ color: "var(--danger-main)" }}
  onClick={() => setBannerToDelete(banner)}
>
  <Trash2 size={16} />
</Button>
      </div>
    )
  }
];
const headerAction = (
  <Button
  icon={Plus}
  onClick={() => navigate("/admin/banners/new")}
>
  Add Banner
</Button>
);

  return (
  <AdminPage>

    <PageHeader
      title="Banner Settings"
      action={headerAction}
    />

    <DataTable
      columns={columns}
      data={banners}
      loading={loading}
      keyExtractor={(banner) => banner._id}
      emptyMessage="No banners found."
    />

    <ConfirmModal
      isOpen={!!bannerToDelete}
      onClose={() => setBannerToDelete(null)}
      onConfirm={confirmDelete}
      title="Delete Banner"
      message={`Are you sure you want to delete "${bannerToDelete?.title}"?`}
      confirmText="Delete"
      isLoading={deleteLoading}
    />

  </AdminPage>
);
};