# Auto-Archive Feature Documentation

## Overview
The Virtual Classroom System now includes an automatic class archiving feature that manages class lifecycle based on end dates.

## How It Works

### 1. **Class Creation with End Date**
- Teachers must specify an **End Date** when creating a class
- Optional **Start Date** can also be set
- The system validates that end date is after start date

### 2. **Automatic Archiving**
- Classes are automatically archived when their **End Date** passes
- Archiving happens automatically when:
  - Teachers view their dashboard
  - Students view their dashboard
  - Any class list is fetched

### 3. **Archived Classes Behavior**
- **Hidden from dashboards**: Archived classes don't appear in teacher or student class lists
- **Data preserved**: All class data (messages, files, assignments) remains in the database
- **Cannot be accessed**: Students and teachers cannot access archived classes
- **Timestamp recorded**: Archive date/time is saved

## Database Schema Changes

### Class Model Updates
```javascript
{
  schedule: String,           // Changed from object to string
  startDate: Date,            // NEW: Class start date
  endDate: Date,              // NEW: Class end date (required)
  isActive: Boolean,          // Existing: Manual active/inactive toggle
  isArchived: Boolean,        // NEW: Auto-archive flag
  archivedAt: Date           // NEW: When class was archived
}
```

## API Changes

### Create Class Endpoint
**POST /api/classes**

New required field:
- `endDate` (Date, required): When the class should be archived

New optional field:
- `startDate` (Date, optional): When the class begins

### Get Classes Endpoints
**GET /api/classes/teacher** and **GET /api/classes/student**

- Now filters out archived classes (`isArchived: false`)
- Runs auto-archive check before returning results

## Frontend Changes

### Teacher Dashboard - Create Class Modal
New fields added:
1. **Start Date** (optional)
   - Date picker
   - Sets the beginning of the class

2. **End Date** (required)
   - Date picker
   - Minimum value: Start date or today
   - Helper text: "Class will be auto-archived after this date"

### User Experience
- Teachers see only active (non-archived) classes
- Students see only active (non-archived) classes
- No manual intervention needed for archiving

## Benefits

### For Teachers
✅ Automatic cleanup of old classes
✅ Dashboard stays organized
✅ No manual archiving needed
✅ Historical data preserved

### For Students
✅ Only see current/active classes
✅ No confusion with old classes
✅ Cleaner dashboard experience

### For System
✅ Automatic lifecycle management
✅ Data preservation
✅ Scalable solution
✅ No scheduled jobs needed (runs on-demand)

## Future Enhancements

### Possible Additions
1. **Permanent Deletion**: Auto-delete archived classes after X days (e.g., 90 days)
2. **Archive View**: Allow viewing archived classes (read-only)
3. **Restore Feature**: Unarchive classes if needed
4. **Email Notifications**: Notify before class is archived
5. **Extended Classes**: Allow teachers to extend end date
6. **Recurring Classes**: Support for semester-based recurring classes

## Technical Implementation

### Auto-Archive Function
```javascript
const autoArchiveClasses = async () => {
  const now = new Date();
  await Class.updateMany(
    { 
      endDate: { $lt: now },
      isArchived: false 
    },
    { 
      isArchived: true,
      archivedAt: now
    }
  );
};
```

### Execution Points
- Called before fetching teacher classes
- Called before fetching student classes
- Runs on every dashboard load
- Minimal performance impact (indexed query)

## Testing

### Test Scenarios
1. ✅ Create class with end date in future → Class appears in dashboard
2. ✅ Create class with end date in past → Class auto-archived immediately
3. ✅ Wait for end date to pass → Class disappears from dashboard
4. ✅ Try to access archived class → Access denied
5. ✅ Check database → Archived class data still exists

### Test Data
```javascript
// Create a class that expires in 1 minute (for testing)
{
  title: "Test Class",
  subject: "Testing",
  endDate: new Date(Date.now() + 60000) // 1 minute from now
}
```

## Migration Notes

### Existing Classes
- Classes without `endDate` will remain active indefinitely
- Recommend setting end dates for all existing classes
- Can be done via database update or admin interface

### Database Migration Script (if needed)
```javascript
// Set end date for all existing classes (e.g., 6 months from creation)
db.classes.updateMany(
  { endDate: { $exists: false } },
  { 
    $set: { 
      endDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000) // 180 days
    } 
  }
);
```

## Configuration

### Customizable Settings (Future)
- Archive delay: Days after end date before archiving
- Permanent deletion: Days after archiving before deletion
- Notification timing: Days before end date to notify users
- Grace period: Extra days after end date before archiving

## Conclusion

The auto-archive feature provides automatic lifecycle management for classes, keeping the system organized while preserving historical data. It requires minimal configuration and runs efficiently on-demand.
