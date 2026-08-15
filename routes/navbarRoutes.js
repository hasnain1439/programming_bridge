const express = require('express');
const bannerRoutes = express.Router();

const {
    getBannerByPageType,
    getAllBanners,
    createBanner,
    updateBanner,
    deleteBanner,
} = require('../controller/banner.controller');

bannerRoutes.get('/', getAllBanners);
bannerRoutes.get('/page/:pageType', getBannerByPageType);
bannerRoutes.post('/add-banner', createBanner);
bannerRoutes.put('/update-banner/:id', updateBanner);
bannerRoutes.delete('/delete-banner/:id', deleteBanner);

module.exports = bannerRoutes;