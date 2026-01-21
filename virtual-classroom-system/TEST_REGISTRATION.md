# Registration Testing Guide

## Issue: Registration Failed Error

### Possible Causes & Solutions

#### 1. **MongoDB Not Running**
**Check if MongoDB is running:**
```powershell
# Check MongoDB service status
Get-Service -Name MongoDB

# Or try to connect
mongo
```

**Solution:** Start MongoDB service or install MongoDB if not installed.

#### 2. **Backend Server Not Running**
**Check if backend is running on port 5000:**
- Open http://localhost:5000/api/health in browser
- Should show: `{"status":"OK","message":"Virtual Classroom API is running"}`

**Solution:** Start the backend server:
```powershell
cd "d:\college\OOAD wind\virtual-classroom-system\server"
npm run dev
```

#### 3. **CORS or Network Issues**
**Check browser console (F12) for errors:**
- Look for CORS errors
- Look for network errors
- Check the actual error message

#### 4. **Database Connection Issues**
**Check server console for:**
- "MongoDB connected successfully" message
- Any connection errors

---

## Step-by-Step Testing

### Step 1: Start MongoDB
```powershell
# Windows - MongoDB should auto-start as service
# Or manually start:
net start MongoDB
```

### Step 2: Start Backend Server
```powershell
cd "d:\college\OOAD wind\virtual-classroom-system\server"
npm run dev
```

**Expected output:**
```
Server running on port 5000
MongoDB connected successfully
```

### Step 3: Start Frontend
```powershell
cd "d:\college\OOAD wind\virtual-classroom-system\client"
npm run dev
```

**Expected output:**
```
VITE ready in XXX ms
Local: http://localhost:3000
```

### Step 4: Test Registration

1. Open http://localhost:3000
2. Click "Student Login"
3. Click "Register here"
4. Fill in the form:
   - First Name: Test
   - Last Name: Student
   - Email: test@student.com
   - Password: test123
   - Confirm Password: test123
5. Click "Create Account"

### Step 5: Check for Errors

**In Backend Console:**
- Look for "Registration attempt:" log
- Look for any error messages
- Check if "User created successfully" appears

**In Browser Console (F12):**
- Check Network tab for the POST request to `/api/auth/register`
- Look at the response status and data
- Check Console tab for any JavaScript errors

---

## Common Error Messages & Fixes

### "Registration failed. Please try again"
- **Cause:** Generic error, need to check backend logs
- **Fix:** Look at backend console for detailed error

### "User already exists with this email"
- **Cause:** Email already registered
- **Fix:** Use a different email or login instead

### "Network Error" or "Failed to fetch"
- **Cause:** Backend server not running or CORS issue
- **Fix:** Ensure backend is running on port 5000

### "Passwords do not match"
- **Cause:** Password and Confirm Password don't match
- **Fix:** Type the same password in both fields

### "Password must be at least 6 characters"
- **Cause:** Password too short
- **Fix:** Use a password with 6+ characters

---

## Manual API Test

Test the registration endpoint directly using PowerShell:

```powershell
$body = @{
    email = "test@student.com"
    password = "test123"
    firstName = "Test"
    lastName = "Student"
    role = "student"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:5000/api/auth/register" -Method Post -Body $body -ContentType "application/json"
```

**Expected Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "...",
    "email": "test@student.com",
    "firstName": "Test",
    "lastName": "Student",
    "role": "student"
  }
}
```

---

## Quick Checklist

- [ ] MongoDB is installed and running
- [ ] Backend server is running (port 5000)
- [ ] Frontend server is running (port 3000)
- [ ] No CORS errors in browser console
- [ ] Backend shows "MongoDB connected successfully"
- [ ] Using a unique email address
- [ ] Password is at least 6 characters
- [ ] Password and Confirm Password match

---

## If Still Not Working

1. **Restart everything:**
   - Stop backend (Ctrl+C)
   - Stop frontend (Ctrl+C)
   - Restart MongoDB service
   - Start backend again
   - Start frontend again

2. **Clear browser cache:**
   - Press Ctrl+Shift+Delete
   - Clear cached images and files
   - Reload the page

3. **Check the actual error:**
   - Open browser DevTools (F12)
   - Go to Network tab
   - Try to register
   - Click on the failed request
   - Check the Response tab for error details

4. **Check backend logs:**
   - Look at the terminal where backend is running
   - Check for detailed error messages
   - Share the error message for further help
