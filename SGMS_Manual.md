# 📘 SGMS — Student Gymkhana Management System
## User & Installation Manual
**Version 1.0 | Indian Institute of Information Technology Guwahati**

---

## Table of Contents

1. [Introduction](#1-introduction)
2. [System Requirements](#2-system-requirements)
3. [Installation Steps](#3-installation-steps)
4. [Database Setup](#4-database-setup)
5. [How to Run](#5-how-to-run)
6. [User Roles & Login](#6-user-roles--login)
7. [Features Usage](#7-features-usage)
8. [Screenshots / UI Overview](#8-screenshots--ui-overview)

---

## 1. Introduction

The **Student Gymkhana Management System (SGMS)** is a web-based platform developed for the **Students' Gymkhana Council of IIIT Guwahati**. It digitalises the entire lifecycle of student club activities — from submitting an event proposal to final financial settlement.

### What SGMS Does

| Feature | Description |
|---------|-------------|
| Event Proposal | Club coordinators submit event proposals with budget details |
| Multi-Level Approval | Proposals pass through GS → Faculty → SA → ADSA → VP → President |
| Post-Event Reporting | Coordinators submit reports with attendee count, expenditure, and media links |
| Bill Settlement | Finance Office disburses advance funds and settles final bills |
| Board Management | Four boards (Technical, Cultural, Sports, Welfare) each with their own clubs |
| Role-Based Access | Each role sees only relevant data and actions |

### Boards and Clubs

| Board | Clubs |
|-------|-------|
| ⚙️ Technical Board | Programming Club, Techno Crats, Mavericks (ML Society) |
| 🎭 Cultural Board | Dance Club, Photography Club, Music Club, Movie Club, Literary Club, Quiz Club, Drama Club, Fine Arts Club, Reading Club |
| 🏆 Sports Board | Outdoor Club, Indoor Club |
| 🤝 Welfare Board | Eco & Outreach Club, Health Club, Girls' Empowerment Group (GEG) |

---

## 2. System Requirements

### Hardware Requirements

| Component | Minimum | Recommended |
|-----------|---------|-------------|
| RAM | 4 GB | 8 GB |
| Disk Space | 2 GB | 5 GB |
| Processor | Dual Core | Quad Core |

### Software Requirements

| Software | Version | Purpose |
|----------|---------|---------|
| Java JDK | 17+ (JDK 8+ minimum) | Run Spring Boot backend |
| MySQL Server | 8.0+ | Database |
| Maven | 3.6+ (bundled via `mvnw`) | Build tool |
| Web Browser | Chrome/Firefox/Edge (latest) | Frontend access |
| IDE (optional) | VS Code / IntelliJ / Eclipse | Development |

### Operating System

- ✅ Windows 10/11
- ✅ Ubuntu 20.04+
- ✅ macOS 12+

---

## 3. Installation Steps

### Step 1 — Install Java JDK

1. Download JDK 17 from [https://adoptium.net](https://adoptium.net)
2. Run the installer and follow the on-screen steps
3. Verify installation:
   ```bash
   java -version
   ```
   Expected output: `openjdk version "17.x.x ..."`

### Step 2 — Install MySQL Server

1. Download MySQL Installer from [https://dev.mysql.com/downloads/installer/](https://dev.mysql.com/downloads/installer/)
2. Select **MySQL Server 8.0** during installation
3. Set root password (note it down — you'll need it for configuration)
4. Verify installation:
   ```bash
   mysql --version
   ```

### Step 3 — Configure the Application

Open the file:
```
backend/src/main/resources/application.properties
```

Update username and password to match your MySQL installation:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/sgms?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC
spring.datasource.username=root
spring.datasource.password=YOUR_MYSQL_PASSWORD
server.port=8080
```

### Step 4 — Open Project in IDE (Optional)

**VS Code:**
1. Install the [Extension Pack for Java](https://marketplace.visualstudio.com/items?itemName=vscjava.vscode-java-pack)
2. `File → Open Folder` → select the `backend/` directory

**IntelliJ IDEA:**
1. `File → Open` → select `backend/pom.xml` → Open as Project

**Eclipse:**
1. `File → Import → Existing Maven Projects` → browse to `backend/`

---

## 4. Database Setup

The application uses **MySQL** with an auto-managed schema via Hibernate (`ddl-auto=update`). The database and tables are created automatically on first run.

### Manual Database Creation (if needed)

Connect to MySQL and run:
```sql
CREATE DATABASE IF NOT EXISTS sgms;
USE sgms;
```

### Import Seed Data (Optional)

If a `.sql` seed file is provided (e.g., `data.sql` in `backend/src/main/resources/`):
```bash
mysql -u root -p sgms < backend/src/main/resources/data.sql
```

Or use the PowerShell seed script included in the project root:
```powershell
.\seed_full.ps1
```

### Database Configuration Summary

| Setting | Value |
|---------|-------|
| Host | `localhost` |
| Port | `3306` |
| Database Name | `sgms` |
| Default Username | `root` |
| Backend API Port | `8080` |

---

## 5. How to Run

### Step 1 — Start MySQL Server

**Windows (Services):**
- Press `Win + R` → type `services.msc` → find **MySQL80** → click **Start**

**Windows (Command Line):**
```powershell
net start mysql80
```

**Linux/macOS:**
```bash
sudo systemctl start mysql
```

### Step 2 — Start the Backend

Navigate to the project root and run:

**Windows:**
```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

**Linux/macOS:**
```bash
cd backend
./mvnw spring-boot:run
```

✅ Backend is ready when you see:
```
Started SgmsApplication in X.XXX seconds
Tomcat started on port(s): 8080
```

The API is now available at: **http://localhost:8080**

### Step 3 — Open the Frontend

Open any of the HTML files directly in your browser. Start with:
```
index.html        ← Public home page
login.html        ← Login portal
```

> **Tip:** Use a local server like VS Code's **Live Server** extension for best results. Right-click `index.html` → *Open with Live Server*.

---

## 6. User Roles & Login

### Login Page

Navigate to `login.html`. Enter:
- **Gmail address** (any valid `@gmail.com` address)
- **Password** (any value for development)
- **Role** (select from dropdown)
- **Board / Club** (appears based on role selection)

### Available Roles

| Role | System Code | Description |
|------|-------------|-------------|
| **Club Coordinator** | `COORDINATOR` | Creates and manages event proposals for their club. Must select Board → Club. |
| **General Secretary** | `GS_BOARD` | Approves proposals from clubs within their board. Must select Board. |
| **Faculty Coordinator** | `FACULTY` | Faculty-level approver for a specific board. Must select Board. |
| **SA Office** | `SA` | Student Affairs office — institute-wide approver and report reviewer. |
| **ADSA** | `ADSA` | Assistant Director of Student Affairs. Senior approval authority. |
| **Vice President** | `VP` | Gymkhana VP. Near-final approver in the chain. |
| **President** | `PRESIDENT` | Top-level approver. Final authority on all proposals. |
| **Finance Office** | `FINANCE_OFFICE` | Disburses advance funds and settles final bills after event completion. |

### Approval Workflow Chain

```
COORDINATOR → GS_BOARD → FACULTY → SA → ADSA → VP → PRESIDENT
                                                         ↓
                                              Finance Office (Settlement)
```

---

## 7. Features Usage

### 7.1 Submit an Event Proposal (Coordinator)

1. Log in as **Club Coordinator** (select your board and club)
2. From the dashboard, click **"Create New Proposal"** or navigate to `createproposal.html`
3. Fill in the event details:
   - Event Title & Description
   - Event Date & Venue
   - Expected Participants
   - Budget Required (Advance Amount Requested)
   - Sponsor Amounts & Collected Funds (if any)
4. Click **"Submit Proposal"**
5. The proposal is routed to the GS of your board for approval

### 7.2 Approve / Reject a Proposal (GS / Faculty / SA / ADSA / VP / President)

1. Log in with your respective role
2. Navigate to **"Pending Approvals"** from the sidebar or go to `pendingapprovals.html`
3. View the list of proposals waiting for your action
4. Click on a proposal to see full details (`proposal_details.html`)
5. Click **"Approve"** or **"Reject"**
   - If rejected, the proposal is returned to the coordinator
   - If approved, the proposal moves to the next approval level

### 7.3 Submit a Post-Event Report (Coordinator)

After the event date has passed and the proposal is fully approved:

1. Log in as **Club Coordinator**
2. Navigate to **"Past Events"** (`pastevents.html`) or **"My Proposals"** (`myproposal.html`)
3. Find the event and click **"Submit Report"**
4. On `submitreport.html`, fill in:
   - **Total Attendees** — number of participants
   - **Actual Expenditure (₹)** — total amount spent
   - **Event Highlights & Outcomes** — brief summary
   - **Drive Link** — Google Drive link with photos, invoices, bills
5. Click **"Submit Report to SA Office"**
6. The report is forwarded to SA Office for verification

### 7.4 Submit Bills for Settlement (Coordinator)

After the event report is accepted:

1. Navigate to **"My Proposals"** → find the approved event
2. Click **"Submit Bills"** / navigate to `bill_settlement.html`
3. Provide bill details including:
   - Actual expenses breakdown
   - Invoice/receipt drive links
4. Submit — the request is sent to the Finance Office

### 7.5 Settle Funds (Finance Office)

1. Log in as **Finance Office**
2. Dashboard shows events pending financial settlement
3. Navigate to **"Finance Dashboard"** or `faculty_finance.html`
4. View the settlement list — events with submitted bills appear here
5. Review the bill details and click **"Settle Funds"**
6. Confirm the advance and final payment — status updates to **COMPLETED**

### 7.6 View Event History

- **All users:** Navigate to `pastevents.html` to see event history
- **Coordinators:** See only their club's events
- **GS/Faculty:** See all events within their board
- **SA/VP/President:** See all institute-wide events

### 7.7 Board Reports

- Navigate to `board_reports.html` to view summarized financial and event data per board
- Available to: GS, Faculty, SA, VP, President, Finance Office

---

## 8. Screenshots / UI Overview

### 8.1 Home Page (`index.html`)
The public-facing landing page displays:
- Four board cards: Technical, Cultural, Sports, Welfare
- Most recent approved events loaded from the backend
- Top navigation with "Login to SGMS" button

### 8.2 Login Page (`login.html`)
A clean login card with:
- Gmail input field
- Password field
- Role selector dropdown
- Dynamic Board and Club dropdowns (shown only for relevant roles)

### 8.3 Dashboard (`dashboard.html`)
After login, the role-based dashboard shows:
- **Dark sidebar** with navigation links tailored to the logged-in role
- **Stats cards** — counts of proposals, pending approvals, etc.
- **Recent Active Proposals** table
- **Upcoming Deadlines** panel
- **Quick Actions** panel

### 8.4 Create Proposal (`createproposal.html`)
A multi-field form for event coordinators:
- Event name, description, date, venue
- Budget breakdown (requested funds, sponsors, collected)
- Advance amount requested

### 8.5 Pending Approvals (`pendingapprovals.html`)
For approvers: a filterable list of proposals awaiting action with Approve/Reject buttons.

### 8.6 Proposal Details (`proposal_details.html`)
Full event details view including:
- All proposal fields
- Current approval status timeline
- Budget breakdown
- Action buttons (context-sensitive based on role and status)

### 8.7 Submit Report (`submitreport.html`)
Post-event report form for coordinators:
- Attendees count, actual expenditure
- Highlights text area
- Google Drive link for media

### 8.8 Finance Dashboard (`faculty_finance.html`)
Finance Office interface:
- Board-wise budget overview
- List of events pending financial settlement
- "Settle Funds" action button per event

---

## Appendix A — API Endpoints Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/events` | Fetch all proposals |
| GET | `/api/events/{id}` | Fetch proposal details |
| POST | `/api/events` | Create new proposal |
| PUT | `/api/events/{id}/approve` | Approve a proposal |
| PUT | `/api/events/{id}/reject` | Reject a proposal |
| POST | `/api/events/{id}/report` | Submit post-event report |
| POST | `/api/events/{id}/settle` | Initiate bill settlement |
| GET | `/api/finance/settlements` | Get pending settlements (Finance Office) |

---

## Appendix B — Troubleshooting

| Problem | Likely Cause | Fix |
|---------|-------------|-----|
| Backend fails to start | MySQL not running | Start MySQL service |
| `Access denied for user 'root'` | Wrong DB password | Update `application.properties` |
| Frontend shows no data | Backend not running | Start backend first on port 8080 |
| CORS error in browser | Backend not on port 8080 | Check `server.port=8080` |
| Login redirects back | Session not saved | Use a browser that supports sessionStorage (not file:// in some browsers) |
| `Settle Funds` button missing | Proposal not in REPORT_SUBMITTED state | Coordinator must submit report first |

---

*Document prepared for SGMS v1.0 — IIIT Guwahati Gymkhana Council*
