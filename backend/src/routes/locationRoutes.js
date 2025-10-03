import express from 'express';
import { sql } from "../config/db.js";

const router = express.Router();

router.get('/getlocations', async (req, res) => {
    try {
        const locations = await sql`SELECT * FROM locations`;
        res.json(locations);
    } catch (error) {
        console.error('Error fetching locations:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

router.post('/addlocation', async (req, res) => {
    const { latitude, longitude } = req.body;
    try {
        const result = await sql`INSERT INTO locations (latitude, longitude) VALUES (${latitude}, ${longitude}) RETURNING *`;
        res.status(201).json(result[0]);
    } catch (error) {
        console.error('Error adding location:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
}); 

router.delete('/deletelocation/:id', async (req, res) => {
    const { id } = req.params;
    try {
        await sql`DELETE FROM locations WHERE id = ${id}`;
        res.status(204).send();
    } catch (error) {
        console.error('Error deleting location:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

export default router;