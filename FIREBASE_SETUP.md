# Firebase Setup Guide

This guide will help you set up Firebase for the HRFlow application.

## Prerequisites

- A Google account
- Node.js and npm/pnpm installed

## Step 1: Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click "Add Project"
3. Enter your project name (e.g., "HRFlow")
4. Disable Google Analytics (optional)
5. Click "Create project"
6. Wait for the project to be created

## Step 2: Add a Web App

1. In the Firebase Console, click the Web icon (</>) to add a web app
2. Enter your app name
3. Check "Also set up Firebase Hosting" (optional)
4. Click "Register app"
5. Copy the Firebase configuration (you'll need these keys)

## Step 3: Configure Environment Variables

Create a `.env.local` file in the root of your project with the following:

```env
VITE_FIREBASE_API_KEY=YOUR_API_KEY
VITE_FIREBASE_AUTH_DOMAIN=YOUR_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID=YOUR_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET=YOUR_STORAGE_BUCKET
VITE_FIREBASE_MESSAGING_SENDER_ID=YOUR_MESSAGING_SENDER_ID
VITE_FIREBASE_APP_ID=YOUR_APP_ID
```

Replace the values with your Firebase credentials from Step 2.

## Step 4: Enable Firestore Database

1. In the Firebase Console, go to "Firestore Database"
2. Click "Create Database"
3. Choose "Start in test mode" (for development)
4. Select a location for your database
5. Click "Create"

## Step 5: Enable Authentication

1. In the Firebase Console, go to "Authentication"
2. Click "Get Started"
3. Enable "Email/Password" authentication
4. Click "Save"

## Step 6: Create Firestore Collections

The app uses the following Firestore collections:

### 1. `employees` Collection

Fields:
- `id` (string) - Document ID
- `matricule` (string) - Employee ID
- `fullName` (string)
- `email` (string)
- `phone` (string)
- `department` (string)
- `contractType` (string) - CDI, CDD, Stage, Freelance
- `dailySalary` (number)
- `monthlySalary` (number)
- `startDate` (string) - ISO date format
- `endDate` (string, optional)
- `benefits` (array)
- `deductions` (array)
- `status` (string) - active, inactive, on-leave
- `createdAt` (timestamp)
- `updatedAt` (timestamp)

### 2. `attendance` Collection

Fields:
- `id` (string) - Document ID
- `employeeId` (string) - Reference to employee
- `date` (string) - ISO date format
- `entryTime` (string) - HH:mm format
- `exitTime` (string) - HH:mm format
- `breaks` (number) - Minutes
- `totalHours` (number)
- `overtime` (number)
- `status` (string) - present, absent, late, half-day
- `notes` (string, optional)
- `createdAt` (timestamp)
- `updatedAt` (timestamp)

### 3. `payroll` Collection

Fields:
- `id` (string) - Document ID
- `employeeId` (string) - Reference to employee
- `periodStart` (string) - ISO date format
- `periodEnd` (string) - ISO date format
- `baseSalary` (number)
- `overtime` (number)
- `overtimeAmount` (number)
- `bonuses` (number)
- `deductions` (number)
- `netSalary` (number)
- `status` (string) - draft, approved, paid
- `pdfUrl` (string, optional)
- `createdAt` (timestamp)
- `updatedAt` (timestamp)

### 4. `users` Collection

Fields:
- `id` (string) - Document ID (Firebase Auth UID)
- `email` (string)
- `displayName` (string)
- `role` (string) - admin, user
- `createdAt` (timestamp)
- `updatedAt` (timestamp)

## Step 7: Set Firestore Security Rules

Go to "Firestore Database" > "Rules" and replace with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
    
    // Admin-only collections
    match /users/{document=**} {
      allow read: if request.auth != null;
      allow write: if request.auth.uid == resource.data.id || 
                      get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
  }
}
```

## Step 8: Install Dependencies

```bash
npm install firebase
# or
pnpm add firebase
```

## Step 9: Verify Configuration

The app should now be connected to Firebase. You can test this by:

1. Running `npm run dev` or `pnpm dev`
2. Going to the login page
3. Trying to create a new account or login

## Sample Data

To add sample data for testing:

1. Go to Firestore Console
2. For each collection, click "Add collection"
3. Add documents with the structure described above

Or use the admin SDK to seed data programmatically.

## Troubleshooting

### "Firebase config is not defined"
- Make sure your `.env.local` file has the correct variables
- Restart your dev server after adding/updating environment variables

### "Permission denied" errors
- Check your Firestore Security Rules
- Make sure you're authenticated
- Verify your user has the correct role

### CSV upload not working
- Check that Firebase Storage is enabled
- Verify the upload endpoint is configured correctly

## Next Steps

1. Implement Firebase Authentication in the Login component
2. Connect the Employee Management page to Firestore
3. Implement CSV parsing and Firestore uploads for Attendance
4. Add PDF generation for payslips using a library like pdfkit or puppeteer

For more information, see the main README.md file.
