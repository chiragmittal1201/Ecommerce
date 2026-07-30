const express = require("express");
const router = express.Router();

const bannerUpload = require("../middlewares/bannerUpload");
const {
    listBanners,
    getBannerById,
    createBanner,
    updateBanner,
    deleteBanner,
} = require("../controllers/bannerController");
console.log("bannerUpload:", bannerUpload);
console.log("typeof:", typeof bannerUpload);

router.get("/", listBanners);
router.get("/:id", getBannerById);
router.post(
    "/",
    bannerUpload.single("image"),
    createBanner
);
router.put(
    "/:id",
    bannerUpload.single("image"),
    updateBanner
);
router.delete("/:id", deleteBanner);

module.exports = router;