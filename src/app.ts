import express from 'express';
import dotenv from 'dotenv';
import { connectDB } from './config/db';
import authRoutes from './features/auth/routes/authRoutes';
import claimRoutes from './features/claim/routes/claimRoutes';

dotenv.config();

const app = express();

app.use(express.json());

app.get('/', (req, res) => {
  res.status(200).json({ message: 'Welcome to the claim serice' });
});
app.use('/auth', authRoutes);
app.use('/claims', claimRoutes);

const startServer = async () => {
  await connectDB();
};
startServer()
app.use((req, res, next) => {
  res.status(404).json({ error: "Route not found" });
});
export default app;