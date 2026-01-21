# Virtual Classroom System - Complete User Guide

## 🎓 Welcome to Virtual Classroom System

A complete platform for online learning with class management, real-time messaging, file sharing, and assignments.

---

## 🚀 Getting Started

### **Step 1: Start the Application**

**Terminal 1 - Backend:**
```powershell
cd "d:\college\OOAD wind\virtual-classroom-system\server"
npm run dev
```

**Terminal 2 - Frontend:**
```powershell
cd "d:\college\OOAD wind\virtual-classroom-system\client"
npm run dev
```

### **Step 2: Open Application**
- Open browser: **http://localhost:3000**

---

## 👨‍🏫 For Teachers

### **1. Register & Login**
1. Click **"Teacher Login"**
2. Click **"Register here"**
3. Fill registration form
4. Login automatically after registration

### **2. Create a Class**
1. Go to **Teacher Dashboard**
2. Click **"Create New Class"** button (top right)
3. Fill in class details:
   - Class Title (e.g., "Object-Oriented Analysis & Design")
   - Subject (e.g., "Computer Science")
   - Description (optional)
   - Schedule: Day, Start Time, End Time
4. Click **"Create Class"**
5. **Save the Class Code** - share this with students!

### **3. Manage Class**
1. Click on a class from dashboard
2. You'll see 4 tabs:
   - **Messages** - Chat with students
   - **Students** - View enrolled students
   - **Files** - Upload/manage study materials
   - **Assignments** - Create and grade assignments

### **4. Upload Study Materials**
1. Open class → Click **"Files"** tab
2. Click **"Upload File"** button
3. Select file (PDF, PPT, DOC, etc.)
4. File uploads automatically
5. All students can now download it

**Supported file types:**
- Documents: PDF, DOC, DOCX, TXT
- Presentations: PPT, PPTX
- Spreadsheets: XLS, XLSX
- Images: JPG, PNG
- Archives: ZIP

**File size limit:** 10MB per file

### **5. Send Messages**
1. Open class → Click **"Messages"** tab
2. Type message in text box
3. Click **"Send"**
4. Students see messages in real-time

### **6. View Students**
1. Open class → Click **"Students"** tab
2. See list of all enrolled students
3. View student names, emails, and IDs

---

## 👨‍🎓 For Students

### **1. Register & Login**
1. Click **"Student Login"**
2. Click **"Register here"**
3. Fill registration form
4. Login automatically after registration

### **2. Join a Class**
1. Go to **Student Dashboard**
2. Click **"Join Class"** button (top right)
3. Enter the **6-character class code** from your teacher
4. Click **"Join Class"**
5. Success! You're now enrolled

### **3. View Classes**
1. Dashboard shows all enrolled classes
2. Click on any class to open it

### **4. Download Study Materials**
1. Open class → Click **"Files"** tab
2. See all files shared by teacher
3. Click **"Download"** button
4. File downloads to your computer

### **5. Send Messages**
1. Open class → Click **"Messages"** tab
2. Type message in text box
3. Click **"Send"**
4. Chat with teacher and classmates

### **6. View Assignments**
1. Open class → Click **"Assignments"** tab
2. See all assignments with:
   - Title and description
   - Due date
   - Total points
   - Submission status

---

## 💬 Real-Time Messaging

### **Features:**
- ✅ Send text messages
- ✅ See sender name and role (Teacher/Student)
- ✅ Timestamp on each message
- ✅ Messages appear instantly
- ✅ Separate chat for each class

### **How to Use:**
1. Open any class
2. Click **"Messages"** tab
3. Type and send messages
4. All class members can see and reply

---

## 📁 File Sharing System

### **Teacher Can:**
- Upload files (PDF, PPT, DOC, images, etc.)
- Add descriptions to files
- Delete uploaded files
- See who uploaded each file

### **Student Can:**
- Download all shared files
- View file details (name, uploader, date)
- See file size and type

### **File Upload Process:**
1. Click **"Upload File"** button
2. Select file from computer
3. File uploads to server
4. Stored in `server/uploads/` directory
5. All class members can access

### **File Download Process:**
1. Click **"Download"** button
2. File downloads from server
3. Saved to your downloads folder

---

## 📊 Class Management

### **Class Information Includes:**
- Class title and subject
- Unique 6-character class code
- Teacher name
- Schedule (day and time)
- Number of enrolled students
- Description

### **Teacher Controls:**
- Create unlimited classes
- View all created classes
- Update class details
- Delete classes
- Remove students from class
- View student list with details

### **Student Access:**
- Join multiple classes
- View enrolled classes
- Access class materials
- Participate in discussions
- Submit assignments

---

## 🎯 Key Features

### **1. Class Creation (Teacher)**
- Generate unique class codes
- Set schedule and details
- Automatic student enrollment tracking

### **2. Class Joining (Student)**
- Simple 6-character code entry
- Instant enrollment
- Access to all class resources

### **3. File Sharing**
- Upload: Teachers share materials
- Download: Students access files
- Supports multiple file formats
- 10MB size limit per file

### **4. Real-Time Messaging**
- Group chat for entire class
- See sender name and role
- Timestamps on messages
- Instant message delivery

### **5. Student Management**
- View enrolled students
- See student details
- Track class participation

---

## 🔐 Security Features

- ✅ **JWT Authentication** - Secure login
- ✅ **Role-Based Access** - Teacher/Student permissions
- ✅ **Password Hashing** - Encrypted passwords
- ✅ **File Validation** - Only safe file types
- ✅ **Access Control** - Class members only

---

## 📱 User Interface

### **Dashboard Features:**
- Welcome message with user name
- Quick action cards
- List of classes
- Create/Join class buttons
- Logout option

### **Class Details Page:**
- **4 Tabs:**
  1. Messages - Real-time chat
  2. Students - Enrolled student list
  3. Files - Study materials
  4. Assignments - Tasks and submissions

### **Responsive Design:**
- Works on desktop and mobile
- Modern, clean interface
- Easy navigation
- Intuitive controls

---

## 🎨 Color Coding

- **Teacher Pages:** Indigo/Purple theme
- **Student Pages:** Blue theme
- **Success Messages:** Green
- **Error Messages:** Red
- **Info Messages:** Blue

---

## 📋 Typical Workflow

### **Teacher Workflow:**
1. Login → Dashboard
2. Create New Class → Get class code
3. Share code with students
4. Upload study materials (Files tab)
5. Send announcements (Messages tab)
6. View enrolled students (Students tab)
7. Create assignments (Assignments tab)

### **Student Workflow:**
1. Login → Dashboard
2. Join Class → Enter code
3. View class details
4. Download materials (Files tab)
5. Read messages (Messages tab)
6. Submit assignments (Assignments tab)

---

## 🔧 Technical Details

### **Backend:**
- Node.js + Express
- MongoDB database
- JWT authentication
- Multer for file uploads
- RESTful API

### **Frontend:**
- React 18
- React Router
- TailwindCSS
- Axios for API calls
- Lucide icons

### **Database Models:**
- User (Teacher/Student)
- Class
- Message
- File
- Assignment

---

## 📊 API Endpoints

### **Authentication:**
- POST `/api/auth/login`
- POST `/api/auth/register`

### **Classes:**
- POST `/api/classes` - Create class
- GET `/api/classes/teacher` - Get teacher's classes
- GET `/api/classes/student` - Get student's classes
- POST `/api/classes/join` - Join class with code
- GET `/api/classes/:id` - Get class details

### **Messages:**
- GET `/api/messages/class/:classId` - Get messages
- POST `/api/messages` - Send message

### **Files:**
- GET `/api/files/class/:classId` - Get files
- POST `/api/files/upload` - Upload file
- DELETE `/api/files/:id` - Delete file

### **Assignments:**
- GET `/api/assignments/class/:classId` - Get assignments
- POST `/api/assignments` - Create assignment
- POST `/api/assignments/:id/submit` - Submit assignment

---

## 🐛 Troubleshooting

### **Cannot Login:**
- Check email and password
- Ensure you registered with correct role
- Try registering again with different email

### **Cannot Create Class:**
- Ensure you're logged in as teacher
- Check all required fields are filled
- Verify backend server is running

### **Cannot Join Class:**
- Check class code is correct (6 characters)
- Ensure you're logged in as student
- Verify class code from teacher

### **File Upload Fails:**
- Check file size (< 10MB)
- Verify file type is supported
- Ensure uploads directory exists

### **Messages Not Appearing:**
- Refresh the page
- Check internet connection
- Verify you're in the correct class

---

## ✅ System Requirements

### **Server:**
- Node.js v16+
- MongoDB v5+
- 100MB free disk space

### **Browser:**
- Chrome, Firefox, Safari, Edge (latest versions)
- JavaScript enabled
- Cookies enabled

---

## 🎯 Quick Reference

### **Teacher Actions:**
| Action | Location | Button |
|--------|----------|--------|
| Create Class | Dashboard | "Create New Class" |
| Upload File | Class → Files | "Upload File" |
| Send Message | Class → Messages | "Send" |
| View Students | Class → Students | Click tab |

### **Student Actions:**
| Action | Location | Button |
|--------|----------|--------|
| Join Class | Dashboard | "Join Class" |
| Download File | Class → Files | "Download" |
| Send Message | Class → Messages | "Send" |
| View Assignments | Class → Assignments | Click tab |

---

## 📞 Support

For issues or questions:
1. Check this guide
2. Review error messages
3. Check browser console (F12)
4. Verify servers are running
5. Check MongoDB connection

---

## 🎉 Summary

The Virtual Classroom System provides:

✅ **Complete class management**
✅ **Real-time messaging**
✅ **File upload and download**
✅ **Assignment system**
✅ **Student management**
✅ **Secure authentication**
✅ **Modern, responsive UI**

**Everything is ready to use - start teaching and learning online!**
