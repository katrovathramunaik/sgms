// finance.js

document.addEventListener("DOMContentLoaded", async function () {
    const userId = sessionStorage.getItem("userId") || "1";
    const role = sessionStorage.getItem("role");

    const validRoles = ["FACULTY_COORDINATOR", "FACULTY", "SA_OFFICE", "ADSA", "FINANCE_OFFICE"];
    if (!role || !validRoles.includes(role)) {
        alert("Access Denied: You do not have permission to verify bills.");
        window.location.href = "login.html";
        return;
    }

    loadPendingSettlements(userId);
});

async function loadPendingSettlements(userId) {
    const tbody = document.getElementById("financeTableBody");
    if (!tbody) return;

    try {
        let res = await fetch("http://127.0.0.1:8080/api/events", { headers: { "Authorization": userId } });
        if (!res.ok) throw new Error("Could not fetch events");
        let allProposals = await res.json();

        let pendingEvents = allProposals.filter(p => p.status === 'SETTLEMENT_FINANCE_PENDING');

        if (pendingEvents.length === 0) {
            tbody.innerHTML = `<tr><td colspan="7"><div style="text-align:center; padding: 20px; color:#666;">No pending bill settlements to review.</div></td></tr>`;
            return;
        }

        tbody.innerHTML = "";

        for (let p of pendingEvents) {
            let clubDisplay = p.club ? p.club.name : "General";

            // Fetch bills for this event
            let billsRes = await fetch(`http://127.0.0.1:8080/api/events/${p.id}/bills`, { headers: { "Authorization": userId } });
            let bills = await billsRes.json();

            let totalExpenses = 0;
            let docLinks = new Set();
            bills.forEach(b => {
                totalExpenses += parseFloat(b.amount || 0);
                if (b.receiptUrl) docLinks.add(b.receiptUrl);
            });

            let docHtml = Array.from(docLinks).map(link => `<a href="${link}" target="_blank" style="color:#1e3c72; text-decoration:underline;">📄 View Proof</a>`).join("<br>");

            let actionHTML = `
                <button class="btn-action btn-approve" onclick="verifyBills(${p.id})">Verify Bills</button>
                <div style="margin-top: 8px;">
                    <a href="proposal_details.html?id=${p.id}" style="color:#6b7280; text-decoration:underline;"><i class="fas fa-search"></i> Full Event Details</a>
                </div>
            `;

            tbody.innerHTML += `
                <tr>
                    <td><strong>${p.title}</strong><br><span style="font-size:12px;color:#666;">ID: ${p.id}</span></td>
                    <td>${clubDisplay}</td>
                    <td><strong style="color: #dc3545;">₹${totalExpenses.toFixed(2)}</strong></td>
                    <td style="color:#666; font-style:italic;">Fetched dynamically</td>
                    <td style="color:#666; font-style:italic;">Pending Verification</td>
                    <td>${docHtml || 'No Docs Listed'}</td>
                    <td>${actionHTML}</td>
                </tr>
            `;
        }

    } catch (e) {
        tbody.innerHTML = `<tr><td colspan="7" style="color:red; text-align:center;">Error: ${e.message}</td></tr>`;
    }
}

async function verifyBills(eventId) {
    const userId = sessionStorage.getItem("userId") || "1";

    if (!confirm("Are you sure you want to approve this settlement?")) return;

    try {
        // Step 1: find the settlement ID for this event
        let sRes = await fetch(`http://127.0.0.1:8080/api/events/${eventId}/settlements`, {
            headers: { "Authorization": userId }
        });
        if (!sRes.ok) throw new Error("Could not load settlement details");
        let settlement = await sRes.json();
        let settlementId = Array.isArray(settlement) ? settlement[0].id : settlement.id;

        // Step 2: call the correct settlement workflow endpoint
        let res = await fetch(`http://127.0.0.1:8080/api/finance/settlements/${settlementId}/workflow`, {
            method: "POST",
            headers: { "Content-Type": "application/json", "Authorization": userId },
            body: JSON.stringify({ action: "APPROVE" })
        });

        if (!res.ok) throw new Error(await res.text());
        alert("Settlement approved and forwarded to next stage!");
        location.reload();
    } catch (e) {
        alert("Error: " + e.message);
    }
}
