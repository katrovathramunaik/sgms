# 🎓 SGMS — Student Gymkhana Management System

> A web-based platform for the **Students' Gymkhana Council, IIIT Guwahati** to digitally manage the full lifecycle of student club events — from proposal submission to financial settlement.

---

## ✨ Features

- 📋 **Event Proposal Submission** — Club coordinators submit proposals with full budget details
- ✅ **Multi-Level Approval Workflow** — GS → Faculty → SA → ADSA → VP → President
- 📊 **Post-Event Reporting** — Submit attendee count, expenditure, and media links
- 💰 **Bill Settlement** — Finance Office disburses funds and closes events financially
- 🔐 **Role-Based Access Control** — 8 distinct roles, each seeing only relevant data
- 🏛️ **4 Boards, 14+ Clubs** — Technical, Cultural, Sports, Welfare

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | HTML, CSS, JavaScript |
| Backend | Java 17, Spring Boot 3 |
| Database | MySQL 8 |
| Build Tool | Maven (bundled via `mvnw`) |

---

## ⚙️ Prerequisites

Make sure the following are installed before running:

- [Java JDK 17+](https://adoptium.net)
- [MySQL Server 8.0+](https://dev.mysql.com/downloads/installer/)
- A modern browser (Chrome / Edge / Firefox)
- *(Optional)* [VS Code](https://code.visualstudio.com) with Live Server extension

---

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/katrovathramunaik/sgms.git
cd sgms
```

### 2. Configure the database

Open `backend/src/main/resources/application.properties` and update:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/sgms?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC
spring.datasource.username=root
spring.datasource.password=YOUR_MYSQL_PASSWORD
server.port=8080
```

### 3. Start the backend

**Windows:**
```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

**Linux / macOS:**
```bash
cd backend
./mvnw spring-boot:run
```

✅ Ready when you see: `Tomcat started on port(s): 8080`

### 4. Open the frontend

Open `index.html` in your browser, or use **VS Code → Live Server** for best results.

---

## 👥 User Roles

| Role | Code | Description |
|------|------|-------------|
| Club Coordinator | `COORDINATOR` | Submits proposals, reports, and bills |
| General Secretary | `GS_BOARD` | Board-level first approver |
| Faculty Coordinator | `FACULTY` | Faculty-level approver per board |
| SA Office | `SA` | Institute-wide approver |
| ADSA | `ADSA` | Senior approval authority |
| Vice President | `VP` | Near-final approver |
| President | `PRESIDENT` | Final approval authority |
| Finance Office | `FINANCE_OFFICE` | Processes fund disbursements |

---

## 🏛️ Boards & Clubs

| Board | Clubs |
|-------|-------|
| ⚙️ Technical | Programming Club, Techno Crats, Mavericks (ML Society) |
| 🎭 Cultural | Dance, Photography, Music, Movie, Literary, Quiz, Drama, Fine Arts, Reading |
| 🏆 Sports | Outdoor Club, Indoor Club |
| 🤝 Welfare | Eco & Outreach, Health Club, Girls' Empowerment Group (GEG) |

---

## 📖 Documentation

See [`SGMS_Manual.html`](./SGMS_Manual.html) for the full **User & Installation Manual**, including:
- Step-by-step installation guide
- Database setup instructions
- Complete features walkthrough
- API reference & troubleshooting guide

---

## 🔄 Approval Workflow

```
Coordinator → GS Board → Faculty → SA Office → ADSA → VP → President → Finance Office
```

---

## 📄 License

This project was developed as part of an academic project at **IIIT Guwahati**.
