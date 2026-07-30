import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import styles from "./BannerForm.module.scss";
import { Input } from "../../../components/ui/Input";
import { Textarea } from "../../../components/ui/Textarea";
import { Select } from "../../../components/ui/Select";
import { Button } from "../../../components/ui/Button";

import { ROUTES } from "../../../constants/routes";
const BANNER_DESTINATIONS = [
    { label: "Home", value: "/" },
    { label: "Shop", value: "/shop" },
    { label: "Products", value: "/products" },
    { label: "Categories", value: "/categories" },
    { label: "Offers", value: "/offers" },
    { label: "Contact", value: "/contact" },
];
export const BannerForm = ({
    mode = "create",
    initialData = null,
    onSubmitSuccess,
}) => {
    const navigate = useNavigate();
    const [selectedImage, setSelectedImage] = useState(null);

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm({
        defaultValues: {
            title: initialData?.title || "",
            subtitle: initialData?.subtitle || "",
            description: initialData?.description || "",
            buttonText: initialData?.buttonText || "Shop Now",
            buttonLink: initialData?.buttonLink || "/shop",
            textTheme: initialData?.textTheme || "light",
            contentAlignment: initialData?.contentAlignment || "left",
            buttonVariant: initialData?.buttonVariant || "primary",
            objectPosition: initialData?.objectPosition || "center",
            overlayOpacity: initialData?.overlayOpacity ?? 0.4,
            sortOrder: initialData?.sortOrder ?? 0,
            isActive: initialData?.isActive ?? true,
        },
    });

    const onSubmit = (data) => {
        console.log(data);
        console.log(selectedImage);

        if (onSubmitSuccess) {
            onSubmitSuccess();
        }
    };

    return (
        <form
    onSubmit={handleSubmit(onSubmit)}
    className={styles.form}
>

            <div className={styles.grid}>

    {/* Left Column */}
    <div className={styles.mainColumn}>

        <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Banner Information</h3>

            <div className={styles.formGroup}>
    <label className={styles.label}>Banner Image *</label>

    <label className={styles.uploadBox}>
        <input
            type="file"
            accept="image/*"
            className={styles.fileInput}
            onChange={(e) =>
                setSelectedImage(e.target.files?.[0] || null)
            }
        />

        {selectedImage ? (
            <>
                <div className={styles.uploadIcon}>🖼️</div>
                <p className={styles.uploadTitle}>
                    {selectedImage.name}
                </p>
                <p className={styles.uploadSubtitle}>
                    Click to change image
                </p>
            </>
        ) : (
            <>
                <div className={styles.uploadIcon}>📁</div>
                <p className={styles.uploadTitle}>
                    Choose Banner Image
                </p>
                <p className={styles.uploadSubtitle}>
                    PNG, JPG or WEBP (Max 5 MB)
                </p>
            </>
        )}
    </label>
</div>
{selectedImage && (
    <img
        src={URL.createObjectURL(selectedImage)}
        alt="Banner Preview"
        className={styles.previewImage}
    />
)}

            <div className={styles.formGroup}>
                <Input
                    label="Title"
                    {...register("title", {
                        required: "Title is required",
                    })}
                    error={errors.title?.message}
                />
            </div>

            <div className={styles.formGroup}>
                <Input
                    label="Subtitle"
                    {...register("subtitle")}
                />
            </div>

            <div className={styles.formGroup}>
                <Textarea
                    label="Description"
                    rows={4}
                    {...register("description")}
                />
            </div>
        </div>

        <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Call To Action</h3>

            <div className={styles.formGroup}>
                <Input
                    label="Button Text"
                    {...register("buttonText")}
                />
            </div>

            <div className={styles.formGroup}>
                <Select
                    label="Destination"
                    {...register("buttonLink")}
                >
                    {BANNER_DESTINATIONS.map((destination) => (
                        <option
                            key={destination.value}
                            value={destination.value}
                        >
                            {destination.label}
                        </option>
                    ))}
                </Select>
            </div>
        </div>

    </div>

    {/* Right Column */}
    <div className={styles.sideColumn}>

        <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Appearance</h3>

            <div className={styles.formGroup}>
                <Select
                    label="Text Theme"
                    {...register("textTheme")}
                >
                    <option value="light">Light</option>
                    <option value="dark">Dark</option>
                </Select>
            </div>

            <div className={styles.formGroup}>
                <Select
                    label="Content Alignment"
                    {...register("contentAlignment")}
                >
                    <option value="left">Left</option>
                    <option value="center">Center</option>
                    <option value="right">Right</option>
                </Select>
            </div>

            <div className={styles.formGroup}>
                <Select
                    label="Button Variant"
                    {...register("buttonVariant")}
                >
                    <option value="primary">Primary</option>
                    <option value="secondary">Secondary</option>
                </Select>
            </div>

            <div className={styles.formGroup}>
                <Input
                    label="Object Position"
                    {...register("objectPosition")}
                />
            </div>

            <div className={styles.formGroup}>
                <Input
                    type="number"
                    step="0.1"
                    min="0"
                    max="1"
                    label="Overlay Opacity"
                    {...register("overlayOpacity")}
                />
            </div>
        </div>

        <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Settings</h3>

            <div className={styles.formGroup}>
                <Input
                    type="number"
                    label="Sort Order"
                    {...register("sortOrder")}
                />
            </div>

            <div className={styles.formGroup}>
                <label style={{ display: "flex", alignItems: "center" }}>
                    <input
                        type="checkbox"
                        {...register("isActive")}
                        style={{ marginRight: "0.5rem" }}
                    />
                    Active Banner
                </label>
            </div>

        </div>

    </div>

</div>

<div className={styles.formActions}>
    <Button
        type="button"
        variant="outline"
        onClick={() => navigate(ROUTES.ADMIN_BANNERS)}
    >
        Cancel
    </Button>

    <Button
        type="submit"
        isLoading={isSubmitting}
    >
        {mode === "create"
            ? "Create Banner"
            : "Update Banner"}
    </Button>
</div>

        </form>
    );
};