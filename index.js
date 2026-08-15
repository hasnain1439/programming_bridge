const express = require('express')
const dbConnection = require('./config/db');
const dotend = require('dotenv')
dotend.config()
const cors = require('cors');
const navbarRoutes = require('./routes/navbarRoutes');
const bannerRoutes = require('./routes/bannerRoutes');
const serviceSlideRoutes = require('./routes/serviceSlideRoutes');
const serviceCardRoutes = require('./routes/serviceCardRoutes');

dbConnection();
const app = express();
app.use(express.json())
app.use(cors())

app.use("/api/navbar", navbarRoutes)
app.use("/api/banner", bannerRoutes)
app.use('/api/slides', serviceSlideRoutes);
app.use('/api/services', serviceCardRoutes);

const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
    console.log(`server is running on ${PORT}`)
})