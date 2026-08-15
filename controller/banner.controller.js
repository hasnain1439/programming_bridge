const bannerModel = require('../model/banner.model');

exports.createBanner = async (req, res) => {
    try {
        const {
            pageType,
            badge,
            title,
            description,
            primaryBtnText,
            primaryBtnLink,
            secondaryBtnText,
            secondaryBtnLink,
        } = req.body;

        const existingBanner = await bannerModel.findOne({ pageType });
        if (existingBanner) {
            return res.status(400).json({
                success: false,
                message: `Banner for ${pageType} already exists`,
            });
        }

        const newBanner = new bannerModel({
            pageType,
            badge,
            title,
            description,
            primaryBtnText,
            primaryBtnLink,
            secondaryBtnText,
            secondaryBtnLink,
        });

        const savedBanner = await newBanner.save();

        return res.status(201).json({
            success: true,
            message: 'Banner created successfully',
            data: savedBanner,
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// Get All Banners
exports.getAllBanners = async (req, res) => {
    try {
        const banners = await bannerModel.find();
        return res.status(200).json({ success: true, data: banners });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// Get Banner by Page Type
exports.getBannerByPageType = async (req, res) => {
    try {
        const banner = await bannerModel.findOne({ pageType: req.params.pageType, isActive: true });
        if (!banner) {
            return res.status(404).json({ success: false, message: 'Banner not found' });
        }
        return res.status(200).json({ success: true, data: banner });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// Update Banner
exports.updateBanner = async (req, res) => {
    try {
        const updatedBanner = await bannerModel.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!updatedBanner) {
            return res.status(404).json({ success: false, message: 'Banner not found' });
        }

        return res.status(200).json({
            success: true,
            message: 'Banner updated successfully',
            data: updatedBanner,
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// Delete Banner
exports.deleteBanner = async (req, res) => {
    try {
        const deletedBanner = await bannerModel.findByIdAndDelete(req.params.id);
        if (!deletedBanner) {
            return res.status(404).json({ success: false, message: 'Banner not found' });
        }
        return res.status(200).json({ success: true, message: 'Banner deleted successfully' });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};