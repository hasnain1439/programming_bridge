const { default: mongoose } = require("mongoose")


const dbConnection = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log(`mongoDB Connected: ${conn.connection.host}`)
    }
    catch (error) {
        console.log(`error ${error.message}`)
    }
}

module.exports = dbConnection