# Virtual Classroom System

A complete platform for synchronous learning, enabling teachers and students to interact in real time through live lectures, instant messaging, file sharing, and evaluation mechanisms.

## 🎯 Problem Statement

The Virtual Classroom System aims to provide a complete platform for synchronous learning, enabling teachers and students to interact in real time through live lectures, instant messaging, file sharing, and evaluation mechanisms. The system will support:

- **Live Lectures**: Audio, video, screen sharing, and recording features
- **Real-time Chat**: Group and private discussions
- **File Sharing**: Upload, download, and manage study materials
- **Evaluation Tools**: Live quizzes, assignments, and grade management
- **AI-Powered Attendance**: Face recognition technology for automatic attendance marking

## ✨ Key Features

### 🎥 Live Lectures
- HD video streaming
- Audio communication
- Screen sharing capabilities
- Session recording
- Low-latency streaming

### 💬 Real-time Chat
- Group discussions
- Private messaging
- File attachments
- Message history

### 📁 File Sharing
- Upload study materials
- Download resources
- Organize files by subject
- Version control

### 📝 Evaluation System
- Live quizzes
- Assignment submission
- Grade management
- Performance tracking

### 🤖 AI-Powered Attendance
- Face recognition technology
- Automatic attendance marking
- Accuracy and reliability
- Reduced manual errors

## 🛠️ Tech Stack

### Frontend
- **React 18** - Modern UI library
- **React Router** - Client-side routing
- **TailwindCSS** - Utility-first CSS framework
- **Lucide React** - Beautiful icons
- **Axios** - HTTP client
- **Vite** - Fast build tool

### Backend
- **Node.js** - JavaScript runtime
- **Express** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM
- **JWT** - Authentication
- **Socket.io** - Real-time communication
- **bcryptjs** - Password hashing

## 📦 Installation

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (v5 or higher)
- npm or yarn

### Setup Instructions

1. **Clone the repository**
```bash
cd "d:/college/OOAD wind/virtual-classroom-system"
```

2. **Install dependencies**
```bash
npm run install-all
```

3. **Configure environment variables**

Create a `.env` file in the `server` directory:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/virtual-classroom
JWT_SECRET=your_jwt_secret_key_here_change_in_production
NODE_ENV=development
```

4. **Start MongoDB**
```bash
# Make sure MongoDB is running on your system
mongod
```

5. **Run the application**

Option 1 - Run both frontend and backend:
```bash
npm run dev
```

Option 2 - Run separately:
```bash
# Terminal 1 - Backend
cd server
npm run dev

# Terminal 2 - Frontend
cd client
npm run dev
```

6. **Access the application**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## 🚀 Usage

### For Students
1. Navigate to http://localhost:3000
2. Click on "Student Login"
3. Enter your credentials
4. Access your dashboard to:
   - Join live lectures
   - View assignments
   - Access study materials
   - Chat with teachers

### For Teachers
1. Navigate to http://localhost:3000
2. Click on "Teacher Login"
3. Enter your credentials
4. Access your dashboard to:
   - Start live lectures
   - Create assignments
   - Upload materials
   - Manage students
   - Track attendance

## 📁 Project Structure

```
virtual-classroom-system/
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── pages/         # Page components
│   │   ├── utils/         # Utility functions
│   │   ├── App.jsx        # Main app component
│   │   └── main.jsx       # Entry point
│   ├── package.json
│   └── vite.config.js
├── server/                # Backend Node.js application
│   ├── models/           # Database models
│   ├── routes/           # API routes
│   ├── index.js          # Server entry point
│   └── package.json
├── package.json          # Root package.json
└── README.md
```

## 🔐 Authentication

The system uses JWT (JSON Web Tokens) for authentication:
- Tokens are stored in localStorage
- Token expiration: 7 days
- Role-based access control (Student/Teacher)

## 🎨 UI/UX Features

- Modern, responsive design
- Intuitive navigation
- Beautiful gradient backgrounds
- Smooth transitions and animations
- Mobile-friendly interface
- Accessible components

## 🔒 Security Features

- Password hashing with bcrypt
- JWT token authentication
- Role-based authorization
- Input validation
- Secure API endpoints

## 📊 Database Schema

### User Model
```javascript
{
  email: String (unique, required),
  password: String (hashed, required),
  role: String (student/teacher, required),
  firstName: String (required),
  lastName: String (required),
  studentId: String (unique, optional),
  teacherId: String (unique, optional),
  department: String,
  profileImage: String,
  isActive: Boolean,
  createdAt: Date
}
```

## 🚧 Future Enhancements

- [ ] Implement video conferencing with WebRTC
- [ ] Add AI-powered face recognition for attendance
- [ ] Implement real-time chat with Socket.io
- [ ] Add file upload/download functionality
- [ ] Create quiz and assignment modules
- [ ] Add grade management system
- [ ] Implement notification system
- [ ] Add calendar integration
- [ ] Create analytics dashboard
- [ ] Mobile app development

## 📝 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration

### Future Endpoints
- `/api/lectures` - Lecture management
- `/api/assignments` - Assignment operations
- `/api/files` - File operations
- `/api/chat` - Chat functionality
- `/api/attendance` - Attendance tracking

## 🤝 Contributing

This is an academic project for OOAD (Object-Oriented Analysis & Design) course.

## 📄 License

MIT License

## 👥 Authors

OOAD Project - Virtual Classroom System

## 🙏 Acknowledgments

- React and Node.js communities
- TailwindCSS for the amazing styling framework
- Lucide for beautiful icons
- MongoDB for the database solution
