# Virtual Classroom System - Setup Guide

## Quick Start Guide

Follow these steps to get your Virtual Classroom System up and running.

## Step 1: Install Node.js and MongoDB

### Install Node.js
1. Download Node.js from https://nodejs.org/ (v16 or higher)
2. Run the installer and follow the prompts
3. Verify installation:
```bash
node --version
npm --version
```

### Install MongoDB
1. Download MongoDB from https://www.mongodb.com/try/download/community
2. Install MongoDB Community Edition
3. Start MongoDB service:
   - **Windows**: MongoDB should start automatically as a service
   - **Mac/Linux**: Run `mongod` in terminal

## Step 2: Install Project Dependencies

Open terminal/command prompt and navigate to the project directory:

```bash
cd "d:/college/OOAD wind/virtual-classroom-system"
```

Install all dependencies (this will install for root, server, and client):
```bash
npm run install-all
```

Or install manually:
```bash
# Install root dependencies
npm install

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

## Step 3: Configure Environment Variables

1. Navigate to the `server` folder
2. Copy `.env.example` to `.env`:
```bash
cd server
copy .env.example .env
```

3. Edit the `.env` file with your settings:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/virtual-classroom
JWT_SECRET=your_secret_key_change_this_in_production
NODE_ENV=development
```

**Important**: Change `JWT_SECRET` to a random string for security!

## Step 4: Start the Application

### Option 1: Run Everything Together (Recommended)
From the root directory:
```bash
npm run dev
```

This will start both the backend server and frontend client simultaneously.

### Option 2: Run Separately
Open two terminal windows:

**Terminal 1 - Backend:**
```bash
cd server
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd client
npm run dev
```

## Step 5: Access the Application

Once both servers are running:
- **Frontend**: Open browser and go to http://localhost:3000
- **Backend API**: http://localhost:5000

## Step 6: Test the Login

### Create Test Users (Optional)

You can use the registration endpoint to create test users, or use these sample credentials if you've seeded the database:

**Student Account:**
- Email: student@example.com
- Password: student123
- Role: Student

**Teacher Account:**
- Email: teacher@example.com
- Password: teacher123
- Role: Teacher

## Troubleshooting

### MongoDB Connection Error
**Error**: `MongooseServerSelectionError: connect ECONNREFUSED`

**Solution**:
1. Make sure MongoDB is running
2. Check if MongoDB is installed correctly
3. Verify the connection string in `.env` file

### Port Already in Use
**Error**: `Port 3000/5000 is already in use`

**Solution**:
1. Kill the process using that port
2. Or change the port in configuration files

**Windows:**
```bash
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### Module Not Found Error
**Error**: `Cannot find module 'xyz'`

**Solution**:
```bash
# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### CORS Error
**Error**: `Access to XMLHttpRequest blocked by CORS policy`

**Solution**:
- Make sure backend server is running
- Check that proxy is configured in `client/vite.config.js`

## Development Tips

### Hot Reload
Both frontend and backend support hot reload:
- Frontend: Changes reflect immediately
- Backend: Server restarts automatically with nodemon

### Database Management
View your MongoDB data:
1. Install MongoDB Compass (GUI tool)
2. Connect to: `mongodb://localhost:27017`
3. Select database: `virtual-classroom`

### API Testing
Use tools like Postman or Thunder Client to test API endpoints:
- Base URL: http://localhost:5000/api
- Example: POST http://localhost:5000/api/auth/login

## Project Structure Overview

```
virtual-classroom-system/
├── client/              # React frontend
│   ├── src/
│   │   ├── pages/      # Login pages, dashboards
│   │   ├── utils/      # API utilities
│   │   └── App.jsx     # Main component
│   └── package.json
├── server/              # Express backend
│   ├── models/         # Database schemas
│   ├── routes/         # API endpoints
│   └── index.js        # Server entry
└── package.json        # Root config
```

## Next Steps

After successful setup:
1. Explore the landing page
2. Try logging in as student and teacher
3. Check out the dashboards
4. Review the code structure
5. Start implementing additional features

## Need Help?

- Check the main README.md for detailed documentation
- Review error messages carefully
- Ensure all dependencies are installed
- Verify MongoDB is running
- Check console logs for errors

## Common Commands Reference

```bash
# Install dependencies
npm run install-all

# Run development servers
npm run dev

# Run only backend
cd server && npm run dev

# Run only frontend
cd client && npm run dev

# Build for production
cd client && npm run build
```

Happy Coding! 🚀
