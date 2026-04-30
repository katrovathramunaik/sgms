// proposal.js

// Using sessionStorage to mock a backend database
function getProposals() {
    return JSON.parse(sessionStorage.getItem('proposals')) || [];
}

function saveProposals(proposals) {
    sessionStorage.setItem('proposals', JSON.stringify(proposals));
}

const sysBoardData = {
    'Technical Board': [
        'Programming Club',
        'Techno Crats',
        'Mavericks- The Machine Learning Society'
    ],
    'Cultural Board': [
        'Dance Club',
        'Photography Club',
        'Music Club',
        'Movie Club',
        'Literary Club',
        'Quiz Club',
        'Drama Club',
        'Fine Arts Club',
        'Reading Club'
    ],
    'Sports Board': [
        'Outdoor Club',
        'Indoor Club'
    ],
    'Welfare Board': [
        'Eco & Outreach Club',
        'Health Club',
        'Girls\' Empowerment Group (GEG)'
    ]
};

function getBoardForClub(clubName) {
    for (const [boardName, clubs] of Object.entries(sysBoardData)) {
        if (clubs.includes(clubName)) {
            return boardName;
        }
    }
    return "General";
}

function addBudgetRow() {
    const container = document.getElementById("budgetContainer");
    const newRow = document.createElement("div");
    newRow.className = "budget-row";
    newRow.innerHTML = `
        <input type="text" class="form-control item-name" placeholder="Item Name" required>
        <input type="text" class="form-control item-desc" placeholder="Description">
        <input type="number" class="form-control item-amount" placeholder="Amount (₹)" required>
        <button type="button" class="btn-action btn-reject" onclick="this.parentElement.remove()" style="padding: 8px 12px; border:none; border-radius:4px; background:#dc3545; color:white; cursor:pointer;">X</button>
    `;
    container.appendChild(newRow);
}

function addScheduleRow() {
    const container = document.getElementById("scheduleContainer");
    const newRow = document.createElement("div");
    newRow.className = "schedule-row";
    newRow.style.display = "flex";
    newRow.style.gap = "10px";
    newRow.style.marginBottom = "10px";
    newRow.style.alignItems = "center";
    newRow.innerHTML = `
        <input type="number" class="form-control schedule-day" value="1" min="1" style="width:60px; flex:none;">
        <input type="text" class="form-control schedule-name" placeholder="Event Name" style="flex:2;" required>
        <input type="text" class="form-control schedule-timing" placeholder="Timing" style="flex:1;" required>
        <input type="text" class="form-control schedule-venue" placeholder="Venue" style="flex:1;" required>
        <button type="button" class="btn-action btn-reject" onclick="this.parentElement.remove()" style="padding: 8px 12px; border:none; border-radius:4px; background:#dc3545; color:white; cursor:pointer;">X</button>
    `;
    container.appendChild(newRow);
}

function createProposal() {
    // Legacy: called from old single-button form - defaults to PRELIMINARY
    createPreliminaryProposal();
}

function createPreliminaryProposal() {
    let title = document.getElementById("title").value;
    let desc = document.getElementById("description").value;
    let objectives = document.getElementById("objectives") ? document.getElementById("objectives").value : "";
    let eventDate = document.getElementById("eventDate") ? document.getElementById("eventDate").value : "";
    let eventEndDate = document.getElementById("eventEndDate") ? document.getElementById("eventEndDate").value : "";
    let venue = document.getElementById("venue") ? document.getElementById("venue").value : "";
    let finalDeadline = document.getElementById("finalProposalDeadline") ? document.getElementById("finalProposalDeadline").value : "";
    let documents = document.getElementById("documentLink") ? document.getElementById("documentLink").value : "";
    let participants = document.getElementById("participants") ? document.getElementById("participants").value : 0;
    let fundingList = document.getElementById("fundingRequirements") ? document.getElementById("fundingRequirements").value : "";

    if (!title || !desc || !finalDeadline) {
        alert("Please fill all required fields: Title, Description, and Final Proposal Deadline.");
        return;
    }

    let payload = {
        proposalType: "PRELIMINARY",
        title: title,
        description: desc,
        objectives: objectives,
        eventDate: eventDate || null,
        eventEndDate: eventEndDate || null,
        venue: venue,
        finalProposalDeadline: finalDeadline,
        documentPath: documents,
        expectedParticipants: parseInt(participants) || 0,
        fundingRequirements: fundingList,
        clubId: 1
    };

    const userId = sessionStorage.getItem("userId") || "1";
    fetch("http://127.0.0.1:8080/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": userId },
        body: JSON.stringify(payload)
    })
        .then(async res => {
            if (!res.ok) throw new Error(await res.text());
            return res.json();
        })
        .then(() => {
            alert("Preliminary Proposal submitted successfully!");
            window.location.href = "myproposal.html";
        })
        .catch(err => alert("Error: " + err.message));
}

function createFinalProposal() {
    let linkedId = document.getElementById("linkedPrelimId") ? document.getElementById("linkedPrelimId").value : "";
    let title = document.getElementById("title").value;
    let desc = document.getElementById("description").value;
    let eventDate = document.getElementById("finalEventDate") ? document.getElementById("finalEventDate").value : "";
    let eventEndDate = document.getElementById("finalEventEndDate") ? document.getElementById("finalEventEndDate").value : "";
    let venue = document.getElementById("finalVenue") ? document.getElementById("finalVenue").value : "";
    let objectives = document.getElementById("finalObjectives") ? document.getElementById("finalObjectives").value : "";
    let sponsorInfo = document.getElementById("sponsorInfo") ? document.getElementById("sponsorInfo").value : "";
    let sponsorAmount = document.getElementById("sponsorFunds") ? document.getElementById("sponsorFunds").value : "0";
    let instituteFunds = document.getElementById("instituteFunds") ? document.getElementById("instituteFunds").value : "0";
    let advanceRequested = document.getElementById("advanceRequested") ? document.getElementById("advanceRequested").value : "0";
    let otherFunds = document.getElementById("otherFunds") ? document.getElementById("otherFunds").value : "0";
    let participants = document.getElementById("finalParticipants") ? document.getElementById("finalParticipants").value : 0;
    let documents = document.getElementById("finalDocumentLink") ? document.getElementById("finalDocumentLink").value : "";
    let fundingList = document.getElementById("finalFundingRequirements") ? document.getElementById("finalFundingRequirements").value : "";
    let resourcesList = document.getElementById("resources") ? document.getElementById("resources").value : "";

    let budgetItems = [];
    document.querySelectorAll(".budget-row").forEach(row => {
        let name = row.querySelector(".item-name") ? row.querySelector(".item-name").value : "";
        let descParam = row.querySelector(".item-desc") ? row.querySelector(".item-desc").value : "";
        let amt = row.querySelector(".item-amount") ? row.querySelector(".item-amount").value : "0";
        if (name && amt) budgetItems.push({ itemName: name, description: descParam, amount: parseFloat(amt) });
    });

    let scheduleItems = [];
    document.querySelectorAll(".schedule-row").forEach(row => {
        let sDay = row.querySelector(".schedule-day") ? parseInt(row.querySelector(".schedule-day").value) || 1 : 1;
        let sName = row.querySelector(".schedule-name") ? row.querySelector(".schedule-name").value : "";
        let sTiming = row.querySelector(".schedule-timing") ? row.querySelector(".schedule-timing").value : "";
        let sVenue = row.querySelector(".schedule-venue") ? row.querySelector(".schedule-venue").value : "";
        if (sName && sTiming && sVenue) scheduleItems.push({ dayNumber: sDay, subEventName: sName, timing: sTiming, venue: sVenue });
    });

    if (!linkedId) { alert("Please select an approved Preliminary Proposal to link."); return; }
    if (!title || !desc || !eventDate || !venue) { alert("Please fill all required fields."); return; }

    let payload = {
        proposalType: "FINAL",
        linkedPreliminaryId: parseInt(linkedId),
        title: title,
        description: desc,
        objectives: objectives,
        eventDate: eventDate,
        eventEndDate: eventEndDate || null,
        venue: venue,
        budgetItems: budgetItems,
        scheduleItems: scheduleItems,
        sponsorInfo: sponsorInfo,
        sponsorAmount: parseFloat(sponsorAmount) || 0,
        instituteFunds: parseFloat(instituteFunds) || 0,
        advanceRequested: parseFloat(advanceRequested) || 0,
        otherFunds: parseFloat(otherFunds) || 0,
        expectedParticipants: parseInt(participants) || 0,
        documentPath: documents,
        fundingRequirements: fundingList,
        resourcesRequired: resourcesList,
        clubId: 1
    };

    const userId = sessionStorage.getItem("userId") || "1";
    fetch("http://127.0.0.1:8080/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": userId },
        body: JSON.stringify(payload)
    })
        .then(async res => {
            if (!res.ok) throw new Error(await res.text());
            return res.json();
        })
        .then(() => {
            alert("Final Proposal submitted successfully!");
            window.location.href = "myproposal.html";
        })
        .catch(err => alert("Error: " + err.message));
}

// Automatically display the Club name when loading the create proposal form
document.addEventListener("DOMContentLoaded", async function () {
    const clubDisplay = document.getElementById('clubDisplay');
    const userClub = sessionStorage.getItem('club');
    if (clubDisplay && userClub) {
        clubDisplay.innerText = "For: " + userClub;
    }

    const urlParams = new URLSearchParams(window.location.search);
    const editId = urlParams.get('editId');
    if (editId) {
        let formTitle = document.querySelector('.form-title');
        if (formTitle) formTitle.innerText = "📝 Edit & Resubmit Event Proposal";

        let submitBtn = document.querySelector('.btn-submit');
        if (submitBtn) {
            submitBtn.innerText = "Save & Re-Submit";
            submitBtn.onclick = () => updateProposal(editId);
        }

        try {
            let res = await fetch(`http://127.0.0.1:8080/api/events/${editId}`);
            let p = await res.json();

            document.getElementById("title").value = p.title || "";
            document.getElementById("description").value = p.description || "";
            document.getElementById("eventDate").value = p.eventDate || "";
            document.getElementById("venue").value = p.venue || "";
            document.getElementById("documentLink").value = p.documentPath || "";
            document.getElementById("participants").value = p.expectedParticipants || "";
            if (document.getElementById("fundingRequirements")) document.getElementById("fundingRequirements").value = p.fundingRequirements || "";
            if (document.getElementById("resources")) document.getElementById("resources").value = p.resourcesRequired || "";

            let bContainer = document.getElementById("budgetContainer");
            if (p.budgetItems && p.budgetItems.length > 0 && bContainer) {
                bContainer.innerHTML = "";
                p.budgetItems.forEach(b => {
                    bContainer.innerHTML += `<div class="budget-row"><input type="text" class="form-control item-name" value="${b.itemName || ''}" required><input type="text" class="form-control item-desc" value="${b.description || ''}"><input type="number" class="form-control item-amount" value="${b.amount || 0}" required><button type="button" class="btn-action btn-reject" onclick="this.parentElement.remove()" style="padding: 8px 12px; border:none; border-radius:4px; background:#dc3545; color:white; cursor:pointer;">X</button></div>`;
                });
            }

            let sContainer = document.getElementById("scheduleContainer");
            if (p.scheduleItems && p.scheduleItems.length > 0 && sContainer) {
                sContainer.innerHTML = "";
                p.scheduleItems.forEach(s => {
                    sContainer.innerHTML += `<div class="schedule-row" style="display: flex; gap: 10px; margin-bottom: 10px; align-items: center;"><input type="text" class="form-control schedule-name" value="${s.subEventName || ''}" required><input type="text" class="form-control schedule-timing" value="${s.timing || ''}" required><input type="text" class="form-control schedule-venue" value="${s.venue || ''}" required><button type="button" class="btn-action btn-reject" onclick="this.parentElement.remove()" style="padding: 8px 12px; border:none; border-radius:4px; background:#dc3545; color:white; cursor:pointer;">X</button></div>`;
                });
            }
        } catch (e) {
            console.error("Error loading event for edit: " + e.message);
        }
    }
});

async function updateProposal(editId) {
    const pType = (window._currentProposalType || 'PRELIMINARY').toUpperCase();
    const isPrelim = pType === 'PRELIMINARY';
    const currentRole = sessionStorage.getItem("role") || "";
    const userId = sessionStorage.getItem("userId") || "1";

    let title = document.getElementById("title").value.trim();
    let desc = document.getElementById("description").value.trim();

    if (!title || !desc) {
        alert("Please fill in at least the Event Title and Description.");
        return;
    }

    let payload = { title, description: desc };

    if (isPrelim) {
        payload.eventDate = (document.getElementById("eventDate") || {}).value || null;
        payload.eventEndDate = (document.getElementById("eventEndDate") || {}).value || null;
        payload.venue = (document.getElementById("venue") || {}).value || "";
        payload.finalProposalDeadline = (document.getElementById("finalProposalDeadline") || {}).value || null;
        payload.objectives = (document.getElementById("objectives") || {}).value || "";
        payload.fundingRequirements = (document.getElementById("fundingRequirements") || {}).value || "";
        payload.documentPath = (document.getElementById("documentLink") || {}).value || "";
        payload.expectedParticipants = parseInt((document.getElementById("participants") || {}).value) || 0;
    } else {
        let eventDate = (document.getElementById("finalEventDate") || {}).value || null;
        let venue = (document.getElementById("finalVenue") || {}).value || "";
        if (!eventDate || !venue) {
            alert("Please fill in Event Date and Venue for the Final Proposal.");
            return;
        }
        payload.eventDate = eventDate;
        payload.eventEndDate = (document.getElementById("finalEventEndDate") || {}).value || null;
        payload.venue = venue;
        payload.objectives = (document.getElementById("finalObjectives") || {}).value || "";
        payload.sponsorInfo = (document.getElementById("sponsorInfo") || {}).value || "";
        payload.sponsorAmount = parseFloat((document.getElementById("sponsorFunds") || {}).value) || 0;
        payload.instituteFunds = parseFloat((document.getElementById("instituteFunds") || {}).value) || 0;
        payload.advanceRequested = parseFloat((document.getElementById("advanceRequested") || {}).value) || 0;
        payload.otherFunds = parseFloat((document.getElementById("otherFunds") || {}).value) || 0;
        payload.expectedParticipants = parseInt((document.getElementById("finalParticipants") || {}).value) || 0;
        payload.documentPath = (document.getElementById("finalDocumentLink") || {}).value || "";
        payload.fundingRequirements = (document.getElementById("finalFundingRequirements") || {}).value || "";
        payload.resourcesRequired = (document.getElementById("resources") || {}).value || "";

        let budgetItems = [];
        document.querySelectorAll(".budget-row").forEach(row => {
            let name = row.querySelector(".item-name") ? row.querySelector(".item-name").value : "";
            let descB = row.querySelector(".item-desc") ? row.querySelector(".item-desc").value : "";
            let amt = row.querySelector(".item-amount") ? row.querySelector(".item-amount").value : "0";
            if (name && amt) budgetItems.push({ itemName: name, description: descB, amount: parseFloat(amt) });
        });
        payload.budgetItems = budgetItems;

        let scheduleItems = [];
        document.querySelectorAll(".schedule-row").forEach(row => {
            let sDay = parseInt((row.querySelector(".schedule-day") || {}).value) || 1;
            let sName = (row.querySelector(".schedule-name") || {}).value || "";
            let sTiming = (row.querySelector(".schedule-timing") || {}).value || "";
            let sVenue = (row.querySelector(".schedule-venue") || {}).value || "";
            if (sName && sTiming && sVenue) scheduleItems.push({ dayNumber: sDay, subEventName: sName, timing: sTiming, venue: sVenue });
        });
        payload.scheduleItems = scheduleItems;
    }

    // Correct resubmit target based on creator role
    let resubmitTarget = (currentRole === "GS_BOARD") ? "PENDING_VP" : "PENDING_GS";


    try {
        let updateRes = await fetch(`http://127.0.0.1:8080/api/events/${editId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json", "Authorization": userId },
            body: JSON.stringify(payload)
        });
        if (!updateRes.ok) throw new Error(await updateRes.text());

        let commentParam = prompt("Briefly describe the changes you made (required to re-submit):");
        if (commentParam === null) return; // User cancelled

        let resubmitRes = await fetch(`http://127.0.0.1:8080/api/events/${editId}/workflow`, {
            method: "POST",
            headers: { "Content-Type": "application/json", "Authorization": userId },
            body: JSON.stringify({ action: "RESUBMIT", targetStatus: resubmitTarget, commentText: commentParam || "Event details updated." })
        });
        if (!resubmitRes.ok) throw new Error(await resubmitRes.text());

        alert("Proposal updated and re-submitted successfully!");
        window.location.href = "myproposal.html";
    } catch (err) {
        alert("Error updating proposal: " + err.message);
    }
}

async function loadMyProposals() {
    const userId = sessionStorage.getItem("userId") || "1";
    let myClub = sessionStorage.getItem("club");

    const tbody = document.getElementById("proposalTableBody");
    if (!tbody) return;

    try {
        let res = await fetch("http://127.0.0.1:8080/api/events", { headers: { "Authorization": userId } });
        if (!res.ok) throw new Error("Could not fetch events");
        let allProposals = await res.json();

        let proposals = myClub ? allProposals.filter(p => p.club && p.club.name === myClub) : allProposals;

        if (proposals.length === 0) {
            tbody.innerHTML = `<tr><td colspan="4"><div class="empty-state">No proposals submitted yet.</div></td></tr>`;
            return;
        }

        tbody.innerHTML = "";
        proposals.forEach(p => {
            let contextComments = p.history ? p.history.map(c => `<strong>[${c.stage}] ${c.user ? c.user.name : ''} (${c.user ? c.user.role : ''}):</strong> ${c.commentText || c.action}`).join("<br>") : "";
            let clubDisplay = (p.createdBy && (p.createdBy.role === 'GS' || p.createdBy.role === 'GS_BOARD')) ? (p.board ? p.board.name : 'Board') : (p.club ? p.club.name : "General");

            let statusClass = "status-PENDING";
            if (p.status === 'APPROVED' || p.status === 'PRELIM_APPROVED' || p.status.includes('REPORT') || p.status === 'COMPLETED') statusClass = "status-APPROVED";
            else if (p.status === 'REJECTED') statusClass = "status-REJECTED";
            else if (p.status.includes('CHANGES') || p.status === 'MODIFICATION_REQUIRED') statusClass = "status-CHANGES";

            // Stage badge
            let pType = (p.proposalType || 'PRELIMINARY').toUpperCase();
            let stageBadge = pType === 'FINAL'
                ? `<span style="background:#DCFCE7;color:#166534;border:1px solid #86EFAC;padding:2px 8px;border-radius:10px;font-size:11px;font-weight:600;">🟢 FINAL</span>`
                : `<span style="background:#DBEAFE;color:#1E40AF;border:1px solid #93C5FD;padding:2px 8px;border-radius:10px;font-size:11px;font-weight:600;">🔵 PRELIMINARY</span>`;

            let actionBtn = "";
            const currentRole = sessionStorage.getItem("role");
            // Editable if still at initial pending stage (no approver has acted yet)
            const isInitialPending = (
                (p.status === 'PRELIM_PENDING_VP' || p.status === 'FINAL_PENDING_VP') ||   // GS created events
                (p.status === 'PRELIM_PENDING_GS')   // Coordinator events waiting for GS
            );
            if (p.status === 'MODIFICATION_REQUIRED' || isInitialPending) {
                const btnLabel = isInitialPending ? '✏️ Edit Proposal' : '✏️ Edit & Re-Submit';
                actionBtn = `<br><button onclick="window.location.href='createproposal.html?editId=${p.id}'" style="margin-top:10px; background-color: var(--primary); color: white; border: none; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 13px; font-weight:600;">${btnLabel}</button>`;
            }

            // Show 'Submit Final Proposal' button for approved preliminary proposals
            if (p.status === 'PRELIM_APPROVED' && pType === 'PRELIMINARY') {
                let deadlineStr = p.finalProposalDeadline ? new Date(p.finalProposalDeadline).toLocaleDateString() : 'N/A';
                let today = new Date(); today.setHours(0, 0, 0, 0);
                let deadlinePast = p.finalProposalDeadline && new Date(p.finalProposalDeadline) < today;
                if (!deadlinePast) {
                    actionBtn += `<br><a href="createproposal.html?proposalType=FINAL&prelimId=${p.id}" style="display:inline-block;margin-top:10px;background-color:#10B981;color:white;border:none;padding:7px 14px;border-radius:4px;cursor:pointer;font-size:13px;font-weight:600;text-decoration:none;">🟢 Submit Final Proposal →</a>`;
                }
                actionBtn += `<div style="margin-top:6px;font-size:12px;color:#666;">Final Proposal Deadline: <strong>${deadlineStr}</strong>${deadlinePast ? ' <span style="color:red;">(Expired)</span>' : ''}</div>`;
            }

            if (p.status === 'APPROVED') {
                actionBtn += `<br><button onclick="window.location.href='submitreport.html?id=${p.id}'" style="margin-top:10px; background-color: #2196F3; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer; font-size: 13px;"><i class="fas fa-file-upload"></i> Submit Report</button>`;
                actionBtn += `<br><button onclick="window.location.href='bill_settlement.html?id=${p.id}'" style="margin-top:10px; background-color: #9c27b0; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer; font-size: 13px;"><i class="fas fa-receipt"></i> Settle Bills</button>`;
            } else if (p.status.includes('SETTLEMENT') || p.status.includes('REPORT')) {
                actionBtn += `<br><button onclick="window.location.href='bill_settlement.html?id=${p.id}'" style="margin-top:10px; background-color: #9c27b0; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer; font-size: 13px;"><i class="fas fa-eye"></i> View Settlement</button>`;
            }

            actionBtn += `<br><button onclick="window.location.href='proposal_details.html?id=${p.id}'" style="margin-top:10px; background-color: #64748b; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer; font-size: 13px;"><i class="fas fa-search"></i> View Full Details</button>`;

            let dateDisplay = p.eventDate ? new Date(p.eventDate).toLocaleDateString() : 'TBD';

            let scheduleDetails = "";
            if (p.scheduleItems && p.scheduleItems.length > 0) {
                scheduleDetails = `<div style="margin-top:5px;"><strong>Schedule:</strong> <ul style="margin:2px 0; padding-left:20px; font-size:12px; color: #555;">`;
                p.scheduleItems.forEach(s => {
                    scheduleDetails += `<li>${s.subEventName} (${s.timing}) @ ${s.venue}</li>`;
                });
                scheduleDetails += `</ul></div>`;
            }

            let docLink = p.documentPath ? `<div style="margin-top:5px;"><strong>Doc Link:</strong> <a href="${p.documentPath}" target="_blank" style="color:var(--info); text-decoration:underline;">View Document</a></div>` : "";
            let advanceReq = (p.proposalType === 'FINAL' && p.advanceRequested) ? `<div style="margin-top:5px; color:#10b981; font-weight:700;"><strong>Advance Req:</strong> ₹${p.advanceRequested}</div>` : "";
            if (p.fundingRequirements) advanceReq += `<div style="margin-top:5px;"><strong>Funding Notes:</strong> ${p.fundingRequirements}</div>`;
            let descSnippet = p.description ? `<div style="margin-top:5px; font-size: 13px; color: #555;"><strong>Description:</strong> ${p.description}</div>` : "";
            let objectivesSnippet = p.objectives ? `<div style="margin-top:5px; font-size: 13px; color: #555;"><strong>Objectives:</strong> ${p.objectives}</div>` : "";

            tbody.innerHTML += `
                <tr>
                    <td>
                        <strong style="font-size: 16px; color: #1a237e;">${p.title}</strong>
                        ${stageBadge}
                        <div class="meta-info">📅 ${dateDisplay} | 📍 ${p.venue || 'TBD'}</div>
                        ${descSnippet}
                        ${objectivesSnippet}
                        ${scheduleDetails}
                        <div class="meta-info" style="color: #444; margin-top:5px;"><strong>Req. Budget:</strong> ₹${p.budgetRequired || '0'}</div>
                        ${advanceReq}
                        ${docLink}
                    </td>
                    <td><span style="background: #eef1fc; padding: 4px 8px; border-radius: 4px; font-size:12px; color:#1a237e;">${clubDisplay}</span></td>
                    <td><span class="status-badge ${statusClass}">${formatStatus(p.status)}</span></td>
                    <td><div class="comment-box">${contextComments || "No feedback yet."}</div>${actionBtn}</td>
                </tr>
            `;
        });
    } catch (e) {
        tbody.innerHTML = `<tr><td colspan="4"><div class="empty-state">Error loading: ${e.message}</div></td></tr>`;
    }
}

async function loadPastEvents() {
    const userId = sessionStorage.getItem("userId") || "1";
    let myClub = sessionStorage.getItem("club");

    const table = document.getElementById("pastEventsTable");
    if (!table) return;

    table.innerHTML = `<tr>
        <th>Event Title</th>
        <th>Club</th>
        <th>Event Date</th>
        <th>Final Status</th>
        <th>Action</th>
    </tr>`;

    try {
        let res = await fetch("http://127.0.0.1:8080/api/events", { headers: { "Authorization": userId } });
        if (!res.ok) throw new Error("Could not fetch events");
        let allProposals = await res.json();

        // GS, Faculty, VP, and President roles see ALL clubs & boards; others see only their own club
        const currentRole = sessionStorage.getItem("role") || "";
        const isGlobalRole = ["GS", "GS_BOARD", "FACULTY_COORDINATOR", "FACULTY", "VP", "VICE_PRESIDENT", "PRESIDENT"].includes(currentRole);

        // Update the club label to reflect scope
        const clubLabel = document.getElementById("clubLabel");
        if (clubLabel) {
            clubLabel.innerText = isGlobalRole
                ? "📋 Showing completed events for: All Clubs"
                : myClub ? "Showing completed events for: " + myClub : "";
        }

        // Filter to show APPROVED and post-approved events
        let approvedStatuses = ['APPROVED', 'COMPLETED'];
        let pastEvents = allProposals.filter(p => {
            let s = p.status || '';
            let isPostApproval = approvedStatuses.includes(s) || s.includes('REPORT') || s.includes('SETTLEMENT');
            // GS and Faculty see all clubs; coordinators see only their club
            let isMyClub = isGlobalRole || !myClub || (p.club && p.club.name === myClub);
            return isPostApproval && isMyClub;
        });

        if (pastEvents.length === 0) {
            table.innerHTML += `<tr><td colspan="5" style="text-align:center;">No completed events yet.</td></tr>`;
            return;
        }

        pastEvents.forEach(p => {
            let clubDisplay = (p.createdBy && (p.createdBy.role === 'GS' || p.createdBy.role === 'GS_BOARD')) ? (p.board ? p.board.name : 'Board') : (p.club ? p.club.name : "General");
            let dateDisplay = p.eventDate || "TBD";

            let actionHTML = "";
            let s = p.status || '';

            if (s === 'COMPLETED') {
                actionHTML = `<span class="status-badge" style="background-color: #28a745;">Fully Settled</span>`;
            } else if (s.includes('SETTLEMENT')) {
                actionHTML = `<span class="status-badge" style="background-color: #17a2b8;">Settlement in Progress</span>`;
                // Allow bill settlement to be updated if still in progress:
                actionHTML += `<div style="margin-top:8px;"><a href="bill_settlement.html?id=${p.id}" style="padding: 5px 10px; background-color: #9c27b0; color: white; border-radius: 4px; text-decoration: none; font-size: 13px;">View Settlement</a></div>`;
            } else if (s === 'REPORT_VERIFIED' || s.includes('REPORT')) {
                actionHTML = `<span class="status-badge" style="background-color: #ffc107; color: #333;">Report Submitted (Pending SA Review)</span>`;
                // Once report is submitted, allow bill settlement
                actionHTML += `<div style="margin-top:8px;"><a href="bill_settlement.html?id=${p.id}" style="padding: 5px 10px; background-color: #9c27b0; color: white; border-radius: 4px; text-decoration: none; font-size: 13px;">Settle Bills</a></div>`;
            } else if (s === 'APPROVED') {
                // Can submit report and settle bills
                actionHTML = `<a href="submitreport.html?id=${p.id}" style="padding: 5px 10px; background-color: #2196F3; color: white; border-radius: 4px; text-decoration: none; font-size: 13px;">Submit Report</a>`;
                actionHTML += `<div style="margin-top: 8px;"><a href="bill_settlement.html?id=${p.id}" style="padding: 5px 10px; background-color: #9c27b0; color: white; border-radius: 4px; text-decoration: none; font-size: 13px;">Settle Bills</a></div>`;
            } else {
                actionHTML = `<span class="status-badge">${s}</span>`;
            }

            table.innerHTML += `
                <tr>
                    <td>${p.title}</td>
                    <td>${clubDisplay}</td>
                    <td>${dateDisplay}</td>
                    <td><span class="status-badge">Completed</span></td>
                    <td>${actionHTML}</td>
                </tr>
            `;
        });
    } catch (e) {
        table.innerHTML += `<tr><td colspan="5" style="text-align:center; color:red;">Error: ${e.message}</td></tr>`;
    }
}

function formatStatus(status) {
    return status.replace(/_/g, ' ');
}

async function loadPendingApprovals() {
    let currentRole = sessionStorage.getItem("role");
    const userId = sessionStorage.getItem("userId") || "1";

    const tbody = document.getElementById("approvalTableBody");
    const noData = document.getElementById("noData");
    if (!tbody) return;

    try {
        let res = await fetch("http://127.0.0.1:8080/api/events", { headers: { "Authorization": userId } });
        if (!res.ok) throw new Error("Could not fetch events");
        let pending = await res.json();

        if (pending.length === 0) {
            tbody.innerHTML = "";
            if (noData) noData.style.display = "block";
            if (document.getElementById("itemCount")) document.getElementById("itemCount").innerText = "0 Requests";
            return;
        }

        if (noData) noData.style.display = "none";
        if (document.getElementById("itemCount")) document.getElementById("itemCount").innerText = `${pending.length} Requests`;

        tbody.innerHTML = "";
        pending.forEach(p => {
            const st = p.status || '';
            const pType = (p.proposalType || 'PRELIMINARY').toUpperCase();

            // 1. Generate Stepper
            const stepperHTML = generateStepperHTML(st);

            // 2. Waiting For Indicator
            const waitingFor = getWaitingForRole(st);

            // 3. Timeline History
            const timelineHTML = generateTimelineHTML(p.history);

            // 4. Action Buttons (Role specific)
            let actionButtons = "";
            const isMyTurn = isRoleTurn(currentRole, st);

            if (isMyTurn) {
                if (currentRole === "GS" || currentRole === "GS_BOARD") {
                    actionButtons = `
                        <button class="btn-act btn-approve" onclick="updateStatus(${p.id}, 'APPROVE')"><i class="fas fa-check"></i> Verify & Forward</button>
                        <button class="btn-act btn-mod" onclick="suggestChanges(${p.id}, 'REQUEST_MODIFICATION', 'MODIFICATION_REQUIRED')"><i class="fas fa-edit"></i> Request Changes</button>
                    `;
                } else if (currentRole === "VP" || currentRole === "VICE_PRESIDENT") {
                    actionButtons = `<button class="btn-act btn-approve" onclick="updateStatus(${p.id}, 'APPROVE')"><i class="fas fa-check"></i> Approve (to President)</button>`;
                } else if (currentRole === "PRESIDENT") {
                    actionButtons = `<button class="btn-act btn-approve" onclick="updateStatus(${p.id}, 'APPROVE')"><i class="fas fa-check"></i> Approve (to Faculty)</button>`;
                } else if (currentRole === "SA") {
                    actionButtons = `<button class="btn-act btn-approve" onclick="updateStatus(${p.id}, 'APPROVE')"><i class="fas fa-file-export"></i> Verify & Forward</button>`;
                } else if (currentRole === "FACULTY") {
                    actionButtons = `
                        <button class="btn-act btn-approve" onclick="updateStatus(${p.id}, 'APPROVE')"><i class="fas fa-thumbs-up"></i> Recommend</button>
                        <button class="btn-act btn-mod" onclick="suggestChanges(${p.id}, 'REQUEST_MODIFICATION', 'MODIFICATION_REQUIRED')"><i class="fas fa-edit"></i> Suggest Mods</button>
                    `;
                } else if (currentRole === "ADSA") {
                    let label = st === "PRELIM_PENDING_ADSA" ? "Finalize Preliminary" : "Grant Final Approval";
                    actionButtons = `
                        <button class="btn-act btn-approve" onclick="updateStatus(${p.id}, 'APPROVE')"><i class="fas fa-certificate"></i> ${label}</button>
                        <button class="btn-act btn-mod" onclick="suggestChanges(${p.id}, 'REQUEST_MODIFICATION', 'MODIFICATION_REQUIRED')"><i class="fas fa-edit"></i> Suggest Changes</button>
                    `;
                } else if (currentRole === "FINANCE" || currentRole === "FINANCE_OFFICE") {
                    actionButtons = `
                        <button class="btn-act btn-approve" onclick="window.location.href='faculty_finance.html'" style="background:#8b5cf6;"><i class="fas fa-file-invoice-dollar"></i> Process in Finance Dashboard</button>
                    `;
                }

                // Common Review/Reject
                actionButtons += `<button class="btn-act btn-reject" onclick="suggestChanges(${p.id}, 'REJECT', 'REJECTED')">Reject Proposal</button>`;
            } else {
                actionButtons = `<div style="text-align:center; padding:15px; background:#f8fafc; border-radius:12px; font-size:12px; font-weight:700; color:var(--text-muted);"><i class="fas fa-hourglass-half"></i> Awaiting earlier stages</div>`;
            }

            actionButtons += `<button class="btn-act" style="background:#e2e8f0; color:#475569;" onclick="window.location.href='proposal_details.html?id=${p.id}'"><i class="fas fa-search"></i> View Full Details</button>`;

            // 5. Visual Tags
            const typeBadge = pType === 'FINAL'
                ? `<span class="stage-badge badge-final">Final Proposal</span>`
                : `<span class="stage-badge badge-prelim">Preliminary Proposal</span>`;

            const deadlineDisplay = (pType === 'PRELIMINARY' && p.finalProposalDeadline)
                ? `<div class="deadline-tag"><i class="fas fa-clock"></i> Submit Final by: ${new Date(p.finalProposalDeadline).toLocaleDateString()}</div>`
                : "";

            tbody.innerHTML += `
                <tr>
                    <td>
                        <div class="proposal-main">
                            ${typeBadge}
                            <h3>${p.title}</h3>
                            <div class="proposal-meta">
                                <span><i class="fas fa-users"></i> ${(p.createdBy && (p.createdBy.role === 'GS' || p.createdBy.role === 'GS_BOARD')) ? (p.board ? p.board.name : 'Board') : (p.club ? p.club.name : 'Unknown Club')}</span>
                                <span><i class="fas fa-map-marker-alt"></i> ${p.venue || 'TBD'}</span>
                                <span><i class="fas fa-calendar"></i> ${p.eventEndDate && p.eventEndDate !== p.eventDate ? `${p.eventDate} → ${p.eventEndDate}` : (p.eventDate || 'TBD')}</span>
                                ${(p.proposalType === 'FINAL' && p.advanceRequested) ? `<span style="color:#10b981"><i class="fas fa-money-bill-wave"></i> Advance Req: ₹${p.advanceRequested}</span>` : ''}
                            </div>
                            
                            ${stepperHTML}
                            
                            <div class="waiting-box">
                                <i class="fas fa-user-clock"></i> Currently waiting for: <strong>${waitingFor}</strong>
                            </div>
                            ${deadlineDisplay}
                        </div>
                    </td>
                    <td>${timelineHTML}</td>
                    <td><div class="action-group">${actionButtons}</div></td>
                </tr>
            `;
        });
    } catch (e) {
        tbody.innerHTML = `<tr><td colspan="3" style="text-align:center; padding:40px; color:red;">Error loading pending queue: ${e.message}</td></tr>`;
    }
}

function generateStepperHTML(status) {
    const stages = ["GS", "VP", "President", "Faculty", "SA", "ADSA"];
    const statusMap = {
        "GS": ["PRELIM_PENDING_GS", "FINAL_PENDING_GS", "PENDING_GS"],
        "VP": ["PRELIM_PENDING_VP", "FINAL_PENDING_VP", "PENDING_VP"],
        "President": ["PRELIM_PENDING_PRESIDENT", "FINAL_PENDING_PRESIDENT", "PENDING_PRESIDENT"],
        "Faculty": ["PRELIM_PENDING_FACULTY", "FINAL_PENDING_FACULTY", "PENDING_FACULTY"],
        "SA": ["PRELIM_PENDING_SA", "FINAL_PENDING_SA", "PENDING_SA"],
        "ADSA": ["PRELIM_PENDING_ADSA", "FINAL_PENDING_ADSA", "PENDING_ADSA"]
    };

    let currentIndex = -1;
    if (status === "APPROVED" || status === "PRELIM_APPROVED") currentIndex = 6;
    else {
        for (let i = 0; i < stages.length; i++) {
            if (statusMap[stages[i]].includes(status)) {
                currentIndex = i;
                break;
            }
        }
    }

    let html = `<div class="stepper">`;
    stages.forEach((s, idx) => {
        let stateClass = "";
        if (idx < currentIndex) stateClass = "done";
        else if (idx === currentIndex) stateClass = "active";

        html += `
            <div class="step ${stateClass}">
                <div class="step-circle" title="${s}"></div>
                <div class="step-line"></div>
                <div class="step-label">${s}</div>
            </div>
        `;
    });
    html += `</div>`;
    return html;
}

function getWaitingForRole(status) {
    if (!status) return "—";
    if (status.includes("_GS")) return "General Secretary";
    if (status.includes("_VP")) return "Vice President";
    if (status.includes("_PRESIDENT")) return "President";
    if (status.includes("_FACULTY")) return "Faculty Coordinator";
    if (status.includes("_SA")) return "SA Office";
    if (status.includes("_ADSA")) return "ADSA";
    if (status === "APPROVED" || status === "PRELIM_APPROVED") return "✅ Approved";
    if (status.includes("MODIFICATION") || status.includes("REJECTED")) return "⚠️ Awaiting Revision";
    return status.replace(/_/g, ' ');
}

function isRoleTurn(role, status) {
    if ((role === "GS" || role === "GS_BOARD") && status.includes("_GS")) return true;
    if ((role === "VP" || role === "VICE_PRESIDENT") && status.includes("_VP")) return true;
    if (role === "PRESIDENT" && status.includes("_PRESIDENT")) return true;
    if ((role === "FACULTY_COORDINATOR" || role === "FACULTY") && status.includes("_FACULTY")) return true;
    if ((role === "SA" || role === "SA_OFFICE") && status.includes("_SA")) return true;
    if (role === "ADSA" && status.includes("_ADSA")) return true;
    if ((role === "FINANCE" || role === "FINANCE_OFFICE") && status.includes("_FINANCE")) return true;
    return false;
}

function generateTimelineHTML(history) {
    if (!history || history.length === 0) return `<div class="timeline"><div class="timeline-item"><span class="timeline-action">No history records yet.</span></div></div>`;

    // Reverse historical order to show latest first
    const items = [...history].reverse();

    return `<div class="timeline">` + items.map((h, idx) => {
        const isLatest = idx === 0;
        const time = new Date(h.createdAt || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const date = new Date(h.createdAt || Date.now()).toLocaleDateString();

        return `
            <div class="timeline-item ${isLatest ? 'latest' : ''}">
                <span class="timeline-role">${h.user ? h.user.role : h.stage} • <span style="font-weight:400; color:#94a3b8;">${date} ${time}</span></span>
                <span class="timeline-action">${h.action}</span>
                ${h.commentText ? `<span class="timeline-comment">${h.commentText}</span>` : ""}
            </div>
        `;
    }).join('') + `</div>`;
}


async function updateStatus(id, actionCommand) {
    let payload = { action: actionCommand };

    if (actionCommand === "APPROVE_BUDGET") {
        payload.action = "APPROVE";

        let approvedItems = [];
        document.querySelectorAll(`#adsa-budget-${id} .adsa-budget-row`).forEach(row => {
            let name = row.dataset.name;
            let amt = parseFloat(row.querySelector('input').value) || 0;
            approvedItems.push({ itemName: name, amount: amt });
        });

        if (approvedItems.length > 0) {
            payload.approvedBudgetItems = approvedItems;
        }
    }

    const userId = sessionStorage.getItem("userId") || "1";
    try {
        let res = await fetch(`http://127.0.0.1:8080/api/events/${id}/workflow`, {
            method: "POST",
            headers: { "Content-Type": "application/json", "Authorization": userId },
            body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error(await res.text());
        alert("Proposal Status Updated Successfully!");
        location.reload();
    } catch (e) {
        alert("Error updating status: " + e.message);
    }
}

async function suggestChanges(id, actionCommand, targetStatus) {
    let comment = prompt("Please enter your comment or specific modifications needed:");
    if (comment === null) return; // User cancelled

    if (comment.trim() === "" && (actionCommand === 'REJECT' || actionCommand === 'REQUEST_MODIFICATION')) {
        alert("A comment is required for this action.");
        return;
    }

    const userId = sessionStorage.getItem("userId") || "1";
    try {
        let res = await fetch(`http://127.0.0.1:8080/api/events/${id}/workflow`, {
            method: "POST",
            headers: { "Content-Type": "application/json", "Authorization": userId },
            body: JSON.stringify({ action: actionCommand, targetStatus: targetStatus, commentText: comment })
        });
        if (!res.ok) throw new Error(await res.text());
        alert("Action successful and comment logged!");
        location.reload();
    } catch (e) {
        alert("Error requesting changes: " + e.message);
    }
}

async function loadBoardReports() {
    const userId = sessionStorage.getItem("userId") || "1";
    let role = sessionStorage.getItem("role");
    let boardContext = sessionStorage.getItem("boardContext");

    const container = document.getElementById("reportsContainer");
    if (!container) return;

    try {
        let res = await fetch("http://127.0.0.1:8080/api/events", { headers: { "Authorization": userId } });
        if (!res.ok) throw new Error("Could not fetch events");
        let allProposals = await res.json();

        // Get proposals that are APPROVED and have a report attached
        let reportedEvents = allProposals.filter(p => p.status.includes('REPORT') || p.status === 'COMPLETED');

        if (reportedEvents.length === 0) {
            container.innerHTML = "<p>No post-event reports have been submitted yet.</p>";
            return;
        }

        let html = "";
        for (let p of reportedEvents) {
            let verifyHTML = "";
            let statusDisplay = (p.status === 'COMPLETED' || p.status === 'REPORT_VERIFIED') ?
                `<span style="background-color: #28a745; color: white; padding: 3px 8px; border-radius: 12px; font-size: 12px; margin-left:10px;">Verified</span>` :
                `<span style="background-color: #ffc107; color: #333; padding: 3px 8px; border-radius: 12px; font-size: 12px; margin-left:10px;">Pending Verification</span>`;

            if (role === 'FACULTY_COORDINATOR' && p.status === 'UNDER_FACULTY_REVIEW_REPORT') {
                verifyHTML = `<button onclick="verifyReport(${p.id})" style="background-color: #28a745; color: white; border: none; padding: 8px 15px; border-radius: 4px; cursor: pointer; float: right; font-weight: bold;">Verify Report</button>`;
            }

            let reportDetailsHTML = `<p style="color:#666; font-style:italic;">Loading report details...</p>`;
            try {
                let rRes = await fetch(`http://127.0.0.1:8080/api/events/${p.id}/report`);
                if (rRes.ok) {
                    let rData = await rRes.json();
                    reportDetailsHTML = `
                        <p><strong>Summary:</strong> ${rData.summary || 'N/A'}</p>
                        <p><strong>Actual Participants:</strong> ${rData.actualParticipants || 'N/A'}</p>
                        <p><strong>Actual Expenditure:</strong> ₹${rData.actualExpenditure || '0.00'}</p>
                        ${rData.reportPdf ? `<p><strong>Supporting Documents:</strong> <a href="${rData.reportPdf}" target="_blank" style="color: #4f46e5; font-weight: 500;">View Drive Link</a></p>` : ''}
                    `;
                } else {
                    reportDetailsHTML = `<p style="color:#d9534f; font-style:italic;">No report details found on server.</p>`;
                }
            } catch (e) {
                reportDetailsHTML = `<p style="color:#d9534f; font-style:italic;">Failed to load report.</p>`;
            }

            html += `
                <div class="report-card" style="background:#f9f9f9; padding:20px; margin-bottom:20px; border-left: 5px solid #1e3c72; border-radius: 4px;">
                    ${verifyHTML}
                    <h3 style="margin-top:0; color:#333;">${p.title} <span style="font-size:14px; font-weight:normal; color:#666;">(${p.club ? p.club.name : 'General'})</span> ${statusDisplay}</h3>
                    <p><strong>Event Date:</strong> ${p.eventDate}</p>
                    <div style="background:white; padding:15px; border:1px solid #ddd; margin-top:10px;">
                        ${reportDetailsHTML}
                    </div>
                </div>
            `;
        }
        container.innerHTML = html;

    } catch (e) {
        container.innerHTML = `<p style="color:red;">Error: ${e.message}</p>`;
    }
}

async function verifyReport(id) {
    const userId = sessionStorage.getItem("userId") || "1";
    try {
        let res = await fetch(`http://127.0.0.1:8080/api/events/${id}/workflow`, {
            method: "POST",
            headers: { "Content-Type": "application/json", "Authorization": userId },
            body: JSON.stringify({ action: "UPDATE", targetStatus: "COMPLETED", commentText: "Report Verified" })
        });
        if (!res.ok) throw new Error(await res.text());
        alert("Report Verified Successfully!");
        location.reload();
    } catch (e) {
        alert("Error verifying report: " + e.message);
    }
}
