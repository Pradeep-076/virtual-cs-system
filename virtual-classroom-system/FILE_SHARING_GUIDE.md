# File Sharing Guide - Virtual Classroom System

## 📁 File Upload & Download Feature

The Virtual Classroom System includes a complete file sharing system that allows teachers to upload study materials and students to download them.

---

## ✅ Features Implemented

### **For Teachers:**
- ✅ Upload files (PDF, DOC, DOCX, PPT, PPTX, XLS, XLSX, TXT, JPG, PNG, ZIP)
- ✅ Add descriptions to files
- ✅ View all uploaded files
- ✅ Delete uploaded files
- ✅ File size limit: 10MB per file

### **For Students:**
- ✅ View all files shared in class
- ✅ Download files (PDF, PPT, documents, etc.)
- ✅ See who uploaded the file
- ✅ See upload date and time

---

## 🎯 How It Works

### **Teacher Uploads File:**

1. **Login as Teacher**
2. **Go to Dashboard** → Click on a class
3. **Click "Files" Tab**
4. **Click "Upload File" button**
5. **Select file from computer**
6. **File is uploaded to server**
7. **All students in the class can now see and download it**

### **Student Downloads File:**

1. **Login as Student**
2. **Go to Dashboard** → Click on enrolled class
3. **Click "Files" Tab**
4. **See list of all files**
5. **Click "Download" button**
6. **File downloads to computer**

---

## 📂 File Storage

### **Backend (Server):**
- Files are stored in: `server/uploads/` directory
- Each file gets a unique name: `timestamp-randomnumber.extension`
- Original filename is preserved in database

### **Database:**
```javascript
{
  class: "class_id",
  uploadedBy: "user_id",
  fileName: "Assignment.pdf",
  fileUrl: "/uploads/1234567890-123456789.pdf",
  fileSize: 2048576,
  fileType: "application/pdf",
  description: "Week 1 Assignment",
  createdAt: "2025-10-10T10:00:00.000Z"
}
```

---

## 🔒 Security Features

### **File Type Validation:**
Only these file types are allowed:
- **Documents:** PDF, DOC, DOCX, TXT
- **Presentations:** PPT, PPTX
- **Spreadsheets:** XLS, XLSX
- **Images:** JPG, JPEG, PNG
- **Archives:** ZIP

### **File Size Limit:**
- Maximum: **10MB per file**
- Prevents server overload
- Configurable in `server/routes/files.js`

### **Access Control:**
- ✅ Only class members can upload/download
- ✅ Teachers can delete any file
- ✅ Students can only delete their own uploads
- ✅ JWT authentication required

---

## 💻 Technical Implementation

### **Backend API Endpoints:**

```javascript
// Get all files for a class
GET /api/files/class/:classId

// Upload a file
POST /api/files/upload
Content-Type: multipart/form-data
Body: {
  file: [binary],
  classId: "class_id",
  description: "File description"
}

// Delete a file
DELETE /api/files/:id
```

### **Frontend Components:**

**In ClassDetails.jsx:**
```javascript
// Upload file
const handleFileUpload = async (e) => {
  const file = e.target.files[0];
  const formData = new FormData();
  formData.append('file', file);
  formData.append('classId', id);
  
  await fileAPI.uploadFile(formData);
};

// Download file
<a href={`http://localhost:5000${file.fileUrl}`} download>
  Download
</a>
```

---

## 📋 Step-by-Step Usage

### **Teacher: Upload Study Material**

1. **Create or Open Class:**
   - Dashboard → Click "Create New Class" OR click existing class

2. **Navigate to Files Tab:**
   - In class details page → Click "Files" tab

3. **Upload File:**
   - Click "Upload File" button
   - Select file (PDF, PPT, DOC, etc.)
   - File uploads automatically
   - Success message appears

4. **View Uploaded Files:**
   - All files appear in list
   - Shows filename, uploader, date

### **Student: Download Study Material**

1. **Join Class:**
   - Dashboard → Click "Join Class"
   - Enter class code from teacher

2. **Open Class:**
   - Dashboard → Click on enrolled class

3. **Navigate to Files Tab:**
   - In class details page → Click "Files" tab

4. **Download File:**
   - See list of all shared files
   - Click "Download" button
   - File downloads to your computer

---

## 🎨 User Interface

### **Files Tab Layout:**

```
┌─────────────────────────────────────────────┐
│  Class Files                [Upload File]   │
├─────────────────────────────────────────────┤
│                                             │
│  📄 Assignment_Week1.pdf                    │
│  Uploaded by: Dr. Smith                     │
│  Date: Oct 10, 2025                         │
│                              [Download]     │
├─────────────────────────────────────────────┤
│  📊 Lecture_Slides.pptx                     │
│  Uploaded by: Dr. Smith                     │
│  Date: Oct 09, 2025                         │
│                              [Download]     │
└─────────────────────────────────────────────┘
```

---

## 🔧 Configuration

### **Change File Size Limit:**

Edit `server/routes/files.js`:
```javascript
const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // Change this (in bytes)
});
```

### **Add More File Types:**

Edit `server/routes/files.js`:
```javascript
const allowedTypes = /pdf|doc|docx|ppt|pptx|xls|xlsx|txt|jpg|jpeg|png|zip|mp4/;
// Add more extensions separated by |
```

---

## 🐛 Troubleshooting

### **File Upload Fails:**
- ✅ Check file size (must be < 10MB)
- ✅ Check file type (must be allowed type)
- ✅ Ensure `server/uploads/` directory exists
- ✅ Check backend server is running

### **File Download Fails:**
- ✅ Check if file exists in `server/uploads/`
- ✅ Verify file URL in database
- ✅ Check backend server is serving static files

### **"Access Denied" Error:**
- ✅ Ensure you're logged in
- ✅ Verify you're enrolled in the class
- ✅ Check JWT token is valid

---

## 📊 File Management

### **View All Files:**
```javascript
GET /api/files/class/:classId
```

**Response:**
```json
[
  {
    "_id": "file_id",
    "fileName": "Assignment.pdf",
    "fileUrl": "/uploads/1234567890.pdf",
    "fileSize": 2048576,
    "fileType": "application/pdf",
    "uploadedBy": {
      "firstName": "John",
      "lastName": "Doe",
      "role": "teacher"
    },
    "createdAt": "2025-10-10T10:00:00.000Z"
  }
]
```

---

## 🚀 Quick Start

### **1. Ensure uploads directory exists:**
```powershell
mkdir "d:\college\OOAD wind\virtual-classroom-system\server\uploads"
```

### **2. Start servers:**
```powershell
# Backend
cd "d:\college\OOAD wind\virtual-classroom-system\server"
npm run dev

# Frontend
cd "d:\college\OOAD wind\virtual-classroom-system\client"
npm run dev
```

### **3. Test file sharing:**
1. Register as teacher
2. Create a class
3. Go to Files tab
4. Upload a PDF file
5. Register as student
6. Join the class
7. Download the file

---

## ✨ Summary

The file sharing system is **fully functional** and includes:

- ✅ **Upload:** Teachers can upload study materials
- ✅ **Download:** Students can download files
- ✅ **Security:** File type and size validation
- ✅ **Access Control:** Only class members can access
- ✅ **User-Friendly:** Simple upload/download interface
- ✅ **Multiple Formats:** PDF, PPT, DOC, images, etc.

**The system is ready to use for sharing class materials!**
