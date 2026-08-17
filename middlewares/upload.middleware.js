const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');

// Cloudinary Configuration
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Storage setup for Projects
const projectStorage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
        folder: 'programming_bridge/projects',
        allowed_formats: ['jpg', 'png', 'jpeg', 'webp', 'svg'],
        transformation: [{ quality: 'auto', fetch_format: 'auto' }],
    },
});

// Storage setup for Banners
const bannerStorage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
        folder: 'programming_bridge/banners',
        allowed_formats: ['jpg', 'png', 'jpeg', 'webp'],
    },
});

// Multer upload instances
const uploadProject = multer({
    storage: projectStorage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
});

const uploadBanner = multer({
    storage: bannerStorage,
    limits: { fileSize: 10 * 1024 * 1024 },
});

module.exports = {
    cloudinary,
    upload: uploadProject, // Default export fallback
    uploadProject,
    uploadBanner,
};