const mongoose = require("mongoose");
const bannerUpload = require("../middlewares/bannerUpload");

const bannerSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
        },
        subtitle: {
            type: String,
            trim: true,
            default: "",
        },
        description: {
            type: String,
            trim: true,
            default: "",
        },
        image: {
            type: String,
            required: true,
        },
        buttonText: {
            type: String,
            trim: true,
            default: "Shop Now",
        },
        buttonLink: {
            type: String,
            trim: true,
            default: "/shop",
        },
        textTheme: {
            type: String,
            enum: ["light", "dark"],
            default: "light",
        },
        overlayOpacity: {
            type: Number,
            min: 0,
            max: 1,
            default: 0.4,
        },
        contentAlignment: {
            type: String,
            enum: ["left", "center", "right"],
            default: "left",
        },
        buttonVariant: {
            type: String,
            enum: ["primary", "secondary"],
            default: "primary",
        },
        objectPosition: {
            type: String,
            default: "center",
        },
        sortOrder: {
            type: Number,
            default: 0,
        },
        isActive: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("Banner", bannerSchema);