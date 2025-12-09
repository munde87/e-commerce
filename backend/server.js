import express from 'express';
import 'dotenv/config';
import connectDB from './database/db.js';
import userroute from './routes/userroute.js';
import cors from 'cors';

const app = express();
const port = process.env.port || 3000;

//middleware
app.use(express.json());
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true,
}));


app.use('/api/v1/users', userroute);

//http://localhost:8000/api/v1/users/register



app.listen(port, () => {
    connectDB()
    console.log(`Server is running on port: ${port}`);
});


