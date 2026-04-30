"""
Bill Settlement E2E Test
Tests:
  1. Register an event (Coordinator creates proposal)
  2. GS approves -> Faculty approves -> SA forwards -> ADSA approves -> event APPROVED
  3. Coordinator submits Bill Settlement
  4. Faculty Coordinator approves settlement
  5. SA Office approves settlement
  6. ADSA approves settlement
  7. Finance Office finalizes settlement
"""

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

# ── Login helpers ──────────────────────────────────────────────
def login(email):
    r = requests.post(f"{BASE}/auth/login",
                      json={"email": email, "password": "password"})
    if not r.ok:
        fail(f"Login failed for {email}", r)
    uid = r.json()["id"]
    ok(f"Logged in as {email}  (id={uid})")
    return uid

# ── Users from data.sql ─────────────────────────────────────────
step("Step 0 – Login all actors")
coordinator = login("cc_prog@sgms.edu")   # club_id=1, board_id=1
gs          = login("gs_tech@sgms.edu")   # board_id=1
faculty     = login("fac_tech@sgms.edu")  # board_id=1
sa          = login("sa@sgms.edu")
adsa        = login("adsa@sgms.edu")
finance     = login("finance@sgms.edu")

# ── 1. Create event ─────────────────────────────────────────────
step("Step 1 – Coordinator creates event proposal")
event_payload = {
    "title": "Settlement Test Event",
    "description": "Auto-test event for bill settlement pipeline.",
    "clubId": 1,
    "boardId": 1,
    "eventDate": "2026-05-01",
    "venue": "Main Auditorium",
    "budgetRequired": 20000,
    "expectedParticipants": 100,
    "fundingRequirements": "Institute Support",
    "resourcesRequired": "Projector, Sound System",
    "documentLink": "https://drive.google.com/test",
    "budgetItems": [
        {"itemName": "Decoration", "amount": 5000},
        {"itemName": "Catering",   "amount": 8000},
        {"itemName": "Sound",      "amount": 7000}
    ],
    "schedules": [
        {"subEventName": "Opening", "timing": "10:00 AM", "venue": "Stage"}
    ]
}
r = requests.post(f"{BASE}/events", json=event_payload, headers=hdr(coordinator))
if not r.ok:
    fail("Create event", r)
event = r.json()
event_id = event["id"]
ok(f"Event created  id={event_id}  status={event['status']}")

# ── 2. GS Approve ───────────────────────────────────────────────
step("Step 2 – GS approves event")
r = requests.post(f"{BASE}/events/{event_id}/workflow",
                  json={"action": "APPROVE", "comment": "GS approved."},
                  headers=hdr(gs))
if not r.ok:
    fail("GS approve", r)
ok(f"GS approved → {r.json()['status']}")

# ── 3. Faculty Approve ──────────────────────────────────────────
step("Step 3 – Faculty Coordinator approves event")
r = requests.post(f"{BASE}/events/{event_id}/workflow",
                  json={"action": "APPROVE", "comment": "Faculty approved."},
                  headers=hdr(faculty))
if not r.ok:
    fail("Faculty approve", r)
ok(f"Faculty approved → {r.json()['status']}")

# ── 4. SA Forward ───────────────────────────────────────────────
step("Step 4 – SA Office forwards event")
r = requests.post(f"{BASE}/events/{event_id}/workflow",
                  json={"action": "APPROVE", "comment": "SA forwarded."},
                  headers=hdr(sa))
if not r.ok:
    fail("SA forward", r)
ok(f"SA forwarded → {r.json()['status']}")

# ── 5. ADSA Final Approve ──────────────────────────────────────
step("Step 5 – ADSA gives final approval")
r = requests.post(f"{BASE}/events/{event_id}/workflow",
                  json={"action": "APPROVE", "comment": "ADSA approved."},
                  headers=hdr(adsa))
if not r.ok:
    fail("ADSA approve", r)
ok(f"ADSA approved → {r.json()['status']}")

# ── 6. Coordinator submits Bill Settlement ─────────────────────
step("Step 6 – Coordinator submits Bill Settlement")
settlement_payload = {
    "funds": [
        {"source": "Institute Grant", "amount": 15000},
        {"source": "Club Savings",    "amount": 3000}
    ],
    "expenses": [
        {"category": "Decoration", "itemName": "Flowers & Drapes", "amount": 4500,
         "vendorInfo": "Raju Flowers", "paymentStatus": "ALREADY_PAID", "proofType": "BILL"},
        {"category": "Catering",   "itemName": "Snacks & Meals",   "amount": 7800,
         "vendorInfo": "Hotel Sai",   "paymentStatus": "ALREADY_PAID", "proofType": "BILL"},
        {"category": "AV",         "itemName": "Sound System",     "amount": 6800,
         "vendorInfo": "SoundCo",     "paymentStatus": "YET_TO_BE_PAID", "proofType": "SELF_DECLARATION"}
    ],
    "documentsLink": "https://drive.google.com/bills_test",
    "reportLink":    "https://drive.google.com/report_test"
}
r = requests.post(f"{BASE}/events/{event_id}/settlements",
                  json=settlement_payload, headers=hdr(coordinator))
if not r.ok:
    fail("Submit settlement", r)
settlement = r.json()
settlement_id = settlement["id"]
ok(f"Settlement submitted  id={settlement_id}  status={settlement['status']}")
ok(f"  Total Funds:   ₹{settlement['totalCollection']}")
ok(f"  Total Expense: ₹{settlement['totalExpenditure']}")
ok(f"  Balance:       ₹{settlement['balance']}")

# ── 7. Faculty approves settlement ────────────────────────────
step("Step 7 – Faculty approves settlement")
r = requests.post(f"{BASE}/finance/settlements/{settlement_id}/workflow",
                  json={"action": "APPROVE", "remarks": "Faculty verified expenses."},
                  headers=hdr(faculty))
if not r.ok:
    fail("Faculty settle approve", r)
ok(f"Faculty approved settlement → {r.json()['status']}")

# ── 8. SA approves settlement ─────────────────────────────────
step("Step 8 – SA Office approves settlement")
r = requests.post(f"{BASE}/finance/settlements/{settlement_id}/workflow",
                  json={"action": "APPROVE", "remarks": "SA verified."},
                  headers=hdr(sa))
if not r.ok:
    fail("SA settle approve", r)
ok(f"SA approved settlement → {r.json()['status']}")

# ── 9. ADSA approves settlement ───────────────────────────────
step("Step 9 – ADSA approves settlement")
r = requests.post(f"{BASE}/finance/settlements/{settlement_id}/workflow",
                  json={"action": "APPROVE", "remarks": "ADSA verified."},
                  headers=hdr(adsa))
if not r.ok:
    fail("ADSA settle approve", r)
ok(f"ADSA approved settlement → {r.json()['status']}")

# ── 9.5 SA Office prints approval and forwards ────────────────
step("Step 9.5 – SA Office forwards to Finance")
r = requests.post(f"{BASE}/finance/settlements/{settlement_id}/workflow",
                  json={"action": "APPROVE", "remarks": "SA Final Forward"},
                  headers=hdr(sa))
if not r.ok:
    fail("SA final forward", r)
ok(f"SA final forwarded settlement → {r.json()['status']}")

# ── 10. Finance Office finalises ──────────────────────────────
step("Step 10 – Finance Office finalises settlement")
r = requests.post(f"{BASE}/finance/settlements/{settlement_id}/process",
                  json={"action": "APPROVE",
                        "transactionReference": "TXN-TEST-2026",
                        "remarks": "Payment processed via NEFT."},
                  headers=hdr(finance))
if not r.ok:
    fail("Finance finalize", r)
record = r.json()
ok(f"Finance processed → type={record.get('type')}  status={record.get('status')}")

# ── Final event status ─────────────────────────────────────────
step("Final Check – Event Status")
r = requests.get(f"{BASE}/events/{event_id}", headers=hdr(coordinator))
if not r.ok:
    fail("Fetch final event", r)
final = r.json()
ok(f"Final event status: {final['status']}")

print("\n" + "="*60)
print("  🎉  BILL SETTLEMENT E2E PIPELINE PASSED SUCCESSFULLY!")
print("="*60 + "\n")
