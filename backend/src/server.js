import express from 'express';
import { sql,initDB } from "./config/db.js";
import locationRoutes from "./routes/locationRoutes.js";
import cors from 'cors';

const app = express(); 
app.use(express.json());
app.use(cors());

// Use location routes
app.use('/api', locationRoutes);

app.get('/', (req, res) => {
  res.send('Hello World!')
});

const PORT = process.env.PORT || 5001;

initDB().then(()=>{
    app.listen(PORT,()=>{
    console.log(`server is running at ${PORT}`)
    });    
})