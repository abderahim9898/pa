# Firebase Database Seeding Guide

This guide explains how to seed demo data into your Firebase database for the HRFlow HR Management System.

## Prerequisites

- Firebase is configured and running
- Your app is running (`npm run dev`)
- You have access to the application in your browser

## Method 1: Automatic Seeding via Browser Console (Recommended)

This is the easiest way to seed your database:

### Steps:

1. **Start the development server:**
   ```bash
   npm run dev
   ```

2. **Open the application** in your browser (usually http://localhost:8080)

3. **Open the browser console:**
   - Press `F12` or `Ctrl+Shift+I` (Windows/Linux)
   - Or `Cmd+Option+I` (Mac)
   - Go to the "Console" tab

4. **Run the seeding command:**
   ```javascript
   window.seedHRFlowDatabase()
   ```

5. **Wait for completion:**
   - You'll see log messages as data is being created
   - The page will automatically reload when finished
   - Check the console for `✓ Database seeding completed successfully!`

## Demo Data Included

The seeding script creates the following demo data:

### Employees (4 records)
- **Jean Dupont** (EMP001) - Senior Software Engineer in Engineering
- **Marie Martin** (EMP002) - HR Manager in HR
- **Pierre Bernard** (EMP003) - Marketing Manager in Marketing
- **Sophie Leclerc** (EMP004) - Sales Representative in Sales

### Contracts (4 records)
- One contract per employee with various contract types (CDI, CDD)
- Includes salary, position, department, and status information

### Advances (4 records)
- Salary advance requests with different statuses (pending, approved)
- Includes deduction schedules and reasons

### Attendance Records (80 records)
- 20 days of attendance records for all 4 employees
- Includes entry/exit times, breaks, and overtime information

### Payroll Records (2 records)
- January 2024 payroll for first two employees
- Includes salary, overtime, bonuses, and deductions

## Features After Seeding

Once the database is seeded, you can:

### Employees Page
- View all 4 employees with their full information
- Upload Excel files with new employees
- Search and filter employees
- Edit or delete employee records
- View employee statistics

### Contracts Page
- View all employee contracts
- Create new contracts
- Edit or delete existing contracts
- Track contract status (active, terminated, suspended)

### Advances Page
- View all salary advance requests
- Create new advance requests
- Track advance status (pending, approved, rejected, completed)
- View monthly deduction schedules

### Attendance Page
- View attendance records
- Filter by employee or date
- Track overtime hours

### Payroll Page
- View payroll records
- Calculate net salary with deductions

## Troubleshooting

### Command not found
- Make sure your app is running (`npm run dev`)
- Check that the page has fully loaded
- Refresh the page and try again
- Check the browser console for any error messages

### Permission denied errors
- Verify your Firestore Security Rules allow writes
- Check that you're authenticated
- Ensure your Firebase project has the correct permissions

### Data not appearing
- Refresh the page after seeding completes
- Check the browser console for success messages
- Verify the collections exist in Firebase Console
- Check Firestore Security Rules

### Want to reseed?
- Delete the collections in Firebase Console first
- Or add logic to delete existing data before seeding
- Then run the seeding command again

## Firebase Collections Structure

After seeding, you'll have the following collections in Firestore:

### employees
- Full employee information including CIN, address, etc.
- Automatically synced with the Employees page

### contracts
- Employee contract information
- Linked to employees by employeeId

### advances
- Salary advance requests
- Includes approval status and deduction schedule

### attendance
- Daily attendance records
- Includes entry/exit times and overtime

### payroll
- Monthly payroll records
- Includes salary calculations and deductions

## Manual Seeding Alternative

If you prefer to seed data manually:

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select your project
3. Go to Firestore Database
4. Create collections manually:
   - employees
   - contracts
   - advances
   - attendance
   - payroll
5. Add documents with the structure defined in `shared/api.ts`

## Next Steps

After seeding:

1. **Explore the pages:**
   - Visit each page to see the demo data
   - Test filtering and searching
   - Try creating new records

2. **Integrate with your backend:**
   - Update API endpoints to use Firebase
   - Set up authentication if needed
   - Configure Firestore security rules

3. **Customize data:**
   - Edit `client/lib/seed-data.ts` to add your own demo data
   - Modify employee names, departments, salaries, etc.
   - Add more records as needed

## Need Help?

- Check `FIREBASE_SETUP.md` for initial Firebase configuration
- Review `AGENTS.md` for project structure
- Check browser console for detailed error messages
- Verify Firebase connection in `client/lib/firebase.ts`
