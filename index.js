const express = require('express');
const dotenv = require('dotenv');
dotenv.config();

const path = require('path');
const cors = require('cors');
const dbConnection = require('./config/db');
const navbarRoutes = require('./routes/navbarRoutes');
const bannerRoutes = require('./routes/bannerRoutes');
const serviceSlideRoutes = require('./routes/serviceSlideRoutes');
const serviceCardRoutes = require('./routes/serviceCardRoutes');
const projectRoutes = require('./routes/projectRoutes');
const inquiryRoutes = require('./routes/inquiryRoutes');

dbConnection();

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

// Serve static uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/navbar', navbarRoutes);
app.use('/api/banner', bannerRoutes);
app.use('/api/slides', serviceSlideRoutes);
app.use('/api/services', serviceCardRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/inquiries', inquiryRoutes);
app.use('/api/inquiry', inquiryRoutes);
app.use('/api/contact', inquiryRoutes);


app.use((req, res) => {
    res.status(404).json({ success: false, message: 'Route not found' });
});

app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Internal Server Error',
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
