const mongoose = require("mongoose");
const Banner = require("../models/banner.model");
const AppError = require("../utils/AppError");
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const UPLOAD_DIR = path.join(__dirname, "../../uploads/banners");

if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const getSafeFilename = (originalName) => {
    const name = path.basename(originalName);
    const timestamp = Date.now();
    const sanitized = name.replace(/[^a-zA-Z0-9.-]/g, "-");
    return `${timestamp}-${sanitized}`;
};

// Get all active banners
const listBanners = async (req, res, next) => {
    try {
        const banners = await Banner.find({ isActive: true })
            .sort({ sortOrder: 1 });

        return res.json({
            success: true,
            banners,
        });
    } catch (error) {
        return next(new AppError(500, "Internal server error"));
    }
};

// Get banner by ID
const getBannerById = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return next(new AppError(400, "Invalid banner ID"));
        }

        const banner = await Banner.findById(id);

        if (!banner) {
            return next(new AppError(404, "Banner not found"));
        }

        return res.json({
            success: true,
            banner,
        });
    } catch (error) {
        return next(new AppError(500, "Internal server error"));
    }
};

// Create banner
const createBanner = async (req, res, next) => {
    try {
        if (!req.file) {
            return next(new AppError(400, "Banner image is required"));
        }

        const metadata = await sharp(req.file.buffer).metadata();

        if (
            metadata.width < 1600 ||
            metadata.width > 2500 ||
            metadata.height < 500 ||
            metadata.height > 900
        ) {
            return next(
                new AppError(
                    400,
                    "Banner image must be between 1600-2500px wide and 500-900px high."
                )
            );
        }

        const safeName = getSafeFilename(req.file.originalname);
        const fileName = `${path.parse(safeName).name}.webp`;
        const filePath = path.join(UPLOAD_DIR, fileName);

        await sharp(req.file.buffer)
            .webp({ quality: 80 })
            .toFile(filePath);

        const banner = await Banner.create({
            ...req.body,
            image: `/uploads/banners/${fileName}`,
        });

        return res.status(201).json({
            success: true,
            message: "Banner created successfully",
            banner,
        });
    } catch (error) {
        return next(new AppError(500, "Internal server error"));
    }
};

// Update banner
const updateBanner = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return next(new AppError(400, "Invalid banner ID"));
        }

        const banner = await Banner.findById(id);

        if (!banner) {
            return next(new AppError(404, "Banner not found"));
        }

        const updateData = { ...req.body };

        if (req.file) {
            const metadata = await sharp(req.file.buffer).metadata();

            if (
                metadata.width < 1600 ||
                metadata.width > 2500 ||
                metadata.height < 500 ||
                metadata.height > 900
            ) {
                return next(
                    new AppError(
                        400,
                        "Banner image must be between 1600-2500px wide and 500-900px high."
                    )
                );
            }

            // Delete old image
            if (banner.image) {
                const oldImagePath = path.join(
                    __dirname,
                    "../../",
                    banner.image.replace(/^\//, "")
                );

                if (fs.existsSync(oldImagePath)) {
                    fs.unlinkSync(oldImagePath);
                }
            }

            const safeName = getSafeFilename(req.file.originalname);
            const fileName = `${path.parse(safeName).name}.webp`;
            const filePath = path.join(UPLOAD_DIR, fileName);

            await sharp(req.file.buffer)
                .webp({ quality: 80 })
                .toFile(filePath);

            updateData.image = `/uploads/banners/${fileName}`;
        }

        const updatedBanner = await Banner.findByIdAndUpdate(
            id,
            updateData,
            {
                new: true,
                runValidators: true,
            }
        );

        return res.json({
            success: true,
            message: "Banner updated successfully",
            banner: updatedBanner,
        });
    } catch (error) {
    console.error(error);
    return next(new AppError(500, "Internal server error"));
}
};

// Delete banner
const deleteBanner = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return next(new AppError(400, "Invalid banner ID"));
        }

        const banner = await Banner.findById(id);

        if (!banner) {
            return next(new AppError(404, "Banner not found"));
        }

        if (banner.image) {
            const imagePath = path.join(
                __dirname,
                "../../",
                banner.image.replace(/^\//, "")
            );

            if (fs.existsSync(imagePath)) {
                fs.unlinkSync(imagePath);
            }
        }

        await Banner.findByIdAndDelete(id);

        return res.json({
            success: true,
            message: "Banner deleted successfully",
        });
    } catch (error) {
        console.error(error);
        return next(new AppError(500, "Internal server error"));
    }
};

module.exports = {
    listBanners,
    getBannerById,
    createBanner,
    updateBanner,
    deleteBanner,
};