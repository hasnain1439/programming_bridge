const express = require('express')
const dbConnection = require('./config/db');
const dotend = require('dotenv')
dotend.config()
const cors = require('cors');
const navbarRoutes = require('./routes/navbarRoutes');

dbConnection();
const app = express();
app.use(express.json())
app.use(cors())

app.use("/api/navbar", navbarRoutes)

const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
    console.log(`server is running on ${PORT}`)
})