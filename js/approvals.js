document.addEventListener("DOMContentLoaded", async function () {
    const userId = sessionStorage.getItem("userId") || "1";

    try {
        let res = await fetch("http://127.0.0.1:8080/api/events/my-approvals", {
            headers: { "Authorization": userId }
        });

        if (!res.ok) {
            throw new Error(await res.text());
        }

        let events = await res.json();
        const tbody = document.getElementById("approvalsTableBody");
        tbody.innerHTML = "";

        if (events.length === 0) {
            tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; padding: 20px; color:#666;">You have not interacted with any events yet.</td></tr>`;
            return;
        }

        events.forEach(e => {
            let clubDisplay = (e.createdBy && (e.createdBy.role === 'GS' || e.createdBy.role === 'GS_BOARD')) ? (e.board ? e.board.name : 'Board') : (e.club ? e.club.name : "General");
            let dateDisplay = e.eventDate ? new Date(e.eventDate).toLocaleDateString() : 'TBD';
            let statusFmt = e.status.replace(/_/g, ' ');

            let badgeColor = "#e0e0e0";
            if (e.status === "COMPLETED" || e.status === "APPROVED") badgeColor = "#b2dfdb";
            else if (e.status === "REJECTED") badgeColor = "#ffccbc";
            else if (e.status.includes("PENDING")) badgeColor = "#fff9c4";

            tbody.innerHTML += `
                <tr>
                    <td><strong style="color: #1a237e;">${e.title}</strong></td>
                    <td>${clubDisplay}</td>
                    <td><span class="status-badge" style="background-color: ${badgeColor}; padding: 6px 12px; border-radius: 20px; font-size: 13px;">${statusFmt}</span></td>
                    <td>${dateDisplay}</td>
                </tr>
            `;
        });
    } catch (e) {
        document.getElementById("approvalsTableBody").innerHTML = `<tr><td colspan="4" style="text-align:center; color:red;">Error: ${e.message}</td></tr>`;
    }
});
