let allSettlements = [];

document.addEventListener("DOMContentLoaded", async () => {
    let role = sessionStorage.getItem("role");
    if (role === "FINANCE_OFFICE" || role === "SA_OFFICE" || role === "SA" || role === "ADSA") {
        document.getElementById("boardBudgetsSection").style.display = "block";
        await fetchBoardBudgets();
    }
    await fetchSettlements();
});

async function fetchBoardBudgets() {
    const userId = sessionStorage.getItem("userId") || "1";
    try {
        let res = await fetch("http://127.0.0.1:8080/api/finance/boards", {
            headers: { "Authorization": userId }
        });
        if (!res.ok) throw new Error(await res.text());
        let boards = await res.json();

        let grid = document.getElementById("boardBudgetsGrid");
        grid.innerHTML = "";

        boards.forEach(b => {
            let total = b.totalBudget || 0;
            let used = b.usedBudget || 0;
            let rem = b.remainingBudget || 0;

            grid.innerHTML += `
                <div class="stat-card" style="border-left-color: var(--primary);">
                    <h4>${b.board ? b.board.name : 'Unknown Board'}</h4>
                    <div style="font-size:13px; margin-top:10px;">
                        <div style="display:flex; justify-content:space-between; margin-bottom:5px;">
                            <span style="color:var(--text-muted);">Allocated:</span>
                            <strong>₹${total.toLocaleString()}</strong>
                        </div>
                        <div style="display:flex; justify-content:space-between; margin-bottom:5px;">
                            <span style="color:var(--danger);">Used:</span>
                            <strong>₹${used.toLocaleString()}</strong>
                        </div>
                        <div style="display:flex; justify-content:space-between; font-size:15px; border-top:1px solid #eee; padding-top:5px; margin-top:5px;">
                            <span style="color:var(--secondary); font-weight:bold;">Remaining:</span>
                            <strong>₹${rem.toLocaleString()}</strong>
                        </div>
                    </div>
                </div>
            `;
        });
    } catch (e) {
        console.error("Failed to load budgets: ", e);
        document.getElementById("boardBudgetsGrid").innerHTML = `<div style="color:red; padding:10px;">Failed to load board budgets.</div>`;
    }
}

async function fetchSettlements() {
    const userId = sessionStorage.getItem("userId") || "1";
    try {
        let res = await fetch("http://127.0.0.1:8080/api/finance/settlements", {
            headers: { "Authorization": userId }
        });
        if (!res.ok) throw new Error(await res.text());
        allSettlements = await res.json();

        populateClubFilter();
        renderTable(allSettlements);
        updateStats();
    } catch (e) {
        document.getElementById("financeTableBody").innerHTML = `<tr><td colspan="13" style="text-align:center; color:red;">Error: ${e.message}</td></tr>`;
    }
}

function populateClubFilter() {
    let clubs = new Set();
    allSettlements.forEach(s => {
        if (s.event && s.event.club) clubs.add(s.event.club.name);
    });
    let cSelect = document.getElementById("filterClub");
    clubs.forEach(c => {
        cSelect.innerHTML += `<option value="${c}">${c}</option>`;
    });
}

function classifyStatus(rawStatus) {
    let userRole = sessionStorage.getItem("role");
    const pendingStatuses = ["FACULTY_PENDING", "SA_VERIFICATION_PENDING", "ADSA_VERIFICATION_PENDING", "FINANCE_PENDING", "SA_FINAL_APPROVAL_PENDING"];
    if (pendingStatuses.includes(rawStatus)) {
        if (userRole === "FACULTY_COORDINATOR" && rawStatus === "FACULTY_PENDING") return "PENDING";
        if ((userRole === "SA_OFFICE" || userRole === "SA") && (rawStatus === "SA_VERIFICATION_PENDING" || rawStatus === "SA_FINAL_APPROVAL_PENDING")) return "PENDING";
        if (userRole === "ADSA" && rawStatus === "ADSA_VERIFICATION_PENDING") return "PENDING";
        if (userRole === "FINANCE_OFFICE" && rawStatus === "FINANCE_PENDING") return "PENDING";
        return "FORWARDED";
    }
    if (rawStatus === "COMPLETED" || rawStatus === "VERIFIED_AND_CLOSED") return "DONE";
    if (rawStatus && rawStatus.includes("REJECTED")) return "REJECTED";
    return "PENDING";
}

function filterData() {
    let sName = document.getElementById("searchName").value.toLowerCase();
    let sClub = document.getElementById("filterClub").value;
    let sStatus = document.getElementById("filterStatus").value;

    let filtered = allSettlements.filter(s => {
        let evName = s.event ? s.event.title.toLowerCase() : "";
        let clubName = (s.event && s.event.club) ? s.event.club.name : "";
        let classStatus = classifyStatus(s.status);

        let matchName = evName.includes(sName);
        let matchClub = (sClub === "ALL" || clubName === sClub);
        let matchStatus = (sStatus === "ALL" || classStatus === sStatus);

        return matchName && matchClub && matchStatus;
    });

    renderTable(filtered);
}

function renderTable(data) {
    const tbody = document.getElementById("financeTableBody");
    tbody.innerHTML = "";

    if (data.length === 0) {
        tbody.innerHTML = `<tr><td colspan="15" style="text-align:center; padding:20px; color:#666;">No records found.</td></tr>`;
        return;
    }

    let role = sessionStorage.getItem("role");

    data.forEach((s, idx) => {
        let ev = s.event || {};

        let col = s.totalCollection || 0;
        let advance = s.advanceTaken || 0;
        let exp = s.totalExpenditure || 0;
        let reimb = s.balance || (col - exp); // Correct balance calculation

        let badgeClass = "badge-pending";
        let displayStatus = "Pending";
        let cStatus = classifyStatus(s.status);
        let approvedYesNo = "No";

        if (cStatus === "DONE") { badgeClass = "badge-done"; displayStatus = "Done"; approvedYesNo = "Yes"; }
        else if (cStatus === "FORWARDED") { badgeClass = "badge-forwarded"; displayStatus = "Forwarded"; approvedYesNo = "Yes"; }
        else if (cStatus === "REJECTED") { badgeClass = "badge-rejected"; displayStatus = "Rejected"; }

        let dateDisp = ev.eventDate || "TBA";
        let subDate = s.createdAt ? new Date(s.createdAt).toLocaleDateString() : "N/A";
        let remDate = s.reimbursementDate ? new Date(s.reimbursementDate).toLocaleDateString() : "-";

        let billsCell = s.documentsLink ? `<a href="${s.documentsLink}" target="_blank" style="color:#2563eb; text-decoration:underline;"><i class="fas fa-file-invoice"></i> View Bills</a>` : '<span style="color:#999;">—</span>';
        let reportCell = s.reportLink ? `<a href="${s.reportLink}" target="_blank" style="color:#059669; text-decoration:underline; display:block; margin-bottom:5px;"><i class="fas fa-file-alt"></i> View Report</a>` : ``;
        reportCell += `<a href="proposal_details.html?id=${ev.id}" style="color:#6b7280; text-decoration:underline; display:block;"><i class="fas fa-search"></i> Full Details</a>`;

        // Print buttons for SA Office after ADSA approval
        let printButtons = '';
        if (s.status === 'SA_FINAL_APPROVAL_PENDING' && (role === 'SA_OFFICE' || role === 'SA')) {
            printButtons = `
            <div style="margin-top:10px; background:#f0fdf4; border:1px solid #bbf7d0; border-radius:10px; padding:10px 12px;">
                <div style="font-size:10px; font-weight:800; color:#166534; text-transform:uppercase; letter-spacing:0.5px; margin-bottom:8px;">✅ Verified by ADSA — Print Documents</div>
                <div style="display:flex; flex-direction:column; gap:6px;">
                    <button class="btn" style="background:#1e40af; color:#fff; font-size:12px; padding:6px 10px; border-radius:7px; border:none; cursor:pointer; display:flex; align-items:center; gap:6px; font-weight:700;" onclick="printSettlementDoc(${s.id}, ${ev.id}, '${(ev.title || '').replace(/'/g, '')}')">
                        <i class="fas fa-print"></i> Print Bill Settlement
                    </button>
                    <button class="btn" style="background:#059669; color:#fff; font-size:12px; padding:6px 10px; border-radius:7px; border:none; cursor:pointer; display:flex; align-items:center; gap:6px; font-weight:700;" onclick="printReportDoc(${ev.id}, '${(ev.title || '').replace(/'/g, '')}')">
                        <i class="fas fa-file-alt"></i> Print Event Report
                    </button>
                </div>
            </div>`;
        }
        reportCell += printButtons;

        // Actions
        let actionHtml = s.remarks || "-";
        if (cStatus === "PENDING" && (role === "FACULTY_COORDINATOR" || role === "SA_OFFICE" || role === "SA" || role === "ADSA" || role === "FINANCE_OFFICE")) {
            let approveText = role === "FINANCE_OFFICE" ? "Settle Funds" : "Approve";
            let modButton = role !== "FINANCE_OFFICE" ? `<button class="btn btn-action" style="background-color:#F59E0B;" onclick="processDoc(${s.id}, 'REQUEST_MODIFICATION')">Ask Mod</button>` : "";
            actionHtml = `
                <input type="text" id="rmk-${s.id}" class="remark-input" placeholder="Add remark..." value="${s.remarks || ''}">
                <div style="margin-top:8px; display:flex; gap:5px; flex-wrap:wrap;">
                    <button class="btn btn-approve" onclick="processDoc(${s.id}, 'APPROVE')">${approveText}</button>
                    ${modButton}
                    <button class="btn btn-reject" onclick="processDoc(${s.id}, 'REJECT')">Reject</button>
                </div>
            `;
        }

        tbody.innerHTML += `
            <tr>
                <td>${idx + 1}</td>
                <td><strong>${ev.title || 'N/A'}</strong></td>
                <td>${ev.club ? ev.club.name : 'Gen'}</td>
                <td>${dateDisp}</td>
                <td>₹${col.toLocaleString()}</td>
                <td>₹${advance.toLocaleString()}</td>
                <td style="font-weight:600;">₹${exp.toLocaleString()}</td>
                <td style="color:${reimb < 0 ? '#DC2626' : '#059669'}; font-weight:bold;">₹${reimb.toLocaleString()}</td>
                <td>${subDate}</td>
                <td>${remDate}</td>
                <td>${billsCell}</td>
                <td>${reportCell}</td>
                <td><span class="badge ${badgeClass}">${displayStatus}</span></td>
                <td>${approvedYesNo}</td>
                <td>${actionHtml}</td>
            </tr>
        `;
    });
}

function updateStats() {
    let pending = 0, done = 0, fwd = 0;
    allSettlements.forEach(s => {
        let c = classifyStatus(s.status);
        if (c === "PENDING") pending++;
        else if (c === "DONE") done++;
        else if (c === "FORWARDED") fwd++;
    });
    document.getElementById("statPending").innerText = pending;
    document.getElementById("statDone").innerText = done;
    document.getElementById("statForwarded").innerText = fwd;
}

async function processDoc(id, action) {
    let rmkInput = document.getElementById("rmk-" + id);
    let remarks = rmkInput ? rmkInput.value : "";
    let role = sessionStorage.getItem("role");

    if (action === "REJECT" && !remarks) {
        alert("Remarks are required when rejecting a settlement!");
        return;
    }

    if (!confirm("Are you sure you want to " + action + " this record?")) return;

    try {
        let userId = sessionStorage.getItem("userId") || "1";

        if (role === "FINANCE_OFFICE") {
            let txRef = prompt("Enter Transaction Reference / NEFT Number (optional):") || "";
            let res = await fetch(`http://127.0.0.1:8080/api/finance/settlements/${id}/process`, {
                method: "POST",
                headers: { "Content-Type": "application/json", "Authorization": userId },
                body: JSON.stringify({ action: action, remarks: remarks, transactionReference: txRef })
            });
            if (!res.ok) throw new Error(await res.text());
        } else {
            let res = await fetch(`http://127.0.0.1:8080/api/finance/settlements/${id}/workflow`, {
                method: "POST",
                headers: { "Content-Type": "application/json", "Authorization": userId },
                body: JSON.stringify({ action: action, remarks: remarks })
            });
            if (!res.ok) throw new Error(await res.text());
        }

        alert("Record updated successfully!");
        fetchSettlements(); // refresh
    } catch (e) {
        alert("Error updating: " + e.message);
    }
}

async function printSettlementDoc(settlementId, eventId, eventTitle) {
    const userId = sessionStorage.getItem("userId") || "1";
    try {
        let [sRes, evRes] = await Promise.all([
            fetch(`http://127.0.0.1:8080/api/events/${eventId}/settlements`, { headers: { "Authorization": userId } }),
            fetch(`http://127.0.0.1:8080/api/events/${eventId}`, { headers: { "Authorization": userId } })
        ]);
        let s = await sRes.json();
        let ev = await evRes.json();
        if (Array.isArray(s)) s = s[0];

        const totalCol = parseFloat(s.totalCollection || 0);
        const totalExp = parseFloat(s.totalExpenditure || 0);
        const advance = parseFloat(s.advanceTaken || 0);
        const balance = parseFloat(s.balance || 0);

        let fundsRows = (s.funds || []).map(f =>
            `<tr><td>${f.source || '—'}</td><td style="text-align:right;">₹${parseFloat(f.amount).toLocaleString()}</td></tr>`
        ).join('');

        let expRows = (s.expenses || []).map(x =>
            `<tr><td>${x.itemName || '—'}</td><td>${x.category || '—'}</td><td>${x.vendorInfo || '—'}</td><td>${(x.proofType || '—').replace(/_/g, ' ')}</td><td>${(x.paymentStatus || '—').replace(/_/g, ' ')}</td><td style="text-align:right;">₹${parseFloat(x.amount).toLocaleString()}</td></tr>`
        ).join('');

        const reimbLabel = balance < 0
            ? `<strong style="color:#7c3aed;font-size:15px;">💸 Reimbursement Required: ₹${Math.abs(balance).toLocaleString()}</strong>`
            : balance > 0
                ? `<strong style="color:#059669;font-size:15px;">✅ Surplus to Return: ₹${balance.toLocaleString()}</strong>`
                : `<strong style="color:#1e40af;font-size:15px;">⚖️ Balanced (₹0)</strong>`;

        const html = `<!DOCTYPE html><html><head><meta charset="UTF-8">
        <title>Bill Settlement — ${eventTitle}</title>
        <style>
            body{font-family:'Segoe UI',Arial,sans-serif;margin:30px;color:#111;font-size:13px;}
            .stamp{border:3px solid #059669;border-radius:10px;padding:12px 22px;display:inline-block;color:#059669;font-weight:800;font-size:16px;letter-spacing:1px;text-align:center;line-height:1.4;}
            h1{font-size:21px;margin-bottom:4px;}
            h2{font-size:13px;color:#475569;margin-top:20px;margin-bottom:8px;border-bottom:2px solid #e5e7eb;padding-bottom:4px;text-transform:uppercase;letter-spacing:0.5px;}
            table{width:100%;border-collapse:collapse;margin-top:6px;font-size:12px;}
            th{background:#f1f5f9;padding:8px 10px;text-align:left;font-size:11px;text-transform:uppercase;color:#475569;}
            td{padding:8px 10px;border-top:1px solid #e5e7eb;}
            .stat-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:14px 0;}
            .stat{background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:12px;text-align:center;}
            .stat-val{font-size:20px;font-weight:800;margin-top:4px;}
            .stat-lbl{font-size:10px;color:#64748b;text-transform:uppercase;}
            .footer{margin-top:40px;border-top:1px solid #e5e7eb;padding-top:10px;text-align:center;color:#9ca3af;font-size:11px;}
            @media print{body{margin:10px;}.no-print{display:none;}}
        </style></head><body>
        <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:20px;">
            <div>
                <h1>📋 Bill Settlement Report</h1>
                <p style="color:#64748b;margin:3px 0;">Event: <strong>${eventTitle}</strong></p>
                <p style="color:#64748b;margin:3px 0;">Club: ${ev.club ? ev.club.name : '—'} &nbsp;|&nbsp; Date: ${ev.eventDate || '—'} &nbsp;|&nbsp; Venue: ${ev.venue || '—'}</p>
                <p style="color:#64748b;margin:3px 0;">Status: <strong>Pending SA Final Approval</strong></p>
            </div>
            <div class="stamp">✅ APPROVED BY ADSA<br><span style="font-size:11px;font-weight:500;color:#047857;">Verification Complete</span></div>
        </div>

        <div class="stat-grid">
            <div class="stat"><div class="stat-lbl">Total Collected</div><div class="stat-val" style="color:#15803d;">₹${totalCol.toLocaleString()}</div></div>
            <div class="stat"><div class="stat-lbl">Total Spent</div><div class="stat-val" style="color:#dc2626;">₹${totalExp.toLocaleString()}</div></div>
            <div class="stat"><div class="stat-lbl">Advance Taken</div><div class="stat-val" style="color:#7c3aed;">₹${advance.toLocaleString()}</div></div>
            <div class="stat"><div class="stat-lbl">Net Balance</div><div class="stat-val" style="color:${balance < 0 ? '#dc2626' : '#059669'};">₹${balance.toLocaleString()}</div></div>
        </div>
        <p style="margin:10px 0 18px 0;">${reimbLabel}</p>

        <h2>💰 Funds Collected</h2>
        <table><thead><tr><th>Source</th><th style="text-align:right;">Amount</th></tr></thead>
        <tbody>${fundsRows || '<tr><td colspan="2" style="color:#9ca3af;text-align:center;">No fund records</td></tr>'}</tbody></table>

        <h2>🧾 Itemized Expenditures</h2>
        <table><thead><tr><th>Item</th><th>Category</th><th>Vendor</th><th>Proof</th><th>Pay Status</th><th style="text-align:right;">Amount</th></tr></thead>
        <tbody>${expRows || '<tr><td colspan="6" style="color:#9ca3af;text-align:center;">No expense records</td></tr>'}</tbody></table>

        ${s.documentsLink ? `<p style="margin-top:16px;">📁 Bills Folder: <a href="${s.documentsLink}">${s.documentsLink}</a></p>` : ''}
        ${s.remarks ? `<div style="margin-top:14px;background:#f9fafb;border-left:4px solid #6366f1;border-radius:6px;padding:10px 14px;"><strong>Approver Remarks:</strong> ${s.remarks}</div>` : ''}

        <div class="footer">Generated by SGMS &nbsp;·&nbsp; ${new Date().toLocaleString('en-IN')} &nbsp;·&nbsp; CONFIDENTIAL</div>
        <script>window.onload=function(){window.print();}<\/script>
        </body></html>`;

        let win = window.open('', '_blank', 'width=960,height=720');
        win.document.write(html);
        win.document.close();
    } catch (e) { alert("Error generating print: " + e.message); }
}

async function printReportDoc(eventId, eventTitle) {
    const userId = sessionStorage.getItem("userId") || "1";
    try {
        let [evRes, repRes] = await Promise.all([
            fetch(`http://127.0.0.1:8080/api/events/${eventId}`, { headers: { "Authorization": userId } }),
            fetch(`http://127.0.0.1:8080/api/events/${eventId}/report`, { headers: { "Authorization": userId } })
        ]);
        let ev = await evRes.json();
        let rep = repRes.ok ? await repRes.json() : null;

        const html = `<!DOCTYPE html><html><head><meta charset="UTF-8">
        <title>Event Report — ${eventTitle}</title>
        <style>
            body{font-family:'Segoe UI',Arial,sans-serif;margin:30px;color:#111;font-size:13px;}
            .stamp{border:3px solid #059669;border-radius:10px;padding:12px 22px;display:inline-block;color:#059669;font-weight:800;font-size:16px;letter-spacing:1px;text-align:center;line-height:1.4;}
            h1{font-size:21px;margin-bottom:4px;}
            h2{font-size:13px;color:#475569;margin-top:20px;margin-bottom:8px;border-bottom:2px solid #e5e7eb;padding-bottom:4px;text-transform:uppercase;letter-spacing:0.5px;}
            .info-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:14px 0;}
            .info-box{background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:12px;}
            .info-label{font-size:10px;color:#64748b;text-transform:uppercase;margin-bottom:4px;}
            .info-val{font-size:18px;font-weight:800;}
            .summary-box{background:#f9fafb;border:1px solid #e5e7eb;border-left:4px solid #10b981;border-radius:8px;padding:14px 16px;line-height:1.8;white-space:pre-wrap;margin-top:10px;font-size:13px;}
            .footer{margin-top:40px;border-top:1px solid #e5e7eb;padding-top:10px;text-align:center;color:#9ca3af;font-size:11px;}
            @media print{body{margin:10px;}}
        </style></head><body>
        <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:20px;">
            <div>
                <h1>📊 Post-Event Report</h1>
                <p style="color:#64748b;margin:3px 0;">Event: <strong>${eventTitle}</strong></p>
                <p style="color:#64748b;margin:3px 0;">Club: ${ev.club ? ev.club.name : '—'} &nbsp;|&nbsp; Date: ${ev.eventDate || '—'}${ev.eventEndDate && ev.eventEndDate !== ev.eventDate ? ' → ' + ev.eventEndDate : ''} &nbsp;|&nbsp; Venue: ${ev.venue || '—'}</p>
                <p style="color:#64748b;margin:3px 0;">Status: <strong>Pending SA Final Approval</strong></p>
            </div>
            <div class="stamp">✅ APPROVED BY ADSA<br><span style="font-size:11px;font-weight:500;color:#047857;">Verification Complete</span></div>
        </div>

        ${rep ? `
        <div class="info-grid">
            <div class="info-box"><div class="info-label">Actual Participants</div><div class="info-val" style="color:#15803d;">${rep.actualParticipants ?? '—'}</div></div>
            <div class="info-box"><div class="info-label">Actual Expenditure</div><div class="info-val" style="color:#dc2626;">₹${rep.actualExpenditure != null ? parseFloat(rep.actualExpenditure).toLocaleString() : '—'}</div></div>
            <div class="info-box"><div class="info-label">Submitted By</div><div class="info-val" style="font-size:14px;">${rep.submittedBy ? rep.submittedBy.name : '—'}</div></div>
        </div>
        <h2>📄 Event Summary</h2>
        <div class="summary-box">${rep.summary || '—'}</div>
        ${rep.reportPdf ? `<p style="margin-top:16px;">🔗 Report / Photos Link: <a href="${rep.reportPdf}">${rep.reportPdf}</a></p>` : ''}
        ` : '<p style="color:#9ca3af;margin-top:20px;padding:20px;background:#f9fafb;border-radius:8px;text-align:center;">No post-event report has been submitted for this event yet.</p>'}

        <div class="footer">Generated by SGMS &nbsp;·&nbsp; ${new Date().toLocaleString('en-IN')} &nbsp;·&nbsp; CONFIDENTIAL</div>
        <script>window.onload=function(){window.print();}<\/script>
        </body></html>`;

        let win = window.open('', '_blank', 'width=960,height=720');
        win.document.write(html);
        win.document.close();
    } catch (e) { alert("Error generating print: " + e.message); }
}
