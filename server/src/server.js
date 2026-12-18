import dotenv from 'dotenv';
import app from './app.js';
import { connectDB, ensureDefaultAdmin } from './config/db.js';

dotenv.config();

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/mini-staffing-crm';

async function startServer() {
  try {
    await connectDB(MONGO_URI);
    await ensureDefaultAdmin();
    console.log('Connected to MongoDB');

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

startServer();
