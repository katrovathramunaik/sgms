// dashboard.js - Dynamic role-based SGMS dashboard logic

document.addEventListener("DOMContentLoaded", () => {
    const role = sessionStorage.getItem("role");
    const userId = sessionStorage.getItem("userId") || "1";
    const userName = sessionStorage.getItem("name") || "Gymkhana User";

    if (!role) {
        window.location.href = "login.html";
        return;
    }

    // Initialize Sidebar & Profile info
    document.getElementById("userNameLabel").innerText = userName;
    document.getElementById("userRoleLabel").innerText = role.replace(/_/g, ' ');
    document.getElementById("userInitial").innerText = userName.charAt(0);
    document.getElementById("welcomeText").innerText = `Welcome back, ${userName.split(' ')[0]}`;

    initSidebarLinks(role);
    fetchDashboardData(role, userId);
});

function initSidebarLinks(role) {
    const linkBox = document.getElementById("dynamicLinks");
    let links = "";

    if (role === "COORDINATOR" || role === "CLUB_COORDINATOR") {
        links += `<a href="createproposal.html" class="nav-item"><i class="fas fa-plus-circle"></i> Create Event</a>`;
        links += `<a href="myproposal.html" class="nav-item"><i class="fas fa-list-ul"></i> My Proposals</a>`;
        links += `<a href="my_approvals.html" class="nav-item"><i class="fas fa-tasks"></i> My Approvals</a>`;
        links += `<a href="pastevents.html" class="nav-item"><i class="fas fa-check-double"></i> Completed Events</a>`;
    } else if (role === "GS" || role === "GS_BOARD") {
        links += `<a href="createproposal.html" class="nav-item"><i class="fas fa-plus-circle"></i> Create Event</a>`;
        links += `<a href="myproposal.html" class="nav-item"><i class="fas fa-list-ul"></i> My Proposals</a>`;
        links += `<a href="pendingapprovals.html" class="nav-item"><i class="fas fa-stamp"></i> Pending Approvals</a>`;
        links += `<a href="my_approvals.html" class="nav-item"><i class="fas fa-tasks"></i> My Approvals</a>`;
        links += `<a href="board_reports.html" class="nav-item"><i class="fas fa-chart-line"></i> Board Analytics</a>`;
        links += `<a href="pastevents.html" class="nav-item"><i class="fas fa-history"></i> Board History</a>`;
    } else if (role === "VICE_PRESIDENT" || role === "PRESIDENT" || role === "VP") {
        links += `<a href="pendingapprovals.html" class="nav-item"><i class="fas fa-user-check"></i> Pending Approvals</a>`;
        links += `<a href="my_approvals.html" class="nav-item"><i class="fas fa-tasks"></i> My Approvals</a>`;
        links += `<a href="board_reports.html" class="nav-item"><i class="fas fa-university"></i> Institute Overview</a>`;
        links += `<a href="pastevents.html" class="nav-item"><i class="fas fa-globe"></i> Global History</a>`;
    } else if (role === "SA" || role === "SA_OFFICE") {
        links += `<a href="pendingapprovals.html" class="nav-item"><i class="fas fa-folder-open"></i> Verification Panel</a>`;
        links += `<a href="counselling.html" class="nav-item"><i class="fas fa-users"></i> Counselling</a>`;
        links += `<a href="faculty_finance.html" class="nav-item"><i class="fas fa-wallet"></i> Financial Records</a>`;
        links += `<a href="my_approvals.html" class="nav-item"><i class="fas fa-tasks"></i> My Approvals</a>`;
        links += `<a href="pastevents.html" class="nav-item"><i class="fas fa-history"></i> Past Events & Reports</a>`;
    } else if (role === "FACULTY" || role === "FACULTY_COORDINATOR") {
        links += `<a href="pendingapprovals.html" class="nav-item"><i class="fas fa-eye"></i> Review Board Events</a>`;
        links += `<a href="faculty_finance.html" class="nav-item"><i class="fas fa-wallet"></i> Financial Records</a>`;
        links += `<a href="my_approvals.html" class="nav-item"><i class="fas fa-tasks"></i> My Approvals</a>`;
        links += `<a href="pastevents.html" class="nav-item"><i class="fas fa-history"></i> Board History</a>`;
    } else if (role === "ADSA") {
        links += `<a href="pendingapprovals.html" class="nav-item"><i class="fas fa-file-signature"></i> Final Approvals</a>`;
        links += `<a href="faculty_finance.html" class="nav-item"><i class="fas fa-credit-card"></i> Budget Release</a>`;
        links += `<a href="my_approvals.html" class="nav-item"><i class="fas fa-tasks"></i> My Approvals</a>`;
        links += `<a href="pastevents.html" class="nav-item"><i class="fas fa-history"></i> Past Events</a>`;
    } else if (role === "FINANCE_OFFICE" || role === "FINANCE") {
        links += `<a href="faculty_finance.html" class="nav-item"><i class="fas fa-money-bill-wave"></i> Reimbursements & Records</a>`;
        links += `<a href="my_approvals.html" class="nav-item"><i class="fas fa-tasks"></i> My Approvals</a>`;
        links += `<a href="pastevents.html" class="nav-item"><i class="fas fa-history"></i> Past Events</a>`;
    }

    linkBox.innerHTML = links;

    // Quick Actions
    const quickActions = document.getElementById("quickActions");
    if (role === "COORDINATOR" || role === "CLUB_COORDINATOR") {
        quickActions.innerHTML = `<button onclick="window.location.href='createproposal.html'" style="width:100%; padding:12px; background:var(--primary); color:white; border:none; border-radius:12px; font-weight:700; cursor:pointer; margin-bottom:10px;"><i class="fas fa-plus"></i> New Proposal</button>
                                  <button onclick="window.location.href='pastevents.html'" style="width:100%; padding:12px; background:#eff6ff; color:var(--primary); border:none; border-radius:12px; font-weight:700; cursor:pointer;"><i class="fas fa-search"></i> Track Status</button>`;
    } else if (role === "GS" || role === "GS_BOARD") {
        quickActions.innerHTML = `<button onclick="window.location.href='createproposal.html'" style="width:100%; padding:12px; background:var(--primary); color:white; border:none; border-radius:12px; font-weight:700; cursor:pointer; margin-bottom:10px;"><i class="fas fa-plus"></i> New Proposal</button>
                                  <button onclick="window.location.href='pendingapprovals.html'" style="width:100%; padding:12px; background:var(--secondary); color:white; border:none; border-radius:12px; font-weight:700; cursor:pointer; margin-bottom:10px;"><i class="fas fa-check"></i> Open Review Panel</button>`;
    } else {
        quickActions.innerHTML = `<button onclick="window.location.href='pendingapprovals.html'" style="width:100%; padding:12px; background:var(--secondary); color:white; border:none; border-radius:12px; font-weight:700; cursor:pointer; margin-bottom:10px;"><i class="fas fa-check"></i> Open Review Panel</button>
                                  <button onclick="window.location.href='pastevents.html'" style="width:100%; padding:12px; background:#f1f5f9; color:var(--text-sub); border:none; border-radius:12px; font-weight:700; cursor:pointer;"><i class="fas fa-download"></i> View & Export Reports</button>`;
    }
}

async function fetchDashboardData(role, userId) {
    try {
        const res = await fetch("http://127.0.0.1:8080/api/events", {
            headers: { "Authorization": userId }
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const events = await res.json();

        renderStats(role, events);
        renderRecentActivity(events);
        renderDeadlines(events);

    } catch (err) {
        console.error("Dashboard fetch error:", err);
        document.getElementById("statsGrid").innerHTML = `<div style="grid-column: 1/-1; padding:20px; color:var(--danger); background:#fef2f2; border-radius:16px; text-align:center;">
            <i class="fas fa-exclamation-triangle"></i> Backend API Error: ${err.message}. Raw: ${err}
        </div>`;
    }
}

function renderStats(role, events) {
    const statsGrid = document.getElementById("statsGrid");
    let statsHTML = "";

    const counts = {
        total: events.length,
        approved: events.filter(e => e.status === "APPROVED" || e.status === "COMPLETED").length,
        pending: events.filter(e => !["APPROVED", "REJECTED", "COMPLETED"].includes(e.status)).length,
        prelim: events.filter(e => e.proposalType === "PRELIMINARY").length,
        final: events.filter(e => e.proposalType === "FINAL").length,
        totalBudget: events.reduce((sum, e) => sum + (e.budgetRequired || 0), 0)
    };

    if (role === "COORDINATOR" || role === "CLUB_COORDINATOR") {
        statsHTML += createStatCard("icon-blue", "fas fa-file-invoice", counts.total, "My Total Proposals");
        statsHTML += createStatCard("icon-orange", "fas fa-clock", counts.pending, "Waiting for Approval");
        statsHTML += createStatCard("icon-green", "fas fa-check-circle", counts.approved, "Successfully Approved");
    } else if (role === "VICE_PRESIDENT" || role === "PRESIDENT" || role === "VP") {
        const myPending = events.filter(e => e.status.includes("PENDING_VP") || e.status.includes("PENDING_PRESIDENT")).length;
        statsHTML += createStatCard("icon-purple", "fas fa-tasks", myPending, "Waiting for Me");
        statsHTML += createStatCard("icon-green", "fas fa-calendar-check", counts.approved, "Total Inst. Approvals");
        statsHTML += createStatCard("icon-blue", "fas fa-coins", `₹${counts.totalBudget.toLocaleString()}`, "Budget Allocated");
    } else if (role === "ADSA") {
        const adsaPending = events.filter(e => e.status.includes("PENDING_ADSA")).length;
        statsHTML += createStatCard("icon-orange", "fas fa-file-signature", adsaPending, "Final Approvals Due");
        statsHTML += createStatCard("icon-blue", "fas fa-coins", `₹${counts.totalBudget.toLocaleString()}`, "Total Budget Flow");
    } else {
        // Default for GS, SA, Faculty
        const rolePending = events.length; // API already filters for these roles
        statsHTML += createStatCard("icon-blue", "fas fa-clipboard-list", rolePending, "Pending My Queue");
        statsHTML += createStatCard("icon-green", "fas fa-check", counts.approved, "Board Total Approved");
    }

    statsGrid.innerHTML = statsHTML;
}

function createStatCard(iconClass, icon, value, label) {
    return `
        <div class="stat-card">
            <div class="stat-header"><div class="stat-icon ${iconClass}"><i class="${icon}"></i></div></div>
            <div class="stat-value">${value}</div>
            <div class="stat-label">${label}</div>
        </div>
    `;
}

function renderRecentActivity(events) {
    const table = document.getElementById("recentProposalsTable");
    if (events.length === 0) {
        table.innerHTML = `<tr><td colspan="4" style="text-align:center; padding:40px;">No recent activity found.</td></tr>`;
        return;
    }

    // Sort by created_at desc if available, or just take last 5
    const latest = events.slice(0, 5);
    table.innerHTML = latest.map(e => {
        const typeBadge = e.proposalType === 'FINAL'
            ? `<span class="status-pill pill-green">FINAL</span>`
            : `<span class="status-pill pill-blue">PRELIM</span>`;

        let statusClass = "pill-blue";
        if (e.status === 'APPROVED' || e.status === 'PRELIM_APPROVED') statusClass = "pill-green";
        if (e.status.includes('PENDING')) statusClass = "pill-amber";

        return `
            <tr>
                <td style="font-weight:700;">${e.title}</td>
                <td style="color:var(--text-sub);">${(e.createdBy && (e.createdBy.role === 'GS' || e.createdBy.role === 'GS_BOARD')) ? (e.board ? e.board.name : 'Board') : (e.club ? e.club.name : 'Gymkhana Board')}</td>
                <td>${typeBadge}</td>
                <td><span class="status-pill ${statusClass}">${e.status.replace(/_/g, ' ')}</span></td>
            </tr>
        `;
    }).join('');
}

function renderDeadlines(events) {
    const list = document.getElementById("deadlineList");
    const now = new Date();

    // Identify preliminary proposals that already have a Final proposal linked
    const linkedPrelimIds = events.filter(e => e.proposalType === 'FINAL' && e.linkedPreliminaryId).map(e => e.linkedPreliminaryId);

    // Filter for Approved Preliminary proposals that need a Final submission
    const upcoming = events.filter(e => e.proposalType === 'PRELIMINARY' && e.status === 'PRELIM_APPROVED' && e.finalProposalDeadline && !linkedPrelimIds.includes(e.id))
        .map(e => {
            const deadline = new Date(e.finalProposalDeadline);
            const diffTime = deadline - now;
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            return { ...e, diffDays };
        })
        .filter(e => e.diffDays <= 30 && e.diffDays >= -7) // Show upcoming 30 days or 1 week overdue
        .sort((a, b) => a.diffDays - b.diffDays);

    if (upcoming.length === 0) {
        list.innerHTML = `<p style="text-align:center; color:var(--text-sub); font-size:13px; padding:20px;">No critical deadlines.</p>`;
        return;
    }

    list.innerHTML = upcoming.map(e => {
        const isUrgent = e.diffDays <= 3;
        const isMissed = e.diffDays < 0;

        let dayText = isMissed ? `Overdue by ${Math.abs(e.diffDays)} days` : `${e.diffDays} days remaining`;
        if (e.diffDays === 0) dayText = "Due Today!";

        return `
            <div class="deadline-item ${isUrgent || isMissed ? 'urgent' : ''}">
                <div class="deadline-info">
                    <h4>${e.title}</h4>
                    <span>Final Proposal Submission</span>
                </div>
                <div class="deadline-date">
                    <span class="days-left ${isUrgent || isMissed ? 'urgent-text' : ''}">${dayText}</span>
                    <span style="font-size:11px; color:var(--text-sub);">${new Date(e.finalProposalDeadline).toDateString()}</span>
                </div>
            </div>
        `;
    }).join('');
}
