const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');
const { connectDB } = require('./config/db');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Security & Utility Middlewares
app.use(helmet());
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'], // Vite Dev Server port
  credentials: true
}));
app.use(express.json());

// Basic Rate Limiting to prevent brute-force attacks in portfolio presentation
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // limit each IP to 1000 requests per windowMs
  message: { message: 'Too many requests from this IP, please try again after 15 minutes.' }
});
app.use('/api', limiter);

// Mount Application Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/expenses', require('./routes/expenseRoutes'));
app.use('/api/budgets', require('./routes/budgetRoutes'));
app.use('/api/saving-goals', require('./routes/goalRoutes'));
app.use('/api/group-bills', require('./routes/groupBillRoutes'));
app.use('/api/subscriptions', require('./routes/subscriptionRoutes'));

// Server Status Check API
app.get('/api/status', (req, res) => {
  const { checkConnection } = require('./config/db');
  res.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    databaseMode: checkConnection() ? 'MongoDB Cloud' : 'Local JSON Fallback File DB Engine'
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err.stack);
  res.status(500).json({ message: 'Internal Server Error. Please contact support.' });
});

// Initialize server and database connection
const startServer = async () => {
  // Connect to DB (will gracefully degrade to Local JSON Fallback Mode if needed)
  await connectDB();
  
  app.listen(PORT, () => {
    console.log(`\n\x1b[32m%s\x1b[0m`, `🌟 Smart Expense Tracker backend running on port: ${PORT}`);
    console.log(`\x1b[35m%s\x1b[0m`, `🔗 Status Check Endpoint: http://localhost:${PORT}/api/status\n`);
  });
};

startServer();
