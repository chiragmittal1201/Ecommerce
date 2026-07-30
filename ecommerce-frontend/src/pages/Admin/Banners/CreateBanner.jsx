import React from "react";
import { useNavigate } from "react-router-dom";

import { AdminPage, PageHeader } from "../../../components/admin/ui/AdminPage";
import { BannerForm } from "./BannerForm";

import { ROUTES } from "../../../constants/routes";

export const CreateBanner = () => {
    const navigate = useNavigate();

    const handleSuccess = () => {
        navigate(ROUTES.ADMIN_BANNERS, {
            replace: true,
        });
    };

    return (
        <AdminPage>
            <PageHeader
                title="Create Banner"
                breadcrumbs={[
                    {
                        label: "Banners",
                        href: ROUTES.ADMIN_BANNERS,
                    },
                    {
                        label: "Create",
                    },
                ]}
            />

            <BannerForm
                mode="create"
                onSubmitSuccess={handleSuccess}
            />
        </AdminPage>
    );
};