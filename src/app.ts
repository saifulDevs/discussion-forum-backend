
import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth';
import nodesRoutes from './routes/nodes';

const app = express();


app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true
}));

app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/nodes', nodesRoutes);

export default app;

