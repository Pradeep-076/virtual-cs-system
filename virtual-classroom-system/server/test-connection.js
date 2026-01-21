// Simple script to test MongoDB connection
const mongoose = require('mongoose');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/virtual-classroom';

console.log('Testing MongoDB connection...');
console.log('Connection string:', MONGODB_URI);

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('✅ MongoDB connected successfully!');
  console.log('Database:', mongoose.connection.db.databaseName);
  process.exit(0);
})
.catch((err) => {
  console.error('❌ MongoDB connection failed:');
  console.error('Error:', err.message);
  console.error('\nPossible solutions:');
  console.error('1. Make sure MongoDB is installed and running');
  console.error('2. Check if MongoDB service is started');
  console.error('3. Verify the connection string in .env file');
  process.exit(1);
});
