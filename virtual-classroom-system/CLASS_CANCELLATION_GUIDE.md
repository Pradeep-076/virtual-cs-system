# Class Cancellation Feature - Complete Guide

## 🚫 Teacher Can Cancel Classes with Time Restrictions

Teachers can now cancel classes, but with important time-based restrictions to protect students.

---

## ✅ Features Implemented

### **Backend:**
- ✅ Class cancellation model fields
- ✅ Cancel class API endpoint
- ✅ Reactivate class API endpoint
- ✅ Time-based cancellation restrictions
- ✅ Cancellation deadline enforcement

### **Frontend:**
- ✅ Cancel Class button
- ✅ Cancellation dialog with reason
- ✅ Reactivate Class button
- ✅ Cancelled class banner
- ✅ Visual indicators

---

## 🎯 How It Works

### **Cancellation Rules:**

1. **Cannot Cancel if Less Than 2 Hours Before Start:**
   - If class starts at 2:00 PM
   - Cannot cancel after 12:00 PM (noon)
   - Protects students from last-minute cancellations

2. **Custom Cancellation Deadline:**
   - Can set a specific deadline when creating class
   - Cannot cancel after deadline passes
   - Example: Set deadline to 24 hours before class

3. **Must Provide Reason:**
   - Teacher must enter cancellation reason
   - Reason is stored and shown to students
   - Helps with transparency

---

## 📊 Database Schema

### **Class Model Updates:**

```javascript
{
  isCancelled: Boolean,           // Is class cancelled?
  cancelledAt: Date,              // When was it cancelled?
  cancelledBy: ObjectId,          // Who cancelled it?
  cancellationReason: String,     // Why was it cancelled?
  cancellationDeadline: Date,     // Deadline to cancel
  isActive: Boolean               // Set to false when cancelled
}
```

---

## 🔧 API Endpoints

### **1. Cancel Class:**

```
POST /api/classes/:id/cancel
```

**Request Body:**
```json
{
  "reason": "Teacher is sick"
}
```

**Success Response:**
```json
{
  "message": "Class cancelled successfully",
  "class": { ... }
}
```

**Error Responses:**

**Too Close to Start Time:**
```json
{
  "message": "Cannot cancel class less than 2 hours before start time.",
  "startDate": "2025-10-11T14:00:00Z"
}
```

**Deadline Passed:**
```json
{
  "message": "Cannot cancel class. Cancellation deadline has passed.",
  "deadline": "2025-10-10T12:00:00Z"
}
```

**Already Cancelled:**
```json
{
  "message": "Class is already cancelled"
}
```

### **2. Reactivate Class:**

```
POST /api/classes/:id/reactivate
```

**Success Response:**
```json
{
  "message": "Class reactivated successfully",
  "class": { ... }
}
```

---

## 🎨 User Interface

### **Teacher View - Active Class:**

```
┌─────────────────────────────────────────────────────┐
│  [← Back]  OOAD Class                               │
│            Software Engineering                      │
│                                                     │
│  Class Code: ABC123                                 │
│  Mon 10:00 AM - 12:00 PM                           │
│                                                     │
│  [Start Live Class] [Cancel Class]                  │
└─────────────────────────────────────────────────────┘
```

### **Teacher View - Cancelled Class:**

```
┌─────────────────────────────────────────────────────┐
│  [← Back]  OOAD Class                               │
│            Software Engineering                      │
│                                                     │
│  Class Code: ABC123                                 │
│  Mon 10:00 AM - 12:00 PM                           │
│                                                     │
│  [Reactivate Class]                                 │
│                                                     │
│  ┌───────────────────────────────────────────────┐ │
│  │ ⚠️ This class has been cancelled              │ │
│  │ Reason: Teacher is sick                       │ │
│  └───────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────┘
```

### **Cancellation Dialog:**

```
┌─────────────────────────────────────────┐
│  Cancel Class                           │
│                                         │
│  Please provide a reason for            │
│  cancelling this class. Students        │
│  will be notified.                      │
│                                         │
│  Note: Classes cannot be cancelled      │
│  less than 2 hours before start time.   │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │ Enter cancellation reason...    │   │
│  │                                 │   │
│  │                                 │   │
│  └─────────────────────────────────┘   │
│                                         │
│  [Cancel]  [Confirm Cancellation]       │
└─────────────────────────────────────────┘
```

---

## 🔄 Complete Flow

### **Cancelling a Class:**

```
Teacher Opens Class Details
    ↓
Clicks "Cancel Class" Button
    ↓
Dialog Appears
    ↓
Teacher Enters Reason
    ↓
Clicks "Confirm Cancellation"
    ↓
Backend Checks:
  - Is already cancelled? → Error
  - Is deadline passed? → Error
  - Is < 2 hours before start? → Error
    ↓
All Checks Pass
    ↓
Class Marked as Cancelled
  - isCancelled = true
  - cancelledAt = now
  - cancelledBy = teacher ID
  - cancellationReason = reason
  - isActive = false
    ↓
Success Message
    ↓
Page Refreshes
    ↓
Shows "Reactivate Class" Button
    ↓
Red Banner Shows Cancellation
```

### **Reactivating a Class:**

```
Teacher Clicks "Reactivate Class"
    ↓
Confirmation Dialog
    ↓
Teacher Confirms
    ↓
Backend Updates:
  - isCancelled = false
  - cancelledAt = null
  - cancelledBy = null
  - cancellationReason = null
  - isActive = true
    ↓
Success Message
    ↓
Page Refreshes
    ↓
Shows Normal Buttons
    ↓
Banner Disappears
```

---

## ⏰ Time-Based Restrictions

### **Example Scenarios:**

**Scenario 1: Class at 2:00 PM**
- Current Time: 10:00 AM
- Can Cancel? ✅ YES (4 hours before)
- Reason: More than 2 hours before start

**Scenario 2: Class at 2:00 PM**
- Current Time: 12:30 PM
- Can Cancel? ❌ NO (1.5 hours before)
- Error: "Cannot cancel less than 2 hours before start"

**Scenario 3: Class at 2:00 PM**
- Current Time: 3:00 PM
- Can Cancel? ✅ YES (class already passed)
- Reason: Can cancel past classes

**Scenario 4: Custom Deadline**
- Deadline: 24 hours before class
- Class: Tomorrow at 2:00 PM
- Current Time: Today 3:00 PM
- Can Cancel? ❌ NO (deadline passed)
- Error: "Cancellation deadline has passed"

---

## 📋 Backend Validation Logic

### **Cancel Class Endpoint:**

```javascript
// Check if already cancelled
if (classData.isCancelled) {
  return error: "Class is already cancelled"
}

// Check custom deadline
if (classData.cancellationDeadline) {
  if (now > deadline) {
    return error: "Cancellation deadline has passed"
  }
}

// Check 2-hour rule
if (classData.startDate) {
  const hoursUntilStart = (startDate - now) / (1000 * 60 * 60);
  
  if (hoursUntilStart < 2 && hoursUntilStart > 0) {
    return error: "Cannot cancel less than 2 hours before start"
  }
}

// All checks passed - cancel the class
classData.isCancelled = true;
classData.cancelledAt = new Date();
classData.cancelledBy = teacherId;
classData.cancellationReason = reason;
classData.isActive = false;
```

---

## 🎯 Use Cases

### **Valid Cancellations:**

1. **Teacher Sick:**
   - Reason: "Teacher is sick"
   - Time: 1 day before class
   - Result: ✅ Cancelled successfully

2. **Emergency:**
   - Reason: "Family emergency"
   - Time: 5 hours before class
   - Result: ✅ Cancelled successfully

3. **Holiday:**
   - Reason: "Public holiday"
   - Time: 1 week before class
   - Result: ✅ Cancelled successfully

### **Invalid Cancellations:**

1. **Too Late:**
   - Time: 1 hour before class
   - Result: ❌ Error - Less than 2 hours

2. **Deadline Passed:**
   - Custom deadline: 48 hours before
   - Time: 24 hours before
   - Result: ❌ Error - Deadline passed

3. **Already Cancelled:**
   - Class already cancelled
   - Result: ❌ Error - Already cancelled

---

## 🔔 Student Notifications

### **When Class is Cancelled:**

**Students See:**
- Red banner on class details page
- "This class has been cancelled"
- Cancellation reason displayed
- Cannot join live class
- All features disabled

**Future Enhancement:**
- Email notification to all students
- Push notification
- SMS alert
- Calendar update

---

## ✨ Key Features

### **Protection for Students:**
- ✅ Cannot cancel last minute (< 2 hours)
- ✅ Must provide reason
- ✅ Reason is visible to students
- ✅ Can set custom deadlines

### **Flexibility for Teachers:**
- ✅ Can cancel with valid reason
- ✅ Can reactivate if needed
- ✅ Clear error messages
- ✅ Easy to use interface

### **Transparency:**
- ✅ Cancellation time recorded
- ✅ Who cancelled is tracked
- ✅ Reason is stored
- ✅ Students can see reason

---

## 📊 Summary

### **What Teachers Can Do:**

✅ **Cancel Class** - With reason, if allowed
✅ **Reactivate Class** - Undo cancellation
✅ **See Status** - Visual indicators
✅ **Provide Reason** - Required field

### **Restrictions:**

❌ **Cannot cancel < 2 hours before start**
❌ **Cannot cancel after custom deadline**
❌ **Cannot cancel already cancelled class**
❌ **Must provide cancellation reason**

### **What Students See:**

📢 **Cancelled Banner** - Red notification
📝 **Cancellation Reason** - Why it was cancelled
🚫 **Disabled Features** - Cannot join class
✅ **Reactivation** - If teacher reactivates

---

## 🚀 Testing Scenarios

### **Test 1: Normal Cancellation**
1. Create class for tomorrow
2. Click "Cancel Class"
3. Enter reason
4. Confirm
5. ✅ Should succeed

### **Test 2: Too Late**
1. Create class in 1 hour
2. Click "Cancel Class"
3. Enter reason
4. Confirm
5. ❌ Should fail with error

### **Test 3: Reactivation**
1. Cancel a class
2. Click "Reactivate Class"
3. Confirm
4. ✅ Should reactivate

### **Test 4: Already Cancelled**
1. Cancel a class
2. Try to cancel again
3. ❌ Should fail with error

---

**Teachers can now cancel classes with proper time restrictions to protect students from last-minute cancellations!** 🎉

**The system enforces a 2-hour minimum notice period and allows custom cancellation deadlines!** ⏰✅
