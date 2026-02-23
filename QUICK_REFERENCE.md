# 🚀 Quick Reference Guide - Job Portal

## 📱 UI Route Map

```
PUBLIC ROUTES:
├─ / (Home)                    → Browse jobs with search
├─ /jobs                       → All available jobs
├─ /login                      → Sign in
└─ /register                   → Create account

PROTECTED ROUTES (Require Authentication):
├─ /my-applications            → User's submitted applications
└─ /admin-dashboard            → Admin job & applicant management
```

---

## 🔑 Key Concepts At A Glance

| Concept | What It Is | Why It Matters |
|---------|-----------|----------------|
| **JWT Token** | JSON Web Token containing email + role | Stateless auth - no server sessions needed |
| **Access Token** | Short-lived (15 min) | Security - even if stolen, only 15 min window |
| **Refresh Token** | Long-lived (7 days) stored in DB | Convenience - user doesn't log in every 15 min |
| **BCrypt** | Password hashing algorithm | Passwords never stored in plain text |
| **CORS** | Cross-Origin Resource Sharing | Only frontend from localhost:5173/5174 allowed |
| **RBAC** | Role-Based Access Control | USER vs ADMIN - different page access |
| **UNIQUE Constraint** | (jobId, applicantEmail) must be unique | Prevents duplicate job applications |

---

## 🎯 API Endpoints Quick Lookup

### Authentication (Public)
```
POST   /api/auth/register      → Create account
POST   /api/auth/login         → Get tokens
POST   /api/auth/refresh       → Auto-refresh access token
POST   /api/auth/logout        → Logout
```

### Jobs (Mixed Access)
```
GET    /api/jobs               → [PUBLIC] Browse jobs
GET    /api/jobs/{id}          → [PUBLIC] Single job
GET    /api/jobs/search        → [PUBLIC] Search jobs
POST   /api/jobs               → [ADMIN] Create job
DELETE /api/jobs/{id}          → [ADMIN] Delete job
```

### Applications (Protected)
```
POST   /api/applications/{jobId}       → [USER] Apply
GET    /api/applications/my            → [USER] View own apps
GET    /api/applications/check/{jobId} → [USER] Check if applied
GET    /api/applications/job/{jobId}   → [ADMIN] View applicants
PUT    /api/applications/{id}/status   → [ADMIN] Update status
```

---

## 💻 Frontend Components Cheat Sheet

### Pages (Full Page Components)
| Page | Path | Purpose | 
|------|------|---------|
| Home | `/` | Landing + search |
| Jobs | `/jobs` | Browse jobs |
| Login | `/login` | Authentication |
| Register | `/register` | Create account |
| MyApplications | `/my-applications` | View own applications |
| AdminDashBoard | `/admin-dashboard` | Manage jobs + apps |

### Components (Reusable Pieces)
```
Navbar.jsx
├─ Shows/hides links based on role
├─ Logout button
└─ Mobile hamburger menu

JobCard.jsx
├─ Displays single job
├─ "Apply Now" or "Applied ✅" button
└─ Checks if user already applied

ProtectedRoute.jsx
├─ Checks localStorage.accessToken
└─ Redirects to /login if missing

Footer.jsx
└─ Footer info

SearchBar.jsx & SearchBar.jsx
└─ Search functionality
```

---

## 🛠️ Backend Components Cheat Sheet

### Controllers (API Endpoints)
```
AuthController
├─ POST /login
├─ POST /register
├─ POST /refresh
└─ POST /logout

JobController
├─ GET /api/jobs
├─ POST /api/jobs (ADMIN only)
└─ DELETE /api/jobs/{id} (ADMIN only)

ApplicationController
├─ POST /api/applications/{jobId} (USER only)
├─ GET /api/applications/my (USER only)
├─ GET /api/applications/job/{jobId} (ADMIN only)
└─ PUT /api/applications/{id}/status (ADMIN only)
```

### Services (Business Logic)
```
UserService
├─ register() - create account
├─ login() - verify credentials
├─ refresh() - new tokens
└─ logout() - cleanup

JobService
├─ createJob()
├─ getAllJobs()
├─ getJobById()
├─ deleteJob()
└─ searchJobs()

ApplicationService
├─ applyToJob()
├─ getMyApplications()
├─ hasApplied()
├─ getApplicationsForJob()
└─ updateStatus()
```

### Security Classes
```
SecurityConfig
├─ CORS setup (allow localhost:5173, 5174)
├─ Authorization rules (who can access what)
├─ JWT filter setup
└─ Password encoder (BCrypt)

JwtUtil
├─ generateAccessToken()
├─ generateRefreshToken()
├─ extractEmail()
└─ validateToken()

JwtAuthenticationFilter
├─ Runs on every request
├─ Validates token from header
└─ Sets user in SecurityContext
```

---

## 📊 Entity Models (Database Tables)

### User
```java
id: Long (auto-generated)
name: String
email: String (UNIQUE)
password: String (bcrypt encrypted)
role: Enum(USER | ADMIN)
```

### Job
```java
id: Long (auto-generated)
title: String
company: String
location: String
description: String (max 2000)
salary: Double
jobType: String
createdAt: LocalDateTime
```

### Application
```java
id: Long (auto-generated)
jobId: Long (FK → Job)
applicantEmail: String
appliedAt: LocalDateTime
status: String (APPLIED | SHORTLISTED | REJECTED)
UNIQUE(jobId, applicantEmail)
```

### RefreshToken
```java
id: Long (auto-generated)
email: String
token: String (UUID)
expiryDate: LocalDateTime (now + 7 days)
```

---

## 🔐 Security Features

### Password Security
```
User enters: "password123"
    ↓ BCrypt hashing
Database stores: "$2a$10$xyzabc..." (irreversible)
    ↓ Login verification
BCrypt compares raw vs hash
    ↓ Match? Login allowed
```

### Token Security
```
Signing key: "mysecretkeymysecretkeymysecretkey"
    ↓ HMAC SHA-256 algorithm
Token signed: eyJhbGciOiJIUzI1NiIs...
    ↓ Cannot be modified without key
Backend validates signature
    ↓ Invalid? Request rejected
```

### Role-Based Security
```
GET /api/jobs         → permitAll (public, no auth needed)
POST /api/jobs        → hasRole("ADMIN")
POST /api/applications/{jobId} → hasRole("USER")
PUT /api/applications/{id}/status → hasRole("ADMIN")
```

---

## 📋 Common User Scenarios

### Scenario 1: New User Journey
```
1. Click Register
2. Fill: Name, Email, Password, Role (USER)
3. Click "Register"
4. Redirected to Login
5. Click Login
6. Fill: Email, Password
7. Tokens saved to localStorage
8. Redirected to /jobs
9. Browse jobs and apply
```

### Scenario 2: Admin Journey
```
1. Register with Role = ADMIN
2. Login
3. localStorage.role = "ADMIN"
4. Navbar shows "Admin Dashboard"
5. Click "Admin Dashboard"
6. Can: Create job, Delete job, View applicants, Update status
```

### Scenario 3: Apply for Job
```
1. User on /jobs page
2. Click "Apply Now" on job card
3. Frontend: POST /api/applications/{jobId}
4. Backend: Create Application record
5. Button changes to "Applied ✅"
6. User checks "My Applications" (GET /api/applications/my)
7. Application appears with status "APPLIED"
```

### Scenario 4: Token Refresh
```
1. User logs in - gets access + refresh tokens
2. Uses app for 15 minutes (access token valid)
3. After 15 minutes - tries to do something
4. Gets 401 error (access token expired)
5. Frontend (axios interceptor) auto-refreshes
6. Sends refresh token to backend
7. Gets new access token (and refresh token)
8. Retries original request
9. User never notices! ✅
```

---

## 🧪 Testing The App

### Test User Accounts
```
Type: USER
Email: user@mail.com
Password: user123

Type: ADMIN
Email: admin@mail.com
Password: admin123
```

### Test Workflows

#### Test 1: User Application
```
1. Login as user@mail.com
2. Go to /jobs
3. Click "Apply Now" on any job
4. Button should change to "Applied ✅"
5. Click again - should show "Already Applied"
6. Go to /my-applications
7. Should see the job you applied to
```

#### Test 2: Admin Operations
```
1. Login as admin@mail.com
2. Go to /admin-dashboard
3. Click "Add New Job" and fill form
4. New job appears in list
5. Click "View Applicants"
6. Should see applicants
7. Click "Shortlist" - status changes
```

#### Test 3: Token Refresh
```
1. Login (check tokens in localStorage via DevTools)
2. Wait 15+ minutes or manually edit JwtUtil to set 1 minute
3. Make an API call
4. Monitor Network tab
5. Should see 401 error
6. Then automatic refresh call
7. Then successful retry
```

---

## 🐛 Debugging Tips

### Browser DevTools
```
F12 → Applications tab
├─ Check localStorage:
│   ├─ accessToken (JWT token)
│   ├─ refreshToken (long token)
│   └─ role (USER or ADMIN)
└─ Clear and reload if issues

F12 → Network tab
├─ Check request headers:
│   └─ Authorization: Bearer {token}
├─ Check response status:
│   ├─ 200 = Success
│   ├─ 401 = Unauthorized (token expired)
│   ├─ 403 = Forbidden (wrong role)
│   └─ 400 = Bad Request
└─ Look for token refresh calls
```

### Common Issues
| Issue | Cause | Solution |
|-------|-------|----------|
| 401 on every request | No token in localStorage | Check localStorage in DevTools |
| Button stays "Checking..." | Check endpoint failing | Check Network tab for error |
| Can't access /admin-dashboard | Token doesn't have role | Check role in localStorage |
| "Already Applied" on first click | UNIQUE constraint active | Working as designed ✅ |
| Stuck on login after 15 min | Refresh token failed | Check refreshToken in localStorage |

---

## 📝 Code Snippets You'll See Often

### Axios Request with Token
```javascript
// Automatically added by interceptor in axios.js
axios.get("/api/jobs", {
  headers: {
    "Authorization": `Bearer ${localStorage.getItem("accessToken")}`
  }
})
```

### React useEffect for Data Fetching
```javascript
useEffect(() => {
  API.get("/api/jobs")
    .then(response => setJobs(response.data))
    .catch(error => console.log(error))
}, [])
```

### React State Update Pattern
```javascript
// Typical pattern
const [loading, setLoading] = useState(true)

useEffect(() => {
  const fetchData = async () => {
    try {
      const response = await API.get("/api/...")
      setData(response.data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)  // Hide spinner
    }
  }
  fetchData()
}, [])
```

### Spring Boot Endpoint Pattern
```java
@PostMapping("/api/jobs")
public Job createJob(@RequestBody JobRequest request) {
  // request object automatically bound from JSON
  return jobService.createJob(request)
  // response automatically converted to JSON
}
```

### Authentication from JWT
```java
@PostMapping("/api/applications/{jobId}")
public Application apply(
  @PathVariable Long jobId,
  Authentication authentication  // Injected by Spring
) {
  String email = authentication.getName()  // Email from JWT
  return applicationService.applyToJob(jobId, email)
}
```

---

## 🏗️ Project Structure At A Glance

```
Folder                          | What's Inside
--------------------------------|----------------------------------------
Job-portal-app/                 | Backend (Spring Boot)
  ├─ src/main/java/...          | Java code
  │   ├─ controller/            | API endpoints
  │   ├─ service/               | Business logic
  │   ├─ entity/                | Database models
  │   ├─ repository/            | Database queries
  │   ├─ config/                | Security setup
  │   └─ util/                  | JWT utility
  ├─ pom.xml                    | Maven dependencies
  └─ target/                    | Compiled & packaged app

job-portal-frontend/            | Frontend (React)
  ├─ src/                       | React code
  │   ├─ pages/                 | Full pages
  │   ├─ components/            | Reusable components
  │   ├─ api/                   | Axios config
  │   ├─ App.jsx                | Router setup
  │   └─ main.jsx               | Entry point
  ├─ package.json               | NPM dependencies
  ├─ vite.config.js             | Build config
  └─ dist/                      | Production build
```

---

## 🎓 Learning Order

1. **Database Schema** - Understand tables & relationships
2. **Authentication Flow** - How login works
3. **Frontend Navigation** - React Router & pages
4. **API Endpoints** - What endpoints exist
5. **Component Flow** - How React components work
6. **Service Layer** - Backend business logic
7. **Security** - JWT, CORS, RBAC
8. **Run & Test** - Start project and try features

---

## ⚡ Quick Start Commands

```bash
# Backend
cd Job-portal-app
mvn spring-boot:run

# Frontend
cd job-portal-frontend
npm install
npm run dev

# Access
Backend:   http://localhost:8080
Frontend:  http://localhost:5174
```

---

## 📞 What Each File Does

### Frontend Key Files
- `Navbar.jsx` - Navigation with login/user info
- `Login.jsx` - Form → stores tokens → redirect
- `Register.jsx` - Create account → redirect to login
- `Jobs.jsx` - Shows job list with search
- `JobCard.jsx` - Single job card with apply button
- `MyApplications.jsx` - Shows user's applications
- `AdminDashBoard.jsx` - Create/edit/delete jobs
- `axios.js` - Auto token injection + refresh logic

### Backend Key Files
- `AuthController.java` - Login/register/refresh endpoints
- `JobController.java` - Job CRUD endpoints
- `ApplicationController.java` - Apply/view apps endpoints
- `UserService.java` - Authentication logic
- `JobService.java` - Job CRUD logic
- `ApplicationService.java` - Application logic
- `SecurityConfig.java` - JWT setup + RBAC
- `JwtUtil.java` - Token generation/validation
- User.java, Job.java, Application.java - Database models

---

## 🎯 Next Steps to Master This

1. ✅ Read LEARNING_GUIDE.md (comprehensive)
2. ✅ Look at these diagrams
3. Go through each controller file
4. Go through each React page file
5. Trace a request end-to-end with debugger
6. Modify something small (add field, change color)
7. Build a new feature from scratch
8. Deploy to production

---

Good luck! 🚀
