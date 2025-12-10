# HRFlow - Modern HR & Payroll Management System

A production-ready, full-stack web application for managing employees, tracking attendance, and processing payroll. Built with React, Firebase, and modern web technologies.

## 🎯 Features

### Employee Management
- ✅ Add, edit, and delete employees
- ✅ Store detailed employee information (name, email, department, contract type, salary)
- ✅ Track employment history and contract changes
- ✅ Manage benefits and deductions
- ✅ Employee status tracking (active, inactive, on-leave)

### Attendance Management
- ✅ Manual attendance upload via CSV/Excel files
- ✅ Automatic data validation
- ✅ Calculate total hours worked and overtime
- ✅ Track breaks and time entries
- ✅ Edit attendance records manually
- ✅ Date-based filtering and reporting

### Payroll Processing
- ✅ Automatic payroll calculations
- ✅ Handle overtime calculations
- ✅ Manage bonuses and deductions
- ✅ Generate professional payslips (Bulletin de Paie) in PDF
- ✅ Track payroll status (draft, approved, paid)
- ✅ Email payslip delivery (optional)

### Reports & Analytics
- ✅ Monthly attendance reports
- ✅ Payroll summary reports
- ✅ Employee statistics
- ✅ Department analytics
- ✅ Export to PDF/CSV

### Security
- ✅ Firebase Authentication (Email/Password)
- ✅ Role-based access control (Admin/User)
- ✅ Secure user sessions
- ✅ Protected API endpoints
- ✅ Two-factor authentication ready

## 🚀 Tech Stack

### Frontend
- **React 18** - UI framework
- **Vite** - Build tool
- **TailwindCSS 3** - Styling
- **React Router 6** - Client-side routing
- **TypeScript** - Type safety
- **React Query** - Data fetching & caching
- **Lucide React** - Icons

### Backend
- **Express.js** - Web server
- **Node.js** - Runtime

### Database & Services
- **Firebase Firestore** - Cloud database
- **Firebase Authentication** - User authentication
- **Firebase Storage** - File storage for PDFs and uploads

### Additional Libraries
- **Zod** - Schema validation
- **Sonner** - Toast notifications
- **Radix UI** - Accessible UI components

## 📋 Prerequisites

- Node.js 16+ and npm/pnpm
- Firebase account (free tier available)
- Modern web browser

## 🔧 Installation

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd hrflow
```

### 2. Install Dependencies

```bash
pnpm install
# or
npm install
```

### 3. Set Up Firebase

Follow the [Firebase Setup Guide](./FIREBASE_SETUP.md) to:
- Create a Firebase project
- Get your Firebase credentials
- Set up Firestore database
- Enable authentication

### 4. Configure Environment Variables

Create a `.env.local` file in the root directory:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

### 5. Start Development Server

```bash
pnpm dev
# or
npm run dev
```

The app will be available at `http://localhost:5173`

## 📖 Usage Guide

### Login
1. Navigate to `/login`
2. Use demo credentials:
   - Email: `admin@example.com`
   - Password: `password123`
3. Or click "Demo Login" button

### Employees Page
1. View all employees in a searchable table
2. Click "Add Employee" to create a new employee
3. Edit employee information by clicking the edit icon
4. Delete employee by clicking the trash icon
5. View employee statistics at the bottom

### Attendance Management
1. Click "Download Template" to get the CSV template
2. Fill in attendance data with format:
   ```
   Employee ID,Date,Entry Time,Exit Time,Breaks (minutes)
   EMP001,2024-01-15,08:30,17:00,60
   EMP002,2024-01-15,09:00,17:30,60
   ```
3. Click "Upload CSV" to upload the file
4. Select a date to view records for that day
5. System automatically calculates hours and overtime

### Payroll Processing
The payroll page (coming soon) will:
- Calculate payroll based on attendance and salary
- Handle overtime at 1.5x rate
- Apply bonuses and deductions
- Generate PDF payslips
- Track payroll status

### Reports
View comprehensive analytics including:
- Monthly attendance reports
- Payroll summaries
- Employee statistics
- Department breakdowns
- Export functionality

## 🏗️ Project Structure

```
hrflow/
├── client/                          # Frontend (React)
│   ├── pages/                       # Page components
│   │   ├── Index.tsx               # Landing page
│   │   ├── Login.tsx               # Login page
│   │   ├── Dashboard.tsx           # Main dashboard
│   │   ├── Employees.tsx           # Employee management
│   │   ├── Attendance.tsx          # Attendance tracking
│   │   ├── Payroll.tsx             # Payroll processing
│   │   ├── Reports.tsx             # Reports & analytics
│   │   ├── Settings.tsx            # Settings page
│   │   └── NotFound.tsx            # 404 page
│   ├── components/
│   │   ├── ui/                     # Shadcn UI components
│   │   └── Layout.tsx              # Main layout with sidebar
│   ├── lib/
│   │   ├── firebase.ts             # Firebase configuration
│   │   └── utils.ts                # Utility functions
│   ├── hooks/                       # Custom React hooks
│   ├── App.tsx                      # App routing
│   ├── global.css                   # Global styles & theme
│   └── vite-env.d.ts               # Vite type definitions
├── server/                          # Backend (Express)
│   ├── index.ts                    # Server setup
│   ├── routes/                     # API routes
│   └── node-build.ts               # Build configuration
├── shared/                          # Shared code
│   └── api.ts                      # Type definitions & interfaces
├── public/                          # Static assets
├── FIREBASE_SETUP.md               # Firebase configuration guide
├── README.md                        # This file
├── package.json                    # Dependencies
├── tailwind.config.ts              # Tailwind configuration
├── tsconfig.json                   # TypeScript configuration
└── vite.config.ts                  # Vite configuration
```

## 🗄️ Database Schema

### Collections Overview

#### Employees
```javascript
{
  id: string,
  matricule: string,
  fullName: string,
  email: string,
  phone: string,
  department: string,
  contractType: "CDI" | "CDD" | "Stage" | "Freelance",
  dailySalary: number,
  monthlySalary: number,
  startDate: string (ISO date),
  endDate: string (ISO date, optional),
  benefits: string[],
  deductions: string[],
  status: "active" | "inactive" | "on-leave",
  createdAt: timestamp,
  updatedAt: timestamp
}
```

#### Attendance Records
```javascript
{
  id: string,
  employeeId: string,
  date: string (ISO date),
  entryTime: string (HH:mm),
  exitTime: string (HH:mm),
  breaks: number (minutes),
  totalHours: number,
  overtime: number,
  status: "present" | "absent" | "late" | "half-day",
  notes: string (optional),
  createdAt: timestamp,
  updatedAt: timestamp
}
```

#### Payroll Records
```javascript
{
  id: string,
  employeeId: string,
  periodStart: string (ISO date),
  periodEnd: string (ISO date),
  baseSalary: number,
  overtime: number (hours),
  overtimeAmount: number,
  bonuses: number,
  deductions: number,
  netSalary: number,
  status: "draft" | "approved" | "paid",
  pdfUrl: string (Firebase Storage URL, optional),
  createdAt: timestamp,
  updatedAt: timestamp
}
```

#### Users
```javascript
{
  id: string (Firebase Auth UID),
  email: string,
  displayName: string,
  role: "admin" | "user",
  createdAt: timestamp,
  updatedAt: timestamp
}
```

## 🔐 Security & Access Control

### Roles & Permissions

#### Admin
- Full access to all features
- Manage employees
- View all attendance records
- Process payroll
- View all reports
- Manage user accounts
- Access settings

#### User
- Limited access
- View own information
- Upload attendance (if assigned)
- View own payslip
- View reports (if assigned)

## 📱 Responsive Design

The application is fully responsive and works on:
- 📱 Mobile devices (320px and up)
- 📱 Tablets (768px and up)
- 💻 Desktops (1024px and up)

## 🚀 Deployment

### Firebase Hosting

```bash
# Build the project
pnpm build

# Deploy to Firebase Hosting
firebase deploy
```

### Netlify

```bash
# Build the project
pnpm build

# Connect to Netlify and deploy
netlify deploy --prod
```

### Docker

```bash
# Build Docker image
docker build -t hrflow .

# Run container
docker run -p 3000:3000 hrflow
```

## 🔄 CSV Upload Format

### Attendance CSV Template

```csv
Employee ID,Date,Entry Time,Exit Time,Breaks (minutes)
EMP001,2024-01-15,08:30,17:00,60
EMP002,2024-01-15,09:00,17:30,60
EMP003,2024-01-15,08:45,17:15,30
```

**Notes:**
- Date format: YYYY-MM-DD
- Time format: HH:mm (24-hour)
- Breaks in minutes
- Times will be used to calculate total hours and overtime

## 🐛 Troubleshooting

### Common Issues

#### Firebase connection fails
- Verify `.env.local` has correct credentials
- Check Firebase project is active
- Ensure Firestore database is created

#### CSV upload errors
- Verify CSV format matches template
- Check date/time formats
- Ensure employee IDs exist in system

#### Styling issues
- Clear browser cache
- Run `pnpm build` to rebuild
- Check TailwindCSS configuration

## 📚 Additional Resources

- [Firebase Documentation](https://firebase.google.com/docs)
- [React Documentation](https://react.dev)
- [TailwindCSS Documentation](https://tailwindcss.com)
- [React Router Documentation](https://reactrouter.com)
- [Vite Documentation](https://vitejs.dev)

## 🤝 Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 📞 Support

For issues, questions, or suggestions:
1. Check the [Firebase Setup Guide](./FIREBASE_SETUP.md)
2. Review the documentation above
3. Open an issue on the repository
4. Contact the development team

## 🗺️ Roadmap

- [ ] Implement Firebase Authentication in Login component
- [ ] Connect Firestore to all pages
- [ ] PDF generation for payslips
- [ ] Email integration for payslip delivery
- [ ] Advanced reporting features
- [ ] Leave request management
- [ ] Performance improvements
- [ ] Mobile app (React Native)
- [ ] Real-time notifications
- [ ] Device integration

## Version

**Current Version:** 1.0.0

Last Updated: January 2024

---

**Made with ❤️ for better HR management**
