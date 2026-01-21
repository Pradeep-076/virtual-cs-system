# Registration Guide - Virtual Classroom System

## Overview
The Virtual Classroom System now supports user registration for both students and teachers.

## Registration Pages

### Student Registration
- **URL**: http://localhost:3000/student/register
- **Access**: Click "Register here" link on Student Login page

### Teacher Registration
- **URL**: http://localhost:3000/teacher/register
- **Access**: Click "Register here" link on Teacher Login page

## Registration Fields

### Student Registration Form
**Required Fields:**
- First Name
- Last Name
- Email Address
- Password (minimum 6 characters)
- Confirm Password

**Optional Fields:**
- Student ID
- Department

### Teacher Registration Form
**Required Fields:**
- First Name
- Last Name
- Email Address
- Password (minimum 6 characters)
- Confirm Password

**Optional Fields:**
- Teacher ID
- Department

## How to Register

### For Students:
1. Go to http://localhost:3000
2. Click "Student Login" button
3. Click "Register here" link at the bottom
4. Fill in the registration form
5. Click "Create Account"
6. You'll be automatically logged in and redirected to the Student Dashboard

### For Teachers:
1. Go to http://localhost:3000
2. Click "Teacher Login" button
3. Click "Register here" link at the bottom
4. Fill in the registration form
5. Click "Create Account"
6. You'll be automatically logged in and redirected to the Teacher Dashboard

## Navigation Between Pages

From any page, you can easily navigate:
- **Student Login** ↔ **Student Register**
- **Teacher Login** ↔ **Teacher Register**
- **Student pages** ↔ **Teacher pages**
- Any page → **Home** (click logo)

## Features

### Security
- ✅ Password hashing with bcrypt
- ✅ Password confirmation validation
- ✅ Minimum password length requirement (6 characters)
- ✅ Email format validation
- ✅ Unique email per user
- ✅ JWT token generation upon successful registration

### User Experience
- ✅ Real-time error messages
- ✅ Form validation
- ✅ Loading states during submission
- ✅ Automatic login after registration
- ✅ Responsive design for all devices
- ✅ Beautiful gradient backgrounds
- ✅ Clear navigation between login and registration

### API Integration
- ✅ POST `/api/auth/register` endpoint
- ✅ Automatic token storage in localStorage
- ✅ User data storage in localStorage
- ✅ Role-based registration (student/teacher)

## Testing Registration

### Test Student Registration:
```
First Name: John
Last Name: Doe
Email: john.doe@student.com
Student ID: STU001
Department: Computer Science
Password: student123
Confirm Password: student123
```

### Test Teacher Registration:
```
First Name: Jane
Last Name: Smith
Email: jane.smith@teacher.com
Teacher ID: TCH001
Department: Computer Science
Password: teacher123
Confirm Password: teacher123
```

## Error Handling

The system handles various errors:
- **Passwords don't match**: Shows error message
- **Password too short**: Requires minimum 6 characters
- **Email already exists**: Shows "User already exists" error
- **Invalid email format**: Browser validation
- **Server errors**: Shows generic error message

## Database Schema

When a user registers, the following data is stored in MongoDB:

```javascript
{
  email: "user@example.com",
  password: "hashed_password",
  role: "student" or "teacher",
  firstName: "John",
  lastName: "Doe",
  studentId: "STU001" (optional),
  teacherId: "TCH001" (optional),
  department: "Computer Science" (optional),
  isActive: true,
  createdAt: Date
}
```

## After Registration

Once registered, users can:
1. **Students**:
   - View upcoming classes
   - Access assignments
   - Join live lectures
   - Chat with teachers
   - Download study materials

2. **Teachers**:
   - Create and manage classes
   - Upload materials
   - Create assignments
   - Start live lectures
   - Manage students
   - Track attendance

## Troubleshooting

### "User already exists" error
- The email is already registered
- Try logging in instead
- Use a different email address

### "Passwords do not match" error
- Make sure both password fields are identical
- Check for extra spaces

### Registration button not working
- Ensure all required fields are filled
- Check that password is at least 6 characters
- Verify email format is correct

### Can't access dashboard after registration
- Check browser console for errors
- Verify backend server is running
- Check MongoDB connection

## Next Steps

After successful registration:
1. Explore your dashboard
2. Update your profile (future feature)
3. Start using the platform features
4. For students: Join classes and view assignments
5. For teachers: Create classes and upload materials

---

**Note**: The registration feature is fully functional and integrated with the authentication system. Users are automatically logged in after successful registration.
