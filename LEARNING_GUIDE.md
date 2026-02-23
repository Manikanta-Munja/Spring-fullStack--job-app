# 📚 Complete Job Portal Project Learning Guide

**Last Updated:** February 19, 2026

---

## 🎯 Quick Overview

This is a **full-stack Job Portal application** where:
- **Users** can browse available jobs and submit applications
- **Admins** can post jobs, review applicants, and update application statuses
- **Security** is maintained through JWT token authentication with automatic refresh

**Tech Stack:**
- **Backend:** Spring Boot 4.0.2 (Java 21) + MySQL + Spring Security
- **Frontend:** React 19 + Vite + React Router + Bootstrap
- **Ports:** Backend runs on `8080`, Frontend on `5174`

---

## 🏗️ Project Architecture

```
┌─────────────────────────────────────────────────────────┐
│              User's Web Browser                          │
│         (Job Portal Frontend - React App)               │
│      Running on http://localhost:5174                   │
└──────────────┬────────────────────────────────────┬─────┘
               │ HTTP Requests with JWT Token       │
               │ (Axios Interceptors)               │
               ↓                                    ↓
        ┌──────────────────────────────────────────────────┐
        │    Spring Boot Backend API                       │
        │    Running on http://localhost:8080/api         │
        │                                                  │
        │  ├─ AuthController (Login/Register/Refresh)    │
        │  ├─ JobController (Job CRUD)                   │
        │  ├─ ApplicationController (Apply/View)         │
        │  ├─ SecurityConfig (JWT validation)            │
        │  └─ JwtAuthenticationFilter (Token validation) │
        └──────────────┬────────────────────────────────┘
                       │ SQL Queries
                       ↓
        ┌──────────────────────────────────────────────────┐
        │         MySQL Database                           │
        │                                                  │
        │  ├─ users (id, name, email, password, role)   │
        │  ├─ jobs (id, title, company, location, ...)  │
        │  ├─ applications (id, jobId, email, status)   │
        │  └─ refresh_tokens (id, token, expiryDate)    │
        └──────────────────────────────────────────────────┘
```

---

## 🗄️ Database Schema & Relationships

### **1. Users Table**
```
┌─────────────────────────────────────┐
│           users                     │
├─────────────────────────────────────┤
│ id (Long, PK, Auto-inc)            │
│ name (String)                       │
│ email (String, UNIQUE)              │
│ password (String, bcrypt encrypted) │
│ role (Enum: USER, ADMIN)           │
└─────────────────────────────────────┘
        ↓ 1:N Relationship
        │
        ├──→ applications (user can have multiple)
        └──→ refresh_tokens (user tokens)
```

### **2. Jobs Table**
```
┌─────────────────────────────────────┐
│           jobs                      │
├─────────────────────────────────────┤
│ id (Long, PK, Auto-inc)            │
│ title (String)                      │
│ company (String)                    │
│ location (String)                   │
│ description (String, max 2000 chars)│
│ salary (Double)                     │
│ jobType (String)                    │
│ createdAt (LocalDateTime)           │
│ @JsonIgnore applications (List)     │
└─────────────────────────────────────┘
        ↓ 1:N Relationship
        │
        └──→ applications (job has many applicants)
             [Note: @JsonIgnore prevents circular ref]
```

### **3. Applications Table** (Links User → Job)
```
┌──────────────────────────────────────┐
│        applications                  │
├──────────────────────────────────────┤
│ id (Long, PK, Auto-inc)             │
│ applicantEmail (String)              │
│ job_id (FK → jobs)                  │
│ appliedAt (LocalDateTime)           │
│ status (String: APPLIED,             │
│         SHORTLISTED, REJECTED)      │
├──────────────────────────────────────┤
│ UNIQUE(job_id, applicantEmail)      │
│ [Prevents duplicate applications]   │
└──────────────────────────────────────┘
        ↓ N:1 Relationship
        │
        └──→ jobs (Many applications for one job)
```

### **4. Refresh Tokens Table**
```
┌──────────────────────────────────────┐
│     refresh_tokens                   │
├──────────────────────────────────────┤
│ id (Long, PK, Auto-inc)             │
│ email (String)                       │
│ token (String, UUID-based)          │
│ expiryDate (LocalDateTime, +7 days) │
└──────────────────────────────────────┘
   [Stores valid refresh tokens for security]
```

---

## 🔐 Authentication & Authorization Flow

### **How JWT Authentication Works:**

```
STEP 1: User Registration
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Frontend (Register.jsx)
  ↓ Form submission
  │ { name, email, password, role }
  ↓
POST /api/auth/register
  ↓
Backend (AuthController)
  ├─ Check if email already exists
  ├─ Hash password with BCrypt
  ├─ Create User entity
  └─ Save to database
  ↓
Response: "User registered successfully!"
  ↓
Frontend: Redirect to /login


STEP 2: User Login
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Frontend (Login.jsx)
  ↓ Form submission
  │ { email, password }
  ↓
POST /api/auth/login
  ↓
Backend (AuthController)
  ├─ Call AuthenticationManager
  │   └─ Validates email + password against User table
  ├─ Fetch User from database
  ├─ Generate JWT Access Token
  │   ├─ Subject: email
  │   ├─ Claims: role (USER/ADMIN)
  │   └─ Expiration: 15 minutes
  ├─ Generate Refresh Token
  │   ├─ Subject: email
  │   ├─ Expiration: 7 days
  │   └─ Stored in refresh_tokens table
  └─ Return { accessToken, refreshToken, role }
  ↓
Frontend (Login.jsx)
  ├─ Store in localStorage:
  │   ├─ accessToken (for API calls)
  │   ├─ refreshToken (to get new access token)
  │   └─ role (for UI navigation)
  └─ Redirect to /jobs


STEP 3: Making Authenticated Requests
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Any API Request from Frontend (via axios.js)
  ↓
Request Interceptor adds header:
  Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
  ↓
Backend (JwtAuthenticationFilter)
  ├─ Extract token from Authorization header
  ├─ Validate token using JwtUtil
  ├─ Extract email and role from token
  ├─ Create Authentication object
  └─ Set in SecurityContext
  ↓
Request proceeds to Controller
(AuthorizationRules applied based on role)


STEP 4: Token Expiration & Auto-Refresh
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
After 15 minutes (accessToken expires):

User makes API call
  ↓
Backend returns 401 UNAUTHORIZED
  ↓
Frontend Response Interceptor (axios.js)
  ├─ Detect 401 status
  ├─ Extract refreshToken from localStorage
  └─ Call POST /api/auth/refresh
      └─ Send { refreshToken }
  ↓
Backend (AuthController /api/auth/refresh)
  ├─ Verify refreshToken exists in database
  ├─ Check expiry date (7 days)
  ├─ Generate new accessToken
  ├─ Generate new refreshToken
  └─ Return { newAccessToken, newRefreshToken, role }
  ↓
Frontend Response Interceptor
  ├─ Update localStorage with new tokens
  ├─ Retry original request with new token
  └─ Return response to caller
  ↓
User continues without interruption ✅


STEP 5: Logout
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
User clicks Logout button (Navbar.jsx)
  ↓
POST /api/auth/logout (Optional - can be skipped)
  ├─ Delete refreshToken from database
  └─ Return success
  ↓
Frontend (Navbar.jsx)
  ├─ Remove from localStorage:
  │   ├─ accessToken
  │   ├─ refreshToken
  │   └─ role
  ├─ Update state: isLoggedIn = false
  └─ Redirect to /login
  ↓
User is logged out ✅
```

### **Role-Based Access Control (RBAC)**

```
┌─────────────────────────────────────────────────────────┐
│            Authorization Rules                          │
│          (Defined in SecurityConfig.java)              │
└─────────────────────────────────────────────────────────┘

Public Endpoints (No Authentication Required):
  ✓ POST /api/auth/register
  ✓ POST /api/auth/login
  ✓ GET /api/jobs (browse all jobs)
  ✓ GET /api/jobs/search (search jobs)

User Role Endpoints:
  ✓ POST /api/applications/{jobId} (apply to job)
  ✓ GET /api/applications/my (view own applications)
  ✓ GET /api/applications/check/{jobId} (check if applied)

Admin Role Endpoints:
  ✓ POST /api/jobs (create job) - ONLY ADMIN
  ✓ DELETE /api/jobs/{id} (delete job) - ONLY ADMIN
  ✓ GET /api/applications/job/{jobId} (view applicants)
  ✓ PUT /api/applications/{id}/status (update status)

Protected (Authentication Required):
  → All other endpoints require valid JWT token
  → Token must include correct role
```

---

## 🔄 Key Workflows - How Everything Works

### **Workflow 1: User Browsing & Applying for Jobs**

```
┌─────────────────────────────────────────────────────────┐
│   STEP 1: User visits Home or Jobs page                │
└─────────────────────────────────────────────────────────┘
   
   Frontend (Home.jsx or Jobs.jsx)
     ├─ useEffect runs on component mount
     ├─ Calls: GET /api/jobs
     │   └─ Fetches ALL available jobs
     ├─ Displays jobs in JobCard components
     └─ Shows spinner while loading


┌─────────────────────────────────────────────────────────┐
│   STEP 2: JobCard checks if user already applied       │
└─────────────────────────────────────────────────────────┘
   
   JobCard.jsx (useEffect)
     ├─ Checks if localStorage has accessToken
     ├─ If logged in:
     │   └─ Calls: GET /api/applications/check/{job.id}
     │       └─ Returns: true/false
     └─ Updates button state:
         ├─ Not applied:    "Apply Now" (blue button)
         ├─ Already applied: "Applied ✅" (green, disabled)
         └─ Not logged in:   "Apply Now" (redirects to login)


┌─────────────────────────────────────────────────────────┐
│   STEP 3: User clicks "Apply Now" button               │
└─────────────────────────────────────────────────────────┘
   
   JobCard.jsx (handleApply)
     ├─ Check if accessToken exists
     ├─ If not: Redirect to /login
     ├─ If yes: POST /api/applications/{jobId}
     │   └─ Header: Authorization: Bearer {accessToken}
     ↓
   Backend (ApplicationController.apply)
     ├─ JwtAuthenticationFilter validates token
     ├─ Extract email from JWT token
     ├─ Call ApplicationService.applyToJob(jobId, email)
     │
     │   ApplicationService:
     │   ├─ Find job by jobId
     │   ├─ Check if (jobId, email) already exists
     │   │   └─ If yes: Throw 400 Bad Request
     │   ├─ Create Application entity:
     │   │   ├─ jobId: 5
     │   │   ├─ applicantEmail: user@example.com (from JWT)
     │   │   ├─ appliedAt: LocalDateTime.now()
     │   │   └─ status: "APPLIED"
     │   ├─ Save to database
     │   └─ Return Application object
     │
     └─ Return 200 OK with Application data
   ↓
   Frontend (JobCard)
     ├─ setApplied(true)
     ├─ Button changes to "Applied ✅" (disabled)
     └─ Show success message


┌─────────────────────────────────────────────────────────┐
│   STEP 4: Application appears in user's dashboard      │
└─────────────────────────────────────────────────────────┘
   
   User clicks "My Applications" in Navbar
     ↓
   MyApplications.jsx (protected route)
     ├─ useEffect runs
     ├─ GET /api/applications/my
     │   └─ Backend returns all applications where
     │       applicantEmail = user@example.com
     ├─ Display each application in a card:
     │   ├─ Job title, company, location, salary
     │   ├─ Applied date (formatted)
     │   └─ Status badge:
     │       ├─ APPLIED (blue)
     │       ├─ SHORTLISTED (green)
     │       └─ REJECTED (red)
     └─ Show "No applications yet" if empty
```

### **Workflow 2: Admin Managing Jobs & Applicants**

```
┌─────────────────────────────────────────────────────────┐
│   STEP 1: Admin logs in with role "ADMIN"              │
└─────────────────────────────────────────────────────────┘
   
   Login.jsx
     ├─ User enters: email, password
     ├─ POST /api/auth/login
     └─ Backend returns:
         ├─ accessToken
         ├─ refreshToken
         └─ role: "ADMIN"  ← Key difference!
   ↓
   Frontend stores role in localStorage
   ↓
   Navbar recognizes role = "ADMIN"
     └─ Shows "Admin Dashboard" link


┌─────────────────────────────────────────────────────────┐
│   STEP 2: Admin accesses Admin Dashboard               │
└─────────────────────────────────────────────────────────┘
   
   AdminDashBoard.jsx (Protected Route)
     ├─ Checks: localStorage.accessToken
     ├─ useEffect runs
     ├─ GET /api/jobs
     │   └─ Display left sidebar with all jobs
     └─ Each job has:
         ├─ Job title
         ├─ "View Applicants" button
         └─ "Delete" button


┌─────────────────────────────────────────────────────────┐
│   STEP 3: Admin adds a new job                         │
└─────────────────────────────────────────────────────────┘
   
   AdminDashBoard.jsx (Add Job Form)
     ├─ Click "➕ Add New Job"
     ├─ Fill form:
     │   ├─ Title
     │   ├─ Company
     │   ├─ Location
     │   ├─ Salary
     │   └─ Description
     ├─ Click Submit
     ├─ POST /api/jobs
     │   └─ Header: Authorization: Bearer {adminToken}
     │   └─ Body: { title, company, location, ... }
     ↓
   Backend (JobController.createJob)
     ├─ JwtAuthenticationFilter validates token
     ├─ Check role = "ADMIN" (SecurityConfig enforces)
     ├─ JobService creates Job entity
     │   ├─ Set all fields
     │   ├─ createdAt = LocalDateTime.now()
     │   └─ Save to database
     └─ Return 200 OK
   ↓
   Frontend
     ├─ Alert "Job added successfully ✅"
     ├─ Refresh jobs list
     └─ Clear form


┌─────────────────────────────────────────────────────────┐
│   STEP 4: Admin views applicants for a job             │
└─────────────────────────────────────────────────────────┘
   
   AdminDashBoard.jsx
     ├─ Click "View Applicants" button for a job
     ├─ GET /api/applications/job/{jobId}
     │   └─ Return all applications for that job
     ↓
   Backend (ApplicationController.jobApplications)
     ├─ Verify role = "ADMIN"
     ├─ ApplicationService.getApplicationsForJob(jobId)
     │   ├─ Query: SELECT * FROM applications
     │           WHERE job_id = jobId
     │   └─ Return List<Application>
     └─ Return 200 OK
   ↓
   Frontend (Right sidebar)
     └─ Display each applicant:
         ├─ Applicant email
         ├─ Applied date
         ├─ Current status badge
         ├─ "Shortlist" button
         └─ "Reject" button


┌─────────────────────────────────────────────────────────┐
│   STEP 5: Admin updates application status             │
└─────────────────────────────────────────────────────────┘
   
   AdminDashBoard.jsx (Applicant card)
     ├─ Click "Shortlist" button
     ├─ PUT /api/applications/{appId}/status?status=SHORTLISTED
     │   └─ Header: Authorization: Bearer {adminToken}
     ↓
   Backend (ApplicationController.updateStatus)
     ├─ Verify role = "ADMIN"
     ├─ ApplicationService.updateStatus(appId, "SHORTLISTED")
     │   ├─ Find Application by ID
     │   ├─ Update: status = "SHORTLISTED"
     │   ├─ Save to database
     │   └─ Return updated Application
     └─ Return 200 OK
   ↓
   Frontend
     ├─ Alert "Status updated to SHORTLISTED ✅"
     ├─ Refresh applicants list
     └─ Status badge changes to green


┌─────────────────────────────────────────────────────────┐
│   STEP 6: Admin deletes a job                          │
└─────────────────────────────────────────────────────────┘
   
   AdminDashBoard.jsx
     ├─ Click "Delete" button on job
     ├─ Confirm dialog: "Are you sure?"
     ├─ DELETE /api/jobs/{jobId}
     │   └─ Header: Authorization: Bearer {adminToken}
     ↓
   Backend (JobController.deleteJob)
     ├─ Verify role = "ADMIN"
     ├─ JobService.deleteJob(jobId)
     │   ├─ Find job by ID
     │   ├─ Delete job from database
     │   └─ ✅ CASCADE DELETE (deletes related applications)
     └─ Return 200 OK
   ↓
   Frontend
     ├─ Alert "Job deleted successfully ✅"
     ├─ Refresh jobs list
     └─ Clear applicants panel if that job was selected
```

---

## 🖥️ Frontend UI Components

### **Navigation System**

```
Navbar (Always visible)
├─ Logo: "JobPortal" (link to Home)
├─ Left Links:
│  ├─ Home
│  ├─ Jobs
│  ├─ [IF user.role == USER]:   My Applications
│  └─ [IF user.role == ADMIN]:  Admin Dashboard
└─ Right Auth:
   ├─ [IF logged in]:  Logout button
   └─ [IF not logged]: Login link + Register button
```

### **Page Structure**

```
HOME PAGE (/)
├─ Hero section: "Find Your Dream Job"
├─ Search bar: Job Title + Location
├─ Display jobs based on search
└─ Same as Jobs page

JOBS PAGE (/jobs)
├─ Title: "Available Jobs"
├─ Search bar: Search and filter
└─ Grid of JobCard components (3 columns on desktop)
   └─ Each JobCard:
      ├─ Header: Job title (blue background)
      ├─ Company name (bold)
      ├─ Location (pin emoji)
      ├─ Salary (rupee emoji)
      └─ Button:
         ├─ "Apply Now" (blue outline)
         ├─ "Applied ✅" (green, disabled)
         └─ "Checking..." (loading state)

LOGIN PAGE (/login)
├─ Form inside card (500px width)
├─ Input: Email
├─ Input: Password
└─ Button: Login

REGISTER PAGE (/register)
├─ Form inside card (500px width)
├─ Input: Full Name
├─ Input: Email
├─ Input: Password
├─ Dropdown: Role (User or Admin)
└─ Button: Register

MY APPLICATIONS PAGE (/my-applications)
[Protected route - requires authentication]
├─ Title: "My Applications"
├─ Grid of Application cards (2 columns)
└─ Each Application card:
    ├─ Job title (with blue header)
    ├─ Company
    ├─ Location
    ├─ Salary
    ├─ Status badge (blue/green/red)
    └─ Applied date & time

ADMIN DASHBOARD PAGE (/admin-dashboard)
[Protected route - requires ADMIN role]
├─ Two-column layout:
│
├─ LEFT COLUMN (60%):
│  ├─ "➕ Add New Job" button
│  ├─ [IF form open]:
│  │   └─ Job creation form
│  └─ List of all jobs:
│     ├─ Job title
│     ├─ "View Applicants" button
│     └─ "Delete" button
│
└─ RIGHT COLUMN (40%):
   ├─ [IF job selected]:
   │   ├─ Job name as header
   │   └─ List of applicants:
   │       ├─ Email
   │       ├─ Applied date
   │       ├─ Status badge
   │       ├─ "Shortlist" button
   │       └─ "Reject" button
   └─ [IF no job selected]:
       └─ "Select a job to view applicants"
```

---

## 🛠️ Backend API Endpoints

### **Authentication Endpoints**

| Method | Endpoint | Access | Request | Response |
|--------|----------|--------|---------|----------|
| POST | `/api/auth/register` | Public | `{name, email, password, role}` | `"User registered successfully!"` |
| POST | `/api/auth/login` | Public | `{email, password}` | `{accessToken, refreshToken, role}` |
| POST | `/api/auth/refresh` | Public | `{refreshToken}` | `{accessToken, refreshToken, role}` |
| POST | `/api/auth/logout` | Authenticated | `{refreshToken}` | `"Logout successful"` |

### **Job Endpoints**

| Method | Endpoint | Access | Purpose |
|--------|----------|--------|---------|
| GET | `/api/jobs` | Public | Get all jobs |
| GET | `/api/jobs/{id}` | Public | Get single job |
| GET | `/api/jobs/search?query=...` | Public | Search jobs by title/company/location |
| POST | `/api/jobs` | Admin Only | Create new job |
| DELETE | `/api/jobs/{id}` | Admin Only | Delete job (cascades to applications) |

### **Application Endpoints**

| Method | Endpoint | Access | Purpose |
|--------|----------|--------|---------|
| POST | `/api/applications/{jobId}` | User Only | Apply to a job |
| GET | `/api/applications/my` | User Only | Get user's own applications |
| GET | `/api/applications/check/{jobId}` | User Only | Check if already applied |
| GET | `/api/applications/job/{jobId}` | Admin Only | Get all applicants for a job |
| PUT | `/api/applications/{id}/status?status=...` | Admin Only | Update application status |

---

## 📁 Code Organization & Files

### **Backend Structure**

```
Job-portal-app/src/main/java/com/mani/Job_portal_app/
│
├── controller/
│   ├── AuthController.java        (Login, Register, Refresh, Logout)
│   ├── JobController.java         (Job CRUD operations)
│   ├── ApplicationController.java  (Apply, View, Check)
│   ├── AdminController.java       (Admin-specific endpoints)
│   └── UserController.java        (User profile endpoints)
│
├── service/
│   ├── UserService.java           (Authentication logic)
│   ├── JobService.java            (Job business logic)
│   └── ApplicationService.java    (Application business logic)
│
├── entity/
│   ├── User.java                  (User model with role)
│   ├── Job.java                   (Job posting model)
│   ├── Application.java           (Job application model)
│   ├── RefreshToken.java          (Token storage)
│   └── Role.java                  (Enum: USER, ADMIN)
│
├── repository/
│   ├── UserRepository.java        (User database queries)
│   ├── JobRepository.java         (Job database queries)
│   ├── ApplicationRepository.java (Application database queries)
│   └── RefreshTokenRepository.java(Token database queries)
│
├── config/
│   ├── SecurityConfig.java        (Spring Security + CORS + Authorization)
│   └── CustomUserDetailsService.java (User details loading)
│
├── util/
│   ├── JwtUtil.java               (Token generation & validation)
│   └── JwtAuthenticationFilter.java (Token validation for requests)
│
├── dto/
│   ├── LoginRequest.java          (Email, Password)
│   ├── RegisterRequest.java       (Name, Email, Password, Role)
│   ├── JobRequest.java            (Job creation form)
│   └── AuthResponse.java          (Token response)
│
└── JobPortalAppApplication.java   (Main Spring Boot entry point)
```

### **Frontend Structure**

```
job-portal-frontend/src/
│
├── pages/
│   ├── Home.jsx                   (Landing page with search)
│   ├── Jobs.jsx                   (Browse all jobs)
│   ├── Login.jsx                  (Authentication form)
│   ├── Register.jsx               (User registration)
│   ├── MyApplications.jsx         (User's submitted applications)
│   └── AdminDashBoard.jsx         (Admin job & applicant management)
│
├── components/
│   ├── Navbar.jsx                 (Navigation bar)
│   ├── JobCard.jsx                (Job display card)
│   ├── ProtectedRoute.jsx         (Route guard for authenticated pages)
│   ├── SearchBar.jsx              (Search functionality)
│   └── Footer.jsx                 (Footer)
│
├── api/
│   └── axios.js                   (HTTP client with interceptors)
│
├── App.jsx                        (Main app router)
├── App.css                        (App styling)
├── index.css                      (Global styling)
└── main.jsx                       (React 19 entry point)
```

---

## 🚀 How to Run the Project

### **Backend (Spring Boot)**

```bash
# 1. Navigate to backend directory
cd Job-portal-app

# 2. Build the project
mvn clean install

# 3. Run the application
mvn spring-boot:run

# Alternative: Run JAR file
java -jar target/Job-portal-app-0.0.1-SNAPSHOT.jar

# Backend will start on http://localhost:8080
```

### **Frontend (React + Vite)**

```bash
# 1. Navigate to frontend directory
cd job-portal-frontend

# 2. Install dependencies
npm install

# 3. Run development server
npm run dev

# 4. Open browser
# http://localhost:5174

# Alternative: Build for production
npm run build
npm run preview
```

### **Database Setup**

```bash
# 1. Start MySQL server
# (Ensure it's running on localhost:3306)

# 2. Create database
mysql -u root -p
> CREATE DATABASE jobportal;
> EXIT;

# 3. Backend will auto-create tables via JPA
# (Check application.properties for database config)
```

---

## 🎯 Key Features Explained

### **1. JWT Token System**

```
What is JWT?
├─ JSON Web Token
├─ Stateless authentication (no server sessions)
├─ Contains: Header.Payload.Signature (3 parts)
└─ Signed with secret key

Why two tokens?
├─ Access Token (15 min lifetime)
│   └─ Short-lived, used for every API call
├─ Refresh Token (7 days lifetime)
│   └─ Long-lived, stored in DB, used to get new access token
└─ Benefit: Good balance of security + user experience

How refresh works:
├─ If access token expires (401 error)
├─ Frontend automatically calls refresh endpoint
├─ Backend validates refresh token
├─ Issues new access token
├─ Frontend retries original request
└─ User doesn't notice (seamless!)
```

### **2. Password Security (BCrypt)**

```
User Registration:
├─ Raw password: "password123"
├─ BCrypt hashing: 10 rounds (salt + hash)
├─ Stored in DB: "$2a$10$xyzabc..." (never raw password)
└─ Cannot be reversed

User Login:
├─ User enters: "password123"
├─ Backend fetches stored hash: "$2a$10$xyzabc..."
├─ BCrypt compares raw vs hash
├─ If match → Login success
└─ If no match → Login failed
```

### **3. Role-Based Access Control (RBAC)**

```
Two roles in system:
├─ USER
│   ├─ Can browse and search jobs
│   ├─ Can apply to jobs
│   ├─ Can view own applications
│   └─ CANNOT create/delete jobs
└─ ADMIN
    ├─ Can do everything USER can
    ├─ Can create new jobs
    ├─ Can delete jobs
    ├─ Can view all applicants
    └─ Can update application status

How it works:
├─ JWT token contains: email + role
├─ SecurityConfig defines endpoint rules:
│   ├─ @PostMapping("/api/jobs") → requireRole("ADMIN")
│   ├─ @PostMapping("/api/applications/{jobId}") → requireRole("USER")
│   └─ @GetMapping("/api/jobs") → permitAll()
└─ JwtAuthenticationFilter enforces these rules
```

### **4. Application Uniqueness**

```
Database constraint:
├─ UNIQUE (job_id, applicantEmail)
└─ Prevents duplicate applications

User scenario:
├─ User A applies to Job 5
│   └─ Creates: Application(jobId=5, email=userA@mail.com, status=APPLIED)
├─ User A clicks "Apply Now" again
│   └─ Backend checks constraint
│   └─ Constraint fails → 400 Bad Request
│   └─ UI shows: "Already Applied"
└─ User B can still apply to Job 5
    └─ Different email, so no conflict
```

### **5. Auto-Refresh Token Logic**

```
Timeline:
├─ 13:00 → User logs in
│   ├─ Stores accessToken (expires 13:15)
│   ├─ Stores refreshToken (expires 13:00 + 7 days)
│   ├─ Uses accessToken for API calls ✅
│   └─ All requests work
│
├─ 13:10 → User browsing jobs
│   ├─ accessToken still valid ✅
│   ├─ All requests work
│   └─ No issues
│
├─ 13:16 → User searches for jobs
│   ├─ accessToken expired ❌
│   ├─ Frontend gets 401 error
│   ├─ Response interceptor auto-calls refresh
│   ├─ Backend validates refreshToken
│   ├─ Issues new accessToken (expires 13:31)
│   ├─ Stores new tokens in localStorage
│   ├─ Retries original search request
│   └─ User sees results without page reload ✅
│
└─ 13:20 → User comes back after 7 days
    ├─ accessToken gone
    ├─ refreshToken expired (7 days passed) ❌
    ├─ Response interceptor tries to refresh
    ├─ Backend: refreshToken expired or not found
    ├─ Cannot issue new token
    ├─ Frontend redirects to /login
    └─ User must log in again
```

---

## 🧠 Understanding Key Concepts

### **Security Layers**

```
Layer 1: CORS (Cross-Origin Resource Sharing)
├─ Only allow requests from http://localhost:5173, 5174
├─ Prevents malicious sites from calling backend
└─ Configured in SecurityConfig

Layer 2: JWT Authentication
├─ Every request must have Authorization header
├─ Token must be valid and not expired
├─ JwtAuthenticationFilter validates

Layer 3: Role-Based Authorization
├─ After authentication, check if role has permission
├─ @PostMapping("/api/jobs") → only ADMIN can access
├─ @GetMapping("/api/jobs") → anyone can access
└─ Configured in SecurityConfig.authorizeHttpRequests()

Layer 4: Password Security
├─ Passwords hashed with BCrypt
├─ Cannot be reversed
└─ Compared during login
```

### **Data Flow on User Application**

```
User clicks "Apply Now" for Job #5
│
├─ Frontend (JobCard.jsx)
│  ├─ Checks localStorage for token
│  └─ POST /api/applications/5
│      └─ Header: Authorization: Bearer {token}
│
├─ Request travels to backend
│  ├─ JwtAuthenticationFilter runs
│  │  ├─ Extracts token from header
│  │  ├─ Validates signature
│  │  ├─ Checks expiration
│  │  ├─ Extracts email: "user@mail.com"
│  │  ├─ Sets in SecurityContext
│  │  └─ Request allowed to proceed
│  │
│  └─ ApplicationController.apply()
│     ├─ Gets email from Authentication object: "user@mail.com"
│     ├─ Calls ApplicationService.applyToJob(5, "user@mail.com")
│     │  │
│     │  ├─ Find job with ID = 5
│     │  ├─ Check UNIQUE constraint:
│     │  │   SELECT * FROM applications
│     │  │   WHERE job_id=5 AND applicantEmail='user@mail.com'
│     │  │   └─ No results → OK to proceed
│     │  │
│     │  ├─ Create Application entity:
│     │  │   Application {
│     │  │     jobId: 5,
│     │  │     applicantEmail: "user@mail.com",
│     │  │     appliedAt: 2026-02-19 14:30:00,
│     │  │     status: "APPLIED"
│     │  │   }
│     │  │
│     │  └─ Save to database
│     │     INSERT INTO applications (...)
│     │
│     └─ Return Application entity to frontend
│
├─ Response travels back to frontend
│  ├─ JobCard receives response
│  ├─ Updates state: setApplied(true)
│  └─ Button changes to "Applied ✅"
│
└─ User satisfied ✅
```

---

## 🐛 Common Issues & Solutions

### **Issue 1: CORS Error**
```
Error: "Access to XMLHttpRequest blocked by CORS policy"

Cause:
├─ Frontend trying to call backend
├─ Frontend URL not in CORS allowed list
└─ SecurityConfig only allows localhost:5173, 5174

Solution:
├─ Update SecurityConfig.corsConfigurationSource()
├─ Add your frontend URL to setAllowedOrigins()
└─ Restart backend
```

### **Issue 2: 401 Unauthorized**
```
Error: "Unauthorized" on every API call

Cause:
├─ accessToken not in localStorage
├─ accessToken expired
├─ Token malformed or tampered with
└─ Role doesn't have permission

Solution:
├─ Check localStorage in DevTools → Application tab
├─ Verify token exists: localStorage.getItem("accessToken")
├─ Try logging in again to get fresh tokens
└─ Check user role matches endpoint requirements
```

### **Issue 3: 400 Bad Request - Already Applied**
```
Error: "You already applied to this job"

Cause:
├─ Database UNIQUE constraint triggered
├─ (jobId, applicantEmail) combination exists
└─ Same user trying to apply twice

This is EXPECTED behavior ✅
├─ Shows JobCard handles it: setApplied(true)
└─ Button changes to "Applied ✅"
```

### **Issue 4: Token Not Refreshing**
```
Error: Redirects to login after 15 minutes even though refresh token valid

Cause:
├─ Response interceptor not triggering on 401
├─ refreshToken missing from localStorage
└─ Refresh endpoint not responding

Solution:
├─ Check Response Interceptor in axios.js
├─ Verify both tokens stored in localStorage
├─ Ensure refresh endpoint is accessible
└─ Check backend logs for errors
```

---

## 📊 Database Schema SQL

```sql
-- Users Table
CREATE TABLE users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('USER', 'ADMIN') NOT NULL
);

-- Jobs Table
CREATE TABLE jobs (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  company VARCHAR(255) NOT NULL,
  location VARCHAR(255) NOT NULL,
  description TEXT(2000),
  salary DOUBLE,
  job_type VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Applications Table (Many-to-Many concept)
CREATE TABLE applications (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  job_id BIGINT NOT NULL,
  applicant_email VARCHAR(255) NOT NULL,
  applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  status VARCHAR(50) DEFAULT 'APPLIED',
  FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
  UNIQUE KEY unique_application (job_id, applicant_email)
);

-- Refresh Tokens Table
CREATE TABLE refresh_tokens (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) NOT NULL,
  token TEXT NOT NULL,
  expiry_date TIMESTAMP NOT NULL
);
```

---

## 🎓 Learning Path

If you're new to this project, follow this order:

1. **Start with Architecture**
   - Read the Architecture diagram
   - Understand 3-tier split: Frontend → Backend → Database

2. **Understand Authentication**
   - Read the JWT flow section
   - How tokens are generated and validated

3. **Learn Database Schema**
   - Study the entity relationships
   - Understand foreign keys and constraints

4. **Explore Frontend Components**
   - How React pages are structured
   - How useEffect fetches data
   - How forms work

5. **Explore Backend Services**
   - How controllers handle requests
   - How services contain business logic
   - How repositories query database

6. **Follow Workflows**
   - User applying for job
   - Admin managing applications

7. **Deep Dive into Code**
   - Read actual files mentioned
   - Trace request/response flow

8. **Run and Test**
   - Start both frontend and backend
   - Try different user scenarios
   - Check browser DevTools and backend logs

---

## 🤔 Common Questions

**Q: Why do we need both Access Token and Refresh Token?**
A: Access token is short-lived (15 min) for security. Refresh token is long-lived (7 days) so user doesn't have to log in every 15 minutes. When access token expires, frontend uses refresh token to get a new one automatically.

**Q: What happens if refresh token expires?**
A: User is redirected to login page. They need to log in again to get new tokens.

**Q: Can a user have multiple applications?**
A: Yes, but only ONE application per job. The UNIQUE constraint on (job_id, applicantEmail) prevents duplicates.

**Q: How does admin see all applicants?**
A: When admin selects a job from dropdown, it calls GET /api/applications/job/{jobId} which returns all applications for that job.

**Q: Is password stored in database?**
A: No! Password is hashed with BCrypt and the hash is stored. Original password cannot be recovered.

**Q: Can regular USER access /api/jobs endpoint?**
A: Yes! GET /api/jobs is public (permitAll). But POST /api/jobs requires ADMIN role.

**Q: What if user tries to update an application status?**
A: SecurityConfig will return 403 Forbidden because role is not ADMIN.

**Q: How long does access token last?**
A: 15 minutes (900,000 milliseconds). After that, it expires and needs to be refreshed.

**Q: How do I add a new feature?**
A: Create Entity → Repository → Service → Controller. Follow the pattern used in the project.

---

## 🔗 File Links for Deep Dive

- Backend Authentication: [AuthController.java](../Job-portal-app/src/main/java/com/mani/Job_portal_app/controller/AuthController.java)
- Frontend Login: [Login.jsx](../job-portal-frontend/src/pages/Login.jsx)
- JWT Validation: [JwtUtil.java](../Job-portal-app/src/main/java/com/mani/Job_portal_app/util/JwtUtil.java)
- Security Config: [SecurityConfig.java](../Job-portal-app/src/main/java/com/mani/Job_portal_app/config/SecurityConfig.java)
- Auto Refresh Logic: [axios.js](../job-portal-frontend/src/api/axios.js)
- Job Application Flow: [JobCard.jsx](../job-portal-frontend/src/components/JobCard.jsx)
- Admin Dashboard: [AdminDashBoard.jsx](../job-portal-frontend/src/pages/AdminDashBoard.jsx)

---

**Now you understand how the entire Job Portal works! 🎉**

Start by running both applications and testing different user scenarios. Happy learning!
