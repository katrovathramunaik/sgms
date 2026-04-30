import urllib.request
import json
import time

BASE_URL = 'http://localhost:8080/api/events'

def request(method, url, headers=None, body=None):
    if headers is None: headers = {}
    if body:
        data = json.dumps(body).encode('utf-8')
        headers['Content-Type'] = 'application/json'
    else:
        data = None
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req) as response:
            content = response.read()
            return json.loads(content.decode()) if content else {"status": "success"}
    except urllib.error.HTTPError as e:
        print(f"HTTPError: {e.code} - {e.read().decode()}")
        return None

print("=== Starting Workflow Verification ===")

# Create Event (CC Programming - ID 1)
print("1. Creating Event as CC Programming")
create_payload = {
    "title": "API Backend Test Event",
    "description": "desc",
    "eventDate": "2026-05-10",
    "venue": "Test Venue",
    "expectedParticipants": 100,
    "budgetItems": [{"itemName": "Food", "amount": 200}],
    "scheduleItems": [{"subEventName": "Main", "timing": "10:00", "venue": "Test"}]
}
event = request('POST', BASE_URL, headers={'Authorization': '1'}, body=create_payload)
if not event:
    print("Failed to create event")
    exit(1)
idx = event.get('id')
print(f"Created Event ID: {idx}, Status: {event.get('status')}")

def update_workflow(user_id, action, targetStatus="", comment="", extra={}):
    payload = {"action": action, "targetStatus": targetStatus, "commentText": comment}
    payload.update(extra)
    res = request('POST', f'{BASE_URL}/{idx}/workflow', headers={'Authorization': str(user_id)}, body=payload)
    return res

# GS Approve (ID 4)
print("2. GS Approving")
res = update_workflow(4, "APPROVE")
print(f"GS Approved. Status: {res.get('status')}")

# SA Forward (ID 8)
print("3. SA Forwarding")
res = update_workflow(8, "APPROVE")
print(f"SA Forwarded. Status: {res.get('status')}")

# Faculty Suggest Modification (ID 6)
print("4. Faculty Suggests Modification")
res = update_workflow(6, "UPDATE", "MODIFICATION_REQUIRED", "Please update the budget")
print(f"Faculty Suggested Mod. Status: {res.get('status')}")

# CC Resubmit (ID 1)
print("5. CC Resubmits")
# Actually, the logic usually is CC calls an API to update the event, or update_workflow?
# Let's see how CC resubmits. They call update_workflow with "RESUBMIT"! Wait, the frontend code uses "RESUBMIT" for actionCommand?
# proposal.js says: onclick="updateStatus(${p.id}, 'RESUBMIT')"
res = update_workflow(1, "RESUBMIT")
print(f"CC Resubmitted. Status: {res.get('status')}")

# Final Approvals
print("6. Full Approval Flow")
res = update_workflow(4, "APPROVE")
print(f"GS Approved. Status: {res.get('status')}")
res = update_workflow(8, "APPROVE")
print(f"SA Forwarded. Status: {res.get('status')}")
res = update_workflow(6, "APPROVE")
print(f"Faculty Approved. Status: {res.get('status')}")
res = update_workflow(9, "APPROVE") # ADSA (ID 9)
print(f"ADSA Approved. Status: {res.get('status')}")

# Bill Settlement
print("7. CC Submits Bill")
bill_payload = {
    "amount": "500",
    "description": "Food Supply",
    "receiptUrl": "http://example.com/receipt"
}
request('POST', f'{BASE_URL}/{idx}/bills', headers={'Authorization': '1'}, body=bill_payload)
res = update_workflow(1, "UPDATE", "SETTLEMENT_SUBMITTED")
print(f"Settlement Submitted. Status: {res.get('status')}")

# Faculty verfies Bill
print("8. Faculty Verifies Bill")
res = update_workflow(6, "UPDATE", "COMPLETED")
print(f"Bills verified. Final Status: {res.get('status')}")
print("=== Workflow Verification Complete ===")
