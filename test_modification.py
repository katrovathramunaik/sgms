import requests
import json
import sys

BASE = "http://localhost:8080/api"

def hdr(user_id):
    return {"Authorization": str(user_id), "Content-Type": "application/json"}

def step(msg):
    print(f"\n{'='*60}")
    print(f"  {msg}")
    print('='*60)

def ok(msg):
    print(f"  ✅ {msg}")

def fail(msg, res):
    print(f"  ❌ {msg}")
    try:
        print(f"     Response: {res.status_code} - {res.text[:300]}")
    except:
        pass
    sys.exit(1)

def login(email):
    r = requests.post(f"{BASE}/auth/login", json={"email": email, "password": "password"})
    if not r.ok:
        fail(f"Login failed for {email}", r)
    return r.json()["id"]

step("Step 0 – Login")
coordinator = login("cc_prog@sgms.edu")
sa = login("sa@sgms.edu")

step("Step 1 – Create and pre-approve Event")
payload = {
    "title": "Mod Test Event", "clubId": 1, "boardId": 1, "budgetRequired": 200, "status": "APPROVED"
}
r = requests.post(f"{BASE}/events", json=payload, headers=hdr(coordinator))
event_id = r.json()["id"]
# hack: direct approve
requests.post(f"{BASE}/events/{event_id}/workflow", json={"action": "APPROVE"}, headers=hdr(login("adsa@sgms.edu")))
requests.post(f"{BASE}/events/{event_id}/workflow", json={"action": "APPROVE"}, headers=hdr(login("gs_tech@sgms.edu")))

step("Step 2 - Coordinator submits Settlement")
settlement = {
    "funds": [{"source": "Club", "amount": 100}],
    "expenses": [{"itemName": "Flags", "amount": 100, "category": "Decor"}],
    "documentsLink": "link-to-docs",
    "reportLink": "link-to-report"
}
r = requests.post(f"{BASE}/events/{event_id}/settlements", json=settlement, headers=hdr(coordinator))
if not r.ok: fail("Submit initial settlement", r)
s_id = r.json()["id"]
ok(f"Settlement ID: {s_id}")

step("Step 3 - SA requests modification")
# we expect it goes FACULTY -> SA
# Let's just have faculty approve first
requests.post(f"{BASE}/finance/settlements/{s_id}/workflow", json={"action": "APPROVE"}, headers=hdr(login("fac_tech@sgms.edu")))
# SA requests mod
r = requests.post(f"{BASE}/finance/settlements/{s_id}/workflow", json={"action": "REQUEST_MODIFICATION", "remarks": "Fix the amounts"}, headers=hdr(sa))
if not r.ok: fail("Request modification", r)
ok(f"Status is now {r.json()['status']}")

step("Step 4 - Coordinator Resubmits")
# we submit again to same endpoint
settlement["expenses"][0]["amount"] = 200
r = requests.post(f"{BASE}/events/{event_id}/settlements", json=settlement, headers=hdr(coordinator))
if not r.ok: fail("Resubmit settlement", r)
ok(f"Resubmitted successfully! Status: {r.json()['status']}")

print("\nSUCCESS!")
