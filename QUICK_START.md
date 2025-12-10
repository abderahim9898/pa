# HRFlow - Quick Start Guide

Get your HR management system up and running in 5 minutes!

## 🚀 Quick Start (5 Minutes)

### Step 1: Install Dependencies
```bash
pnpm install
# or npm install
```

### Step 2: Start Development Server
```bash
pnpm dev
# or npm run dev
```

The app will open at `http://localhost:5173`

### Step 3: Login with Demo Account
- **Email:** admin@example.com
- **Password:** password123
- Or click "Demo Login" on the login page

### Step 4: Explore the Features

#### Dashboard
- View overview statistics
- Quick actions to access main features
- Recent uploads and upcoming tasks

#### Employees Page
- View all employees in a searchable table
- Add new employees
- Edit employee details
- Delete employees
- View employee statistics

#### Attendance Page
- Download CSV template
- Upload attendance records
- View daily attendance by date
- System automatically calculates hours and overtime

---

## 📋 Features Overview

### ✅ Currently Available

1. **Modern Landing Page**
   - Responsive design
   - Feature showcase
   - Call-to-action buttons

2. **Professional Dashboard**
   - Key statistics
   - Quick action buttons
   - Recent activity
   - Upcoming tasks

3. **Employee Management**
   - Add/edit/delete employees
   - Search functionality
   - Employee statistics
   - Department tracking

4. **Attendance Management**
   - CSV upload with validation
   - Automatic hour calculations
   - Overtime tracking
   - Date-based filtering
   - CSV template download

5. **Professional UI/UX**
   - Responsive design (mobile, tablet, desktop)
   - Dark sidebar navigation
   - Modern color scheme
   - Accessible components

### 🔜 Coming Soon

- Firebase Firestore integration
- Payroll processing
- PDF payslip generation (Bulletin de Paie)
- Advanced analytics & reports
- Email notifications
- Two-factor authentication
- Advanced access controls

---

## 🔐 Firebase Integration (Optional)

To connect your Firebase project:

1. Follow the [Firebase Setup Guide](./FIREBASE_SETUP.md)
2. Add your Firebase credentials to `.env.local`
3. All data will be saved to Firestore

For now, the app works with mock data locally.

---

## 📱 Responsive Design

The app works perfectly on:
- 📱 Mobile phones (320px+)
- 📱 Tablets (768px+)  
- 💻 Desktop (1024px+)

Try resizing your browser to see it adapt!

---

## 🗂️ Project Files

### Key Pages
- `client/pages/Index.tsx` - Landing page
- `client/pages/Login.tsx` - Login page
- `client/pages/Dashboard.tsx` - Main dashboard
- `client/pages/Employees.tsx` - Employee management
- `client/pages/Attendance.tsx` - Attendance tracking

### Key Components
- `client/components/Layout.tsx` - Main layout with sidebar
- `client/lib/firebase.ts` - Firebase configuration
- `shared/api.ts` - Type definitions

---

## 📊 Sample Data

The app comes with mock data for testing:

### Sample Employees
- **Jean Dupont** (EMP001) - Engineering - $3,500/month
- **Marie Martin** (EMP002) - HR - $2,800/month

### Sample Attendance
- Daily attendance records with various time entries
- Automatic hour and overtime calculations

---

## 💡 Tips & Tricks

### Adding Employees
1. Go to Employees page
2. Click "Add Employee" button
3. Fill in the form
4. Click "Add Employee"

### Uploading Attendance
1. Go to Attendance page
2. Click "Download Template" to get the CSV format
3. Fill in your attendance data
4. Click "Upload CSV"
5. Select a date to view records

### Search
- Use the search box on Employees page
- Search by name, email, or employee ID

---

## 🐛 Troubleshooting

### App won't start
```bash
# Clear node_modules and reinstall
rm -rf node_modules pnpm-lock.yaml
pnpm install
pnpm dev
```

### Port already in use
The dev server runs on port 5173. If it's in use:
```bash
# Try a different port
pnpm dev -- --port 3000
```

### Styles not loading
- Clear browser cache (Ctrl+Shift+Delete or Cmd+Shift+Delete)
- Restart dev server

---

## 📚 Next Steps

### 1. Connect Firebase (Optional but Recommended)
- Follow [Firebase Setup Guide](./FIREBASE_SETUP.md)
- Save employee and attendance data to Firestore
- Enable cloud authentication

### 2. Customize
- Change colors in `client/global.css`
- Modify company name in components
- Add your logo

### 3. Deploy
- Build: `pnpm build`
- Deploy to Firebase Hosting, Netlify, or Vercel

---

## 📞 Need Help?

### Check Documentation
- [Full README](./README.md) - Complete documentation
- [Firebase Setup](./FIREBASE_SETUP.md) - Firebase configuration
- Code comments throughout the project

### Common Questions

**Q: How do I add more employees?**
A: Go to Employees page → Click "Add Employee" → Fill form → Submit

**Q: How do I upload attendance?**
A: Go to Attendance page → Click "Upload CSV" → Select file → Confirm

**Q: How do I generate payslips?**
A: Payroll feature is coming soon. Check the Payroll page for updates.

**Q: Can I use this without Firebase?**
A: Yes! The app works with mock data. Add Firebase when ready.

**Q: Is this mobile-friendly?**
A: Yes! Fully responsive. Try on your phone.

---

## 🎯 Project Status

### What's Complete ✅
- Landing page with feature showcase
- Login/demo authentication
- Dashboard with statistics
- Employee management (add/edit/delete)
- CSV attendance upload with calculations
- Professional, responsive UI
- Modern dark-themed navigation

### What's Next 🚧
- Firebase integration
- Payroll processing
- PDF generation
- Advanced reports
- Email integration

---

## 🚀 Deploy to Production

### Firebase Hosting
```bash
pnpm build
firebase deploy
```

### Netlify
```bash
pnpm build
netlify deploy --prod
```

### Vercel
```bash
pnpm build
vercel --prod
```

---

**Happy HR Managing! 🎉**

For more info, see [README.md](./README.md)
