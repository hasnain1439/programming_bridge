const express = require('express')
const dbConnection = require('./config/db');
const dotend = require('dotenv')
dotend.config()
const cors = require('cors');

dbConnection();
const app = express();
app.use(express.json())
app.use(cors())



const PORT = process.env.PORT || 3000
app.listen(PORT, ()=>{
    console.log(`server is running on ${PORT}`)
})