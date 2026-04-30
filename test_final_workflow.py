"""
test_final_workflow.py
======================
Tests the FINAL ("main") proposal workflow end-to-end.
This is the most important proposal type — once PRELIM is approved,
a FINAL proposal is submitted and goes through the same chain but
ends at APPROVED (not PRELIM_APPROVED).

Final approval chain:
  CC (User 1)   → FINAL_PENDING_GS
  GS (User 4)   → FINAL_PENDING_VP
  VP (User 11)  → FINAL_PENDING_PRESIDENT
  Pres (User 10)→ FINAL_PENDING_SA
  SA (User 8)   → FINAL_PENDING_FACULTY
  Fac (User 6)  → FINAL_PENDING_ADSA
  ADSA (User 9) → APPROVED  ✅

Run with: python test_final_workflow.py
"""

import urllib.request
import json
import sys

BASE = 'http://127.0.0.1:8080/api'


# ─── HTTP helper ────────────────────────────────────────────────────────────
def req(method, url, headers=None, body=None, expect_ok=True):
    if headers is None:
        headers = {}
    data = None
    if body is not None:
        data = json.dumps(body).encode('utf-8')
        headers['Content-Type'] = 'application/json'
    r = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(r) as resp:
            content = resp.read()
            return json.loads(content) if content else {}
    except urllib.error.HTTPError as e:
        body_text = e.read().decode('utf-8', errors='replace')
        if expect_ok:
            print(f"  ❌ HTTP {e.code} at {url}: {body_text}")
            sys.exit(1)
        return {'error': body_text, 'status_code': e.code}
    except Exception as e:
        if expect_ok:
            print(f"  ❌ Connection error: {e}")
            sys.exit(1)
        return {'error': str(e)}


def approve(event_id, user_id, label):
    """Sends APPROVE workflow action and returns the updated event."""
    print(f"  → [{label}] approving event #{event_id}...")
    result = req(
        'POST',
        f'{BASE}/events/{event_id}/workflow',
        headers={'Authorization': str(user_id)},
        body={'action': 'APPROVE', 'commentText': f'Approved by {label} (automated test)'}
    )
    status = result.get('status', 'UNKNOWN')
    print(f"    ✓ Status is now: {status}")
    return result


def check_status(event_id, expected):
    ev = req('GET', f'{BASE}/events/{event_id}')
    actual = ev.get('status', 'UNKNOWN')
    ok = actual == expected
    marker = '✅' if ok else '❌'
    print(f"    {marker} Status: {actual}  (expected: {expected})")
    if not ok:
        sys.exit(1)
    return ev


# ═══════════════════════════ PHASE 1: PRELIMINARY ═══════════════════════════
print("\n══════════════════════════════════════════════════════")
print("  PHASE 1: Submitting Preliminary Proposal (Fast Path)")
print("══════════════════════════════════════════════════════\n")

print("[1] CC submitting Preliminary Proposal...")
prelim = req(
    'POST',
    f'{BASE}/events',
    headers={'Authorization': '1'},
    body={
        "proposalType": "PRELIMINARY",
        "title": "Annual Cultural Fest 2026",
        "description": "Full test of PRELIMINARY + FINAL workflow pipeline.",
        "venue": "Cultural Complex",
        "eventDate": "2026-08-10",
        "eventEndDate": "2026-08-12",
        "expectedParticipants": 500,
        "objectives": "Showcase cultural talent and test the entire approval system.",
        "clubId": 4,   # Dance Club, Board 2 (Cultural)
        "finalProposalDeadline": "2026-06-01",
        "budgetItems": [
            {"itemName": "Stage Setup", "description": "Stage & lighting", "amount": 50000},
            {"itemName": "Artists", "description": "Performer fees", "amount": 80000}
        ]
    }
)
prelim_id = prelim.get('id')
print(f"    Created Preliminary Event ID: {prelim_id}")
check_status(prelim_id, 'PRELIM_PENDING_GS')

# Quick approvals to get PRELIM_APPROVED
print("\n  Fast-tracking Preliminary through all stages...")
for uid, label in [(5, 'GS Cult'), (11, 'VP'), (10, 'President'), (8, 'SA'), (7, 'Faculty Cult'), (9, 'ADSA')]:
    approve(prelim_id, uid, label)
check_status(prelim_id, 'PRELIM_APPROVED')
print(f"  ✅ Preliminary Proposal #{prelim_id} is APPROVED!")


# ═══════════════════════════ PHASE 2: FINAL PROPOSAL ════════════════════════
print("\n══════════════════════════════════════════════════════")
print("  PHASE 2: Submitting FINAL (Main) Proposal")
print("══════════════════════════════════════════════════════\n")

print("[2] CC submitting FINAL Proposal (linked to preliminary)...")
final = req(
    'POST',
    f'{BASE}/events',
    headers={'Authorization': '1'},
    body={
        "proposalType": "FINAL",
        "title": "Annual Cultural Fest 2026 — Final Proposal",
        "description": "Final, detailed proposal after preliminary approval.",
        "venue": "Cultural Complex",
        "eventDate": "2026-08-10",
        "eventEndDate": "2026-08-12",
        "expectedParticipants": 500,
        "objectives": "Full event execution with approved budget.",
        "clubId": 4,
        "linkedPreliminaryId": prelim_id,
        "advanceRequested": 30000,
        "sponsorAmount": 20000,
        "sponsorInfo": "IIT Alumni Association",
        "instituteFunds": 60000,
        "fundingRequirements": "Request advance of ₹30,000 before event.",
        "budgetItems": [
            {"itemName": "Stage Setup", "description": "Stage & lighting", "amount": 50000},
            {"itemName": "Artists", "description": "Performer fees", "amount": 80000},
            {"itemName": "Catering", "description": "Food for participants", "amount": 20000},
            {"itemName": "Photography", "description": "Event coverage", "amount": 10000}
        ],
        "scheduleItems": [
            {"subEventName": "Inauguration", "timing": "10:00 AM", "venue": "Cultural Complex", "dayNumber": 1},
            {"subEventName": "Dance Competition", "timing": "2:00 PM", "venue": "Cultural Complex", "dayNumber": 1},
            {"subEventName": "Music Night", "timing": "7:00 PM", "venue": "Open Air Theatre", "dayNumber": 2},
            {"subEventName": "Drama & Skit", "timing": "6:00 PM", "venue": "Cultural Complex", "dayNumber": 3}
        ]
    }
)
final_id = final.get('id')
print(f"    Created Final Event ID: {final_id}")
check_status(final_id, 'FINAL_PENDING_GS')

# ─── Full approval chain for FINAL ──────────────────────────────────────────
print("\n[3] GS Cult (User 5) Review Stage")
approve(final_id, 5, 'GS Cult')
check_status(final_id, 'FINAL_PENDING_VP')

print("\n[4] Vice President (User 11) Review Stage")
approve(final_id, 11, 'VP')
check_status(final_id, 'FINAL_PENDING_PRESIDENT')

print("\n[5] President (User 10) Review Stage")
approve(final_id, 10, 'President')
check_status(final_id, 'FINAL_PENDING_SA')

print("\n[6] SA Office (User 8) Review Stage")
approve(final_id, 8, 'SA')
check_status(final_id, 'FINAL_PENDING_FACULTY')

print("\n[7] Faculty Coordinator (User 7) Review Stage")
approve(final_id, 7, 'Faculty Cult')
check_status(final_id, 'FINAL_PENDING_ADSA')

print("\n[8] ADSA Final Review (User 9)")
approve(final_id, 9, 'ADSA')
check_status(final_id, 'APPROVED')

# ─── Fetch History ────────────────────────────────────────────────────────────
print("\n[9] Fetching Final Proposal Approval Timeline...")
history = req('GET', f'{BASE}/events/{final_id}/history')
print(f"    Total history entries: {len(history)}")
for h in history:
    user_info = h.get('user') or {}
    print(f"    • {h.get('stage', '?'):<32} | {h.get('action', '?'):<22} | {user_info.get('name', '?')}")

# ─── Also show final event details ────────────────────────────────────────────
ev = req('GET', f'{BASE}/events/{final_id}')
print(f"\n    Event Title : {ev.get('title')}")
print(f"    Budget Items: {len(ev.get('budgetItems', []))}")
print(f"    Schedule    : {len(ev.get('scheduleItems', []))} items")
print(f"    Final Status: {ev.get('status')}")

print("\n══════════════════════════════════════════════════════")
print(f"  ✅ ALL STAGES PASSED!")
print(f"     Preliminary #{prelim_id}  → PRELIM_APPROVED ✅")
print(f"     Final       #{final_id}  → APPROVED ✅")
print(f"\n     View Preliminary: http://127.0.0.1:5504/proposal_details.html?id={prelim_id}")
print(f"     View Final      : http://127.0.0.1:5504/proposal_details.html?id={final_id}")
print("══════════════════════════════════════════════════════\n")
