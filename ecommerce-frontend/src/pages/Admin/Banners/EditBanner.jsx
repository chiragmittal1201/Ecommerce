import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";

import { AdminPage, PageHeader } from "../../../components/admin/ui/AdminPage";
import { BannerForm } from "./BannerForm";

import { bannerService } from "../../../services/bannerService";
import { ROUTES } from "../../../constants/routes";

export const EditBanner = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [banner, setBanner] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchBanner = async () => {
            try {
                const banner = await bannerService.getBannerById(id);

setBanner(banner);
            } catch (error) {
                toast.error("Failed to load banner");
                navigate(ROUTES.ADMIN_BANNERS);
            } finally {
                setIsLoading(false);
            }
        };

        fetchBanner();
    }, [id, navigate]);

    const handleSuccess = () => {
        navigate(ROUTES.ADMIN_BANNERS, {
            replace: true,
        });
    };

    if (isLoading) {
        return (
            <AdminPage>
                <PageHeader title="Edit Banner" />
                <p>Loading banner...</p>
            </AdminPage>
        );
    }

    return (
        <AdminPage>
            <PageHeader
                title="Edit Banner"
                breadcrumbs={[
                    {
                        label: "Banners",
                        href: ROUTES.ADMIN_BANNERS,
                    },
                    {
                        label: "Edit",
                    },
                ]}
            />

            <BannerForm
                mode="edit"
                initialData={banner}
                onSubmitSuccess={handleSuccess}
            />
        </AdminPage>
    );
};