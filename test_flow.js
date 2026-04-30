const fs = require('fs');

async function main() {
    // 1. Read Users
    const content = fs.readFileSync('users.txt', 'utf16le');
    const lines = content.split('\n');
    const roles = {};
    for (let line of lines) {
        const [id, role] = line.trim().split('\t');
        if (id && role && id !== 'id') {
            if (!roles[role]) roles[role] = id;
        }
    }

    console.log("Found roles:", roles);

    const getUserId = (role) => {
        if (!roles[role]) throw new Error(`User with role ${role} not found.`);
        return roles[role];
    };

    const host = 'http://127.0.0.1:8080';

    // 2. Create Preliminary Event
    console.log("==> Creating Preliminary Event...");
    let coordId = getUserId('COORDINATOR');
    let res = await fetch(`${host}/api/events`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': coordId },
        body: JSON.stringify({
            title: "Automated Report Test Event",
            description: "End to end test event for report submission",
            venue: "Main Hall",
            expectedParticipants: 200,
            budgetRequired: 15000,
            proposalType: "PRELIMINARY"
        })
    });
    if (!res.ok) throw new Error("Failed to create event: " + await res.text());
    let event = await res.json();
    let eventId = event.id;
    console.log(`Created Event ID: ${eventId} (Status: ${event.status})`);

    // 3. Preliminary Approvals
    const approve = async (roleName) => {
        console.log(`==> Approving as ${roleName}...`);
        let r = await fetch(`${host}/api/events/${eventId}/workflow`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': getUserId(roleName) },
            body: JSON.stringify({ action: 'APPROVED', comment: 'Looks good' })
        });
        if (!r.ok) throw new Error(`Approval failed for ${roleName}: ` + await r.text());
        let e = await r.json();
        console.log(`Event Status now: ${e.status}`);
    };

    try { await approve('GS'); } catch (e) { console.log("GS skipped/failed", e.message.substring(0, 50)); }
    try { await approve('SA'); } catch (e) { console.log("SA skipped/failed", e.message.substring(0, 50)); }
    try { await approve('FACULTY'); } catch (e) { console.log("FACULTY skipped/failed", e.message.substring(0, 50)); }
    try { await approve('ADSA'); } catch (e) { console.log("ADSA skipped/failed", e.message.substring(0, 50)); }

    // 4. Submit Final Proposal
    console.log("==> Promoting to Final Proposal...");
    let req2 = await fetch(`${host}/api/events/${eventId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': coordId },
        body: JSON.stringify({
            title: "Automated Report Test Event (FINAL)",
            proposalType: "FINAL",
            budgetRequired: 15000,
            sponsorAmount: 5000
        })
    });
    if (!req2.ok) throw new Error("Failed final proposal mapping: " + await req2.text());
    event = await req2.json();
    console.log(`Event Status now: ${event.status}`);

    // 5. Final Approvals
    try { await approve('GS'); } catch (e) { }
    try { await approve('SA'); } catch (e) { }
    try { await approve('FACULTY'); } catch (e) { }
    try { await approve('ADSA'); } catch (e) { }

    console.log("DONE! The event should now be APPROVED and ready for reporting. Event ID:", eventId);
}

main().catch(console.error);
