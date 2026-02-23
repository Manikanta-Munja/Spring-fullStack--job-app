# 📋 Job Portal Application - Complete Documentation

**Date:** February 18, 2026  
**Project Type:** Full Stack Web Application  
**Tech Stack:** React + Spring Boot + MySQL

---

## 🎯 Project Overview

A comprehensive job portal web application where:
- **Users** can browse jobs and apply for positions
- **Admins** can manage job postings and review applications
- Secure authentication with JWT tokens and role-based access control

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────┐
│         Frontend (React + Vite)         │
│         Running on Port 5174            │
└────────────────┬────────────────────────┘
                 │ HTTP Requests
                 │ (Axios with JWT)
                 ↓
┌─────────────────────────────────────────┐
│      Backend (Spring Boot 4.0.2)        │
│      Running on Port 8080               │
└────────────────┬────────────────────────┘
                 │ SQL Queries
                 ↓
┌─────────────────────────────────────────┐
│         MySQL Database                  │
└─────────────────────────────────────────┘
```

---

## 🔐 Authentication & Authorization

### JWT Token Flow

```
1. User Login
   ├─ Email + Password sent to backend
   └─ Backend validates credentials

2. Token Generation
   ├─ Access Token (short-lived, carries user email + role)
   ├─ Refresh Token (7 days validity, stored in database)
   └─ Both sent to frontend with User Role

3. Token Storage
   ├─ accessToken → localStorage
   ├─ refreshToken → localStorage
   └─ role → localStorage

4. Authenticated Requests
   ├─ Every API request includes: Authorization: Bearer {accessToken}
   └─ JwtAuthenticationFilter validates token on backend

5. Auto Token Refresh
   ├─ When access token expires (401 error)
   ├─ Frontend automatically requests new token using refresh token
   ├─ New tokens generated and stored
   └─ Original request retried

6. Session Expiry
   ├─ If refresh token also expired or invalid
   ├─ All tokens cleared
   └─ User redirected to login
```

### Role-Based Access Control (RBAC)

#### User Role
| Feature | Endpoint | Method |
|---------|----------|--------|
| Browse all jobs | `/api/jobs` | GET |
| Apply for a job | `/api/applications/{jobId}` | POST |
| View own applications | `/api/applications/my` | GET |
| Check if already applied | `/api/applications/check/{jobId}` | GET |

#### Admin Role
| Feature | Endpoint | Method |
|---------|----------|--------|
| Create job posting | `/api/jobs` | POST |
| Delete job posting | `/api/jobs/{id}` | DELETE |
| View job applicants | `/api/applications/job/{jobId}` | GET |
| Update application status | `/api/applications/{id}/status?status=SHORTLISTED` | PUT |

---

## 📁 Backend Project Structure

```
Job-portal-app/
│
├── src/main/java/com/mani/Job_portal_app/
│   │
│   ├── controller/
│   │   ├── AuthController.java
│   │   │   └─ POST /api/auth/login
│   │   │   └─ POST /api/auth/register
│   │   │   └─ POST /api/auth/refresh
│   │   │   └─ POST /api/auth/logout
│   │   │
│   │   ├── JobController.java
│   │   │   └─ GET /api/jobs (all jobs)
│   │   │   └─ GET /api/jobs/{id} (single job)
│   │   │   └─ POST /api/jobs (create - ADMIN only)
│   │   │   └─ DELETE /api/jobs/{id} (delete - ADMIN only)
│   │   │
│   │   ├── ApplicationController.java
│   │   │   └─ POST /api/applications/{jobId} (apply)
│   │   │   └─ GET /api/applications/my (user's applications)
│   │   │   └─ GET /api/applications/check/{jobId} (check if applied)
│   │   │   └─ GET /api/applications/job/{jobId} (view applicants - ADMIN)
│   │   │   └─ PUT /api/applications/{id}/status (update status - ADMIN)
│   │   │
│   │   ├── AdminController.java
│   │   │   └─ Admin-specific endpoints
│   │   │
│   │   └── UserController.java
│   │       └─ User profile endpoints
│   │
│   ├── service/
│   │   ├── UserService.java
│   │   │   ├─ register(RegisterRequest)
│   │   │   ├─ login(LoginRequest) → AuthResponse
│   │   │   ├─ refresh(String refreshToken) → AuthResponse
│   │   │   └─ logout(String refreshToken)
│   │   │
│   │   ├── JobService.java
│   │   │   ├─ createJob(JobRequest) → Job
│   │   │   ├─ getAllJobs() → List<Job>
│   │   │   ├─ getJobById(Long id) → Job
│   │   │   └─ deleteJob(Long id) [Cascades to Applications]
│   │   │
│   │   └── ApplicationService.java
│   │       ├─ applyToJob(jobId, email) → Application
│   │       ├─ getMyApplications(email) → List<Application>
│   │       ├─ getApplicationsForJob(jobId) → List<Application>
│   │       ├─ updateStatus(applicationId, status) → Application
│   │       └─ hasApplied(jobId, email) → boolean
│   │
│   ├── entity/
│   │   ├── User.java
│   │   │   ├─ id (Long)
│   │   │   ├─ name (String)
│   │   │   ├─ email (String, unique)
│   │   │   ├─ password (String, bcrypt encrypted)
│   │   │   ├─ role (Enum: USER, ADMIN)
│   │   │   └─ relationships: (1) → (*) Application, RefreshToken
│   │   │
│   │   ├── Job.java
│   │   │   ├─ id (Long)
│   │   │   ├─ title (String)
│   │   │   ├─ company (String)
│   │   │   ├─ location (String)
│   │   │   ├─ description (String, max 2000 chars)
│   │   │   ├─ salary (Double)
│   │   │   ├─ jobType (String)
│   │   │   ├─ createdAt (LocalDateTime)
│   │   │   ├─ applications (List, @JsonIgnore - prevents circular ref)
│   │   │   └─ cascade delete enabled
│   │   │
│   │   ├── Application.java
│   │   │   ├─ id (Long)
│   │   │   ├─ applicantEmail (String)
│   │   │   ├─ job (Job reference)
│   │   │   ├─ appliedAt (LocalDateTime)
│   │   │   ├─ status (String: APPLIED, SHORTLISTED, REJECTED)
│   │   │   └─ unique constraint on (jobId, applicantEmail)
│   │   │
│   │   ├── RefreshToken.java
│   │   │   ├─ id (Long)
│   │   │   ├─ email (String)
│   │   │   ├─ token (String, UUID-based)
│   │   │   └─ expiryDate (LocalDateTime, +7 days from creation)
│   │   │
│   │   └── Role.java (Enum)
│   │       ├─ USER
│   │       └─ ADMIN
│   │
│   ├── repository/
│   │   ├── UserRepository.java
│   │   │   └─ findByEmail(String email)
│   │   │
│   │   ├── JobRepository.java
│   │   │   └─ Standard JPA methods
│   │   │
│   │   ├── ApplicationRepository.java
│   │   │   ├─ findByJobIdAndApplicantEmail(Long jobId, String email)
│   │   │   ├─ findByApplicantEmail(String email)
│   │   │   ├─ findByJobId(Long jobId)
│   │   │   └─ existsByJobIdAndApplicantEmail(Long jobId, String email)
│   │   │
│   │   └── RefreshTokenRepository.java
│   │       ├─ findByToken(String token)
│   │       ├─ deleteByEmail(String email)
│   │       └─ findByToken with expiry check
│   │
│   ├── config/
│   │   ├── SecurityConfig.java
│   │   │   ├─ CORS configuration (allows localhost:5173, 5174)
│   │   │   ├─ JWT authentication filter
│   │   │   ├─ RBAC authorization rules
│   │   │   ├─ CSRF disabled for stateless API
│   │   │   └─ password encoder (BCrypt)
│   │   │
│   │   └── CustomUserDetailsService.java
│   │       └─ Loads user details for authentication
│   │
│   └── util/
│       ├── JwtUtil.java
│       │   ├─ generateAccessToken(email, role)
│       │   ├─ generateRefreshToken(email)
│       │   ├─ extractEmail(token)
│       │   ├─ validateToken(token)
│       │   └─ Uses JJWT library
│       │
│       └── JwtAuthenticationFilter.java
│           ├─ Intercepts every request
│           ├─ Validates Authorization header
│           ├─ Extracts user from token
│           └─ Sets SecurityContext for authentication
│
└── pom.xml (Maven dependencies)
    ├─ Spring Boot Starter Web
    ├─ Spring Security
    ├─ Spring Data JPA
    ├─ MySQL Connector
    ├─ JJWT (JWT library)
    ├─ Lombok
    └─ Jackson (JSON processing)
```

---

## 🎨 Frontend Project Structure

```
job-portal-frontend/
│
├── src/
│   │
│   ├── pages/
│   │   ├── Home.jsx
│   │   │   └─ Landing page with project description
│   │   │
│   │   ├── Jobs.jsx
│   │   │   ├─ Fetches: GET /api/jobs
│   │   │   ├─ Displays list of JobCards
│   │   │   └─ Shows loading spinner and error states
│   │   │
│   │   ├── JobCard.jsx (component)
│   │   │   ├─ Props: job object
│   │   │   ├─ On mount: checks if user already applied
│   │   │   ├─ OnClick: POST /api/applications/{jobId}
│   │   │   ├─ Shows: Job title, company, location, salary
│   │   │   └─ Button: "Apply Now" or "Applied ✅"
│   │   │
│   │   ├── MyApplications.jsx
│   │   │   ├─ Protected route (checks token)
│   │   │   ├─ Fetches: GET /api/applications/my
│   │   │   ├─ Card layout showing all user's applications
│   │   │   ├─ Shows: Job title, company, location, status, applied date
│   │   │   └─ Status colors: APPLIED (blue), SHORTLISTED (green), REJECTED (red)
│   │   │
│   │   ├── AdminDashBoard.jsx
│   │   │   ├─ Protected route (only ADMIN role)
│   │   │   ├─ Left side: List of all jobs
│   │   │   │   ├─ Add Job button (form)
│   │   │   │   ├─ Delete button for each job
│   │   │   │   └─ View Applicants button
│   │   │   ├─ Right side: Applicants for selected job
│   │   │   │   ├─ Shows applicant email and applied date
│   │   │   │   ├─ Current status badge
│   │   │   │   └─ Shortlist/Reject buttons
│   │   │   └─ PUT /api/applications/{id}/status?status=SHORTLISTED
│   │   │
│   │   ├── Login.jsx
│   │   │   ├─ Form: Email, Password
│   │   │   ├─ POST /api/auth/login
│   │   │   ├─ Stores: accessToken, refreshToken, role (localStorage)
│   │   │   └─ Redirects to /jobs on success
│   │   │
│   │   └── Register.jsx
│   │       ├─ Form: Name, Email, Password, Role selection
│   │       ├─ POST /api/auth/register
│   │       └─ Redirects to login on success
│   │
│   ├── components/
│   │   ├── Navbar.jsx
│   │   │   ├─ Dynamic links based on authentication
│   │   │   ├─ Links for USER:
│   │   │   │   ├─ Home
│   │   │   │   ├─ Jobs
│   │   │   │   └─ My Applications
│   │   │   ├─ Links for ADMIN:
│   │   │   │   ├─ Home
│   │   │   │   ├─ Jobs
│   │   │   │   └─ Admin Dashboard
│   │   │   ├─ Logout button (when logged in)
│   │   │   ├─ Login/Register buttons (when not logged in)
│   │   │   └─ Hamburger menu for mobile
│   │   │
│   │   ├── ProtectedRoute.jsx
│   │   │   ├─ Wrapper component for protected pages
│   │   │   ├─ Checks: localStorage.accessToken
│   │   │   └─ Redirects to /login if not authenticated
│   │   │
│   │   ├── SearchBar.jsx
│   │   │   └─ Search functionality (future enhancement)
│   │   │
│   │   └── Footer.jsx
│   │       └─ Footer component
│   │
│   ├── api/
│   │   └── axios.js
│   │       ├─ Base URL: http://localhost:8080/api
│   │       ├─ Request Interceptor:
│   │       │   └─ Attaches Authorization: Bearer {accessToken}
│   │       ├─ Response Interceptor:
│   │       │   ├─ On 401 error: auto-refresh token
│   │       │   ├─ Updates: accessToken, refreshToken, role
│   │       │   ├─ Retries original request
│   │       │   └─ Redirects to /login if refresh fails
│   │       └─ Clears role on logout
│   │
│   ├── App.jsx
│   │   ├─ Routes:
│   │   │   ├─ / → Home
│   │   │   ├─ /jobs → Jobs (public)
│   │   │   ├─ /login → Login
│   │   │   ├─ /register → Register
│   │   │   ├─ /my-applications → MyApplications (protected)
│   │   │   └─ /admin-dashboard → AdminDashBoard (protected)
│   │   └─ Navbar and routing setup
│   │
│   ├── App.css / index.css
│   │   └─ Bootstrap + custom styling
│   │
│   └── main.jsx
│       └─ React entry point
│
├── index.html
├── package.json
│   └─ React, React Router, Axios, Bootstrap, Vite
├── vite.config.js
└── eslint.config.js
```

---

## 🔄 Data Flow Examples

### Example 1: User Applies for a Job

```
1. User sees JobCard on /jobs page
   └─ Shows job: title, company, location, salary

2. User clicks "Apply Now" button
   └─ JobCard.jsx handleApply() triggered

3. Frontend sends request:
   POST /api/applications/5
   Authorization: Bearer eyJhbGciOiJIUzI1NiIs...

4. Backend processes:
   ├─ JwtAuthenticationFilter validates token
   ├─ ApplicationController receives request
   ├─ ApplicationService.applyToJob() called
   ├─ Checks if already applied (unique constraint)
   ├─ Creates Application record with:
   │   ├─ jobId: 5
   │   ├─ applicantEmail: user@example.com (from JWT)
   │   ├─ appliedAt: current timestamp
   │   └─ status: "APPLIED"
   └─ Returns Application object

5. Frontend updates UI:
   ├─ Button changes to "Applied ✅" (disabled)
   └─ Shows confirmation message

6. Application appears in:
   ├─ User's "My Applications" page
   └─ Admin's "Applicants" list for that job
```

### Example 2: Admin Updates Application Status

```
1. Admin navigates to Admin Dashboard
   ├─ GET /api/jobs → shows all jobs
   └─ Checks user role (must be ADMIN)

2. Admin clicks "View Applicants" for a job
   └─ GET /api/applications/job/5 → shows list

3. Admin sees applicant with status "APPLIED"
   └─ Clicks "✅ Shortlist" button

4. Frontend sends request:
   PUT /api/applications/12/status?status=SHORTLISTED
   Authorization: Bearer eyJhbGciOiJIUzI1NiIs...

5. Backend processes:
   ├─ Validates admin role (RBAC)
   ├─ ApplicationService.updateStatus() called
   ├─ Finds Application with id=12
   ├─ Updates status = "SHORTLISTED"
   └─ Returns updated Application

6. Admin sees:
   ├─ Applicant status changes to "SHORTLISTED"
   └─ Status badge turns green

7. User sees in "My Applications":
   └─ Their application status updated to "SHORTLISTED"
```

### Example 3: Token Auto-Refresh

```
1. User logged in, makes API request
   ├─ accessToken in Authorization header
   └─ accessToken valid for 15 minutes

2. Access token expires after 15 minutes
   └─ Next API request fails with 401 error

3. Axios interceptor catches 401:
   ├─ Extracts refreshToken from localStorage
   └─ Sends: POST /api/auth/refresh
      {refreshToken: "uuid-..."}

4. Backend checks RefreshToken:
   ├─ Token exists in database
   ├─ Expiry date not passed (7 days)
   ├─ Deletes old token (rotation)
   ├─ Generates NEW:
   │   ├─ accessToken (15 min validity)
   │   ├─ refreshToken (7 days validity)
   │   └─ role
   └─ Returns both tokens

5. Frontend updates localStorage:
   ├─ accessToken = new token
   ├─ refreshToken = new token
   └─ role = preserved

6. Original request retried:
   ├─ Uses new accessToken
   └─ Succeeds

7. User never knows token expired!
   └─ Seamless experience
```

---

## 🛡️ Security Features Explained

### 1. Password Hashing (BCrypt)
```
User registers with password: "MyPassword123"
   ↓
Backend hashes: $2a$10$Salt+Hash = "lxDH5vg2D0lxDH5vg2D0..."
   ↓
Stores hash in database (NOT original password)
   ↓
Login: compare provided password hash with stored hash
   ↓
If match → authentication successful
```

### 2. JWT Token Structure
```
accessToken = Header.Payload.Signature
   ├─ Header: {alg: "HS256", typ: "JWT"}
   ├─ Payload: {email: "user@example.com", role: "USER", iat: 1234567, exp: 1234667}
   └─ Signature: HMAC-SHA256(Header.Payload, secret)
```

### 3. CORS (Cross-Origin Resource Sharing)
```
Frontend (localhost:5174) sends request to Backend (localhost:8080)
   ↓
Browser checks CORS policy
   ↓
Backend responds with:
   Access-Control-Allow-Origin: http://localhost:5174
   ├─ Allows request
   └─ Other origins blocked
```

### 4. Role-Based Access Control
```
Request: POST /api/jobs (Create job)
   ├─ Check user role from JWT token
   ├─ If role = ADMIN → Allow
   ├─ If role = USER → Deny (403 Forbidden)
   └─ If no token → Deny (401 Unauthorized)
```

---

## 📊 Database Schema

### Users Table
| Column | Type | Constraints |
|--------|------|-------------|
| id | BIGINT | PRIMARY KEY, AUTO_INCREMENT |
| name | VARCHAR(255) | NOT NULL |
| email | VARCHAR(255) | NOT NULL, UNIQUE |
| password | VARCHAR(255) | NOT NULL (bcrypt hash) |
| role | VARCHAR(20) | NOT NULL, DEFAULT 'USER' |

### Jobs Table
| Column | Type | Constraints |
|--------|------|-------------|
| id | BIGINT | PRIMARY KEY, AUTO_INCREMENT |
| title | VARCHAR(255) | NOT NULL |
| company | VARCHAR(255) | NOT NULL |
| location | VARCHAR(255) | NOT NULL |
| description | VARCHAR(2000) | |
| salary | DOUBLE | |
| job_type | VARCHAR(50) | |
| created_at | DATETIME | NOT NULL |

### Applications Table
| Column | Type | Constraints |
|--------|------|-------------|
| id | BIGINT | PRIMARY KEY, AUTO_INCREMENT |
| job_id | BIGINT | FOREIGN KEY → jobs(id), ON DELETE CASCADE |
| applicant_email | VARCHAR(255) | NOT NULL, FOREIGN KEY → users(email) |
| applied_at | DATETIME | NOT NULL |
| status | VARCHAR(50) | NOT NULL (APPLIED, SHORTLISTED, REJECTED) |
| UNIQUE | (job_id, applicant_email) | Prevents duplicate applications |

### RefreshTokens Table
| Column | Type | Constraints |
|--------|------|-------------|
| id | BIGINT | PRIMARY KEY, AUTO_INCREMENT |
| email | VARCHAR(255) | NOT NULL |
| token | VARCHAR(500) | NOT NULL, UNIQUE (UUID) |
| expiry_date | DATETIME | NOT NULL (+7 days) |

---

## 🚀 How to Run

### Backend
```bash
cd Job-portal-app
mvn clean install
mvn spring-boot:run
# Runs on http://localhost:8080
```

### Frontend
```bash
cd job-portal-frontend
npm install
npm run dev
# Runs on http://localhost:5174
```

### Database
```sql
-- MySQL setup required
CREATE DATABASE jobportal;
USE jobportal;

-- Tables auto-created by JPA Hibernate
-- Just ensure MySQL is running
```

---

## ✨ Key Features Summary

| Feature | User | Admin |
|---------|------|-------|
| Browse jobs | ✅ | ✅ |
| Apply for jobs | ✅ | ✅ |
| View own applications | ✅ | ✅ |
| Create job postings | ❌ | ✅ |
| Delete job postings | ❌ | ✅ |
| View applicants | ❌ | ✅ |
| Update applicant status | ❌ | ✅ |
| Auto token refresh | ✅ | ✅ |
| Role-based navigation | ✅ | ✅ |

---

## 🔧 Technology Stack Details

### Backend
- **Spring Boot 4.0.2**: Web framework
- **Spring Security**: Authentication & Authorization
- **Spring Data JPA**: ORM (Object-Relational Mapping)
- **MySQL**: Database
- **JJWT**: JWT token generation/validation
- **BCrypt**: Password hashing
- **Lombok**: Reduces boilerplate code
- **Maven**: Dependency management

### Frontend
- **React 18**: UI framework
- **Vite**: Build tool (fast development server)
- **React Router**: Client-side routing
- **Axios**: HTTP client with interceptors
- **Bootstrap 5**: CSS framework
- **JavaScript ES6+**: Modern JavaScript

---

## 📝 Important Fixes Applied

1. ✅ **Circular Reference Fix**: Added `@JsonIgnore` to Job.applications
2. ✅ **Cascade Delete**: Job deletion cascades to Applications
3. ✅ **CORS Configuration**: Updated to allow port 5174
4. ✅ **Auto Token Refresh**: Returns role in refresh response
5. ✅ **Role-Based Navigation**: Dynamic navbar based on user role
6. ✅ **Duplicate Application Check**: Prevents users from applying twice

---

## 🎓 Learning Points

1. **JWT Authentication**: Stateless, token-based authentication
2. **RBAC**: Different features based on user roles
3. **Cascade Delete**: Parent deletion cascades to children
4. **JSON Serialization**: @JsonIgnore prevents circular references
5. **Token Rotation**: Security best practice for refresh tokens
6. **CORS**: Securing cross-origin requests
7. **Axios Interceptors**: Auto-refresh and error handling
8. **Spring Security**: Securing Spring Boot applications

---

**End of Documentation**

*For questions or clarifications, refer to specific sections above.*
