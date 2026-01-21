# Assignment System Guide - Virtual Classroom

## 📝 Complete Assignment Management System

The Virtual Classroom now includes a full-featured assignment system where teachers can create and delete assignments, and students can view and submit them.

---

## ✅ Features Implemented

### **For Teachers:**
- ✅ Create assignments with title, description, due date, and points
- ✅ Delete assignments (automatically removes for all students)
- ✅ View all submissions
- ✅ See submission count for each assignment
- ✅ Assignments displayed as clickable boxes/cards
- ✅ Track which students have submitted

### **For Students:**
- ✅ View all assignments in a class
- ✅ Click on assignment box to view details
- ✅ Submit assignments with text answers
- ✅ Add optional file URL
- ✅ See submission status (Submitted/Overdue)
- ✅ Cannot submit after due date
- ✅ View previously submitted work

---

## 🎯 How It Works

### **Teacher Workflow:**

#### **1. Create Assignment**
1. Login as Teacher
2. Go to Dashboard → Click on a class
3. Click **"Assignments"** tab
4. Click **"Create Assignment"** button
5. Fill in the form:
   - **Title:** Assignment name (e.g., "UML Diagrams Assignment")
   - **Description:** Detailed instructions
   - **Due Date:** Deadline for submission
   - **Total Points:** Maximum score (default: 100)
6. Click **"Create Assignment"**
7. Assignment appears as a box/card in the Assignments tab

#### **2. View Assignments**
- All assignments displayed as clickable boxes
- Each box shows:
  - Assignment title
  - Description preview
  - Due date
  - Total points
  - Number of submissions

#### **3. Delete Assignment**
1. Go to Assignments tab
2. Find the assignment box
3. Click **"Delete"** button
4. Confirm deletion
5. Assignment is removed for all students automatically

---

### **Student Workflow:**

#### **1. View Assignments**
1. Login as Student
2. Go to Dashboard → Click on enrolled class
3. Click **"Assignments"** tab
4. See all assignments as clickable boxes
5. Each box shows:
   - Assignment title
   - Description preview
   - Due date
   - Total points
   - Status badge (Submitted/Overdue)

#### **2. Submit Assignment**
1. Click on an assignment box
2. Read the instructions
3. Fill in your answer in the text area
4. (Optional) Add file URL if you uploaded to cloud storage
5. Click **"Submit Assignment"**
6. Success! Assignment marked as submitted

#### **3. View Submitted Assignment**
- If already submitted, clicking the box shows:
  - "Assignment Already Submitted" message
  - Your submitted answer
  - Green "Submitted" badge

---

## 📊 Assignment Box/Card Design

### **Visual Layout:**

```
┌─────────────────────────────────────────────┐
│  UML Diagrams Assignment      [Submitted]   │
│                                             │
│  Create use case and class diagrams for     │
│  the library management system...           │
│                                             │
│  📅 Due: Oct 15, 2025                       │
│  🏆 100 pts                                 │
│  👥 15 submissions (Teacher view)           │
│                                             │
│  [View Submissions] [Delete]  (Teacher)     │
│  [Submit Assignment]          (Student)     │
└─────────────────────────────────────────────┘
```

### **Color Coding:**
- **Green Badge:** Submitted
- **Red Badge:** Overdue
- **Blue Button:** Submit/View
- **Red Button:** Delete (Teacher only)

---

## 🔄 Assignment Lifecycle

### **1. Creation (Teacher)**
```
Teacher creates assignment
    ↓
Assignment saved to database
    ↓
Appears in Assignments tab for all class members
    ↓
Students can see and click the box
```

### **2. Submission (Student)**
```
Student clicks assignment box
    ↓
Opens submission page
    ↓
Student fills in answer
    ↓
Clicks "Submit Assignment"
    ↓
Submission saved to database
    ↓
Box shows "Submitted" badge
```

### **3. Deletion (Teacher)**
```
Teacher clicks "Delete" button
    ↓
Confirmation dialog appears
    ↓
Teacher confirms
    ↓
Assignment deleted from database
    ↓
Removed from all students' view automatically
```

---

## 💻 Technical Implementation

### **Backend API Endpoints:**

```javascript
// Create assignment (Teacher only)
POST /api/assignments
Body: {
  classId: "class_id",
  title: "Assignment Title",
  description: "Instructions...",
  dueDate: "2025-10-15T23:59:00",
  totalPoints: 100
}

// Get all assignments for a class
GET /api/assignments/class/:classId

// Submit assignment (Student only)
POST /api/assignments/:id/submit
Body: {
  content: "Student's answer...",
  fileUrl: "https://optional-file-url.com"
}

// Delete assignment (Teacher only)
DELETE /api/assignments/:id
```

### **Frontend Pages:**

1. **CreateAssignment.jsx** - Form to create assignment
2. **SubmitAssignment.jsx** - Form to submit assignment
3. **ClassDetails.jsx** - Displays assignment boxes

### **Database Schema:**

```javascript
{
  class: ObjectId,
  title: String,
  description: String,
  dueDate: Date,
  totalPoints: Number,
  createdBy: ObjectId (Teacher),
  submissions: [{
    student: ObjectId,
    submittedAt: Date,
    content: String,
    fileUrl: String,
    grade: Number,
    feedback: String
  }]
}
```

---

## 🎨 UI Components

### **Assignment Box Features:**

1. **Hover Effect:**
   - Shadow increases
   - Border color changes to indigo
   - Cursor changes to pointer

2. **Status Badges:**
   - Green "Submitted" - Student has submitted
   - Red "Overdue" - Past due date, not submitted

3. **Interactive Buttons:**
   - Teacher: "View Submissions" + "Delete"
   - Student: "Submit Assignment" or "View Submission"

4. **Information Display:**
   - Title (bold, large)
   - Description (2-line preview)
   - Due date with calendar icon
   - Points with award icon
   - Submission count (teacher only)

---

## 📋 Step-by-Step Usage

### **Teacher: Create Assignment**

1. **Navigate to Class:**
   - Dashboard → Click on your class

2. **Open Assignments Tab:**
   - Click "Assignments" tab

3. **Create New Assignment:**
   - Click "Create Assignment" button
   - Fill in all fields
   - Click "Create Assignment"

4. **View Created Assignment:**
   - Assignment appears as a box
   - Shows all details
   - Students can now see it

### **Student: Submit Assignment**

1. **Navigate to Class:**
   - Dashboard → Click on enrolled class

2. **Open Assignments Tab:**
   - Click "Assignments" tab
   - See all assignment boxes

3. **Click Assignment Box:**
   - Opens submission page
   - Read instructions carefully

4. **Submit Your Work:**
   - Type your answer
   - Add file URL if needed
   - Click "Submit Assignment"

5. **Confirmation:**
   - Success message appears
   - Box now shows "Submitted" badge

---

## 🔒 Security & Validation

### **Access Control:**
- ✅ Only teachers can create assignments
- ✅ Only teachers can delete assignments
- ✅ Only students in the class can submit
- ✅ Cannot submit after due date
- ✅ Cannot submit twice (shows previous submission)

### **Validation:**
- ✅ All required fields must be filled
- ✅ Due date must be in the future
- ✅ Points must be positive number
- ✅ Content cannot be empty

### **Automatic Features:**
- ✅ Overdue detection (compares with current date)
- ✅ Submission status tracking
- ✅ Automatic badge display
- ✅ Delete cascades to all students

---

## 🎯 Assignment Box States

### **For Teachers:**

| State | Display |
|-------|---------|
| New Assignment | Blue box, no badges |
| Has Submissions | Shows submission count |
| Overdue | No special indicator |

### **For Students:**

| State | Display | Action |
|-------|---------|--------|
| Not Submitted, Not Overdue | Blue box | Click to submit |
| Submitted | Green "Submitted" badge | Click to view |
| Not Submitted, Overdue | Red "Overdue" badge | Cannot submit |

---

## 📊 Example Scenarios

### **Scenario 1: Teacher Creates Assignment**

```
1. Teacher logs in
2. Opens "OOAD" class
3. Clicks "Assignments" tab
4. Clicks "Create Assignment"
5. Fills form:
   - Title: "UML Diagrams"
   - Description: "Create use case and class diagrams"
   - Due: Oct 15, 2025, 11:59 PM
   - Points: 100
6. Clicks "Create Assignment"
7. Assignment box appears
8. All 30 students in class can now see it
```

### **Scenario 2: Student Submits Assignment**

```
1. Student logs in
2. Opens "OOAD" class
3. Clicks "Assignments" tab
4. Sees "UML Diagrams" assignment box
5. Clicks on the box
6. Reads instructions
7. Types answer in text area
8. Clicks "Submit Assignment"
9. Success message appears
10. Returns to class, box shows "Submitted" badge
```

### **Scenario 3: Teacher Deletes Assignment**

```
1. Teacher opens class
2. Goes to "Assignments" tab
3. Finds "Old Assignment" box
4. Clicks "Delete" button
5. Confirms deletion
6. Assignment disappears
7. All students' views updated automatically
8. Submissions are also deleted
```

---

## 🐛 Troubleshooting

### **Assignment Not Appearing:**
- ✅ Check if you're in the correct class
- ✅ Refresh the page
- ✅ Verify backend server is running
- ✅ Check browser console for errors

### **Cannot Submit:**
- ✅ Check if assignment is overdue
- ✅ Verify you haven't already submitted
- ✅ Ensure all required fields are filled
- ✅ Check internet connection

### **Delete Not Working:**
- ✅ Ensure you're logged in as teacher
- ✅ Verify you created the class
- ✅ Check backend logs for errors

---

## ✨ Summary

The assignment system provides:

✅ **Easy Creation** - Simple form for teachers
✅ **Visual Display** - Clickable boxes/cards
✅ **Clear Status** - Badges show submission state
✅ **Automatic Deletion** - Removes for all students
✅ **Overdue Detection** - Prevents late submissions
✅ **User-Friendly** - Intuitive interface
✅ **Secure** - Role-based access control

**The assignment system is fully functional and ready to use!**

---

## 🚀 Quick Start

1. **Start servers** (backend + frontend)
2. **Login as teacher**
3. **Create a class**
4. **Go to Assignments tab**
5. **Click "Create Assignment"**
6. **Fill the form and submit**
7. **Assignment box appears**
8. **Students can now click and submit!**

**Enjoy your complete assignment management system!**
