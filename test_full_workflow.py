"""
test_full_workflow.py
=====================
Creates a dummy PRELIMINARY event proposal via the CC user and walks it through
ALL approval stages, checking the status at each step.

Approval chain (Preliminary):
  CC (User 1)  → PRELIM_PENDING_GS
  GS (User 4)  → PRELIM_PENDING_VP
  VP (User 11) → PRELIM_PENDING_PRESIDENT
  Pres (User 10) → PRELIM_PENDING_SA
  SA (User 8)  → PRELIM_PENDING_FACULTY
  Fac (User 6) → PRELIM_PENDING_ADSA
  ADSA (User 9) → PRELIM_APPROVED  ✅

Run with: python test_full_workflow.py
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
    """Fetches the event and asserts the status matches expected."""
    ev = req('GET', f'{BASE}/events/{event_id}')
    actual = ev.get('status', 'UNKNOWN')
    if actual != expected:
        print(f"  ❌ Status mismatch! Expected '{expected}' but got '{actual}'")
        sys.exit(1)
    print(f"    ✅ Confirmed status: {actual}")
    return ev


# ─── 1. Create Preliminary Proposal (CC = User 1) ────────────────────────────
print("\n══════════════════════════════════════════════")
print("  SGMS Full Workflow Test — Preliminary Path")
print("══════════════════════════════════════════════\n")

print("[1] CC submitting Preliminary Proposal...")
event = req(
    'POST',
    f'{BASE}/events',
    headers={'Authorization': '1'},
    body={
        "proposalType": "PRELIMINARY",
        "title": "Dummy Tech Fest 2026",
        "description": "Automated test event proposal for workflow verification.",
        "venue": "Main Auditorium",
        "eventDate": "2026-07-15",
        "eventEndDate": "2026-07-16",
        "expectedParticipants": 200,
        "objectives": "To test the full approval pipeline.",
        "clubId": 1,
        "budgetItems": [
            {"itemName": "Sound System", "description": "PA Setup", "amount": 15000},
            {"itemName": "Decorations", "description": "Stage deco", "amount": 5000}
        ],
        "scheduleItems": [
            {"subEventName": "Opening Ceremony", "timing": "10:00 AM", "venue": "Main Auditorium", "dayNumber": 1},
            {"subEventName": "Hackathon", "timing": "2:00 PM", "venue": "Lab Block", "dayNumber": 2}
        ]
    }
)
event_id = event.get('id')
print(f"    Created Event ID: {event_id}, Status: {event.get('status')}")
check_status(event_id, 'PRELIM_PENDING_GS')

# ─── 2. GS Approves (User 4 = GS Tech, Board 1) ─────────────────────────────
print("\n[2] GS Review Stage")
ev = approve(event_id, 4, 'GS')
check_status(event_id, 'PRELIM_PENDING_VP')

# ─── 3. VP Approves (User 11) ────────────────────────────────────────────────
print("\n[3] Vice President Review Stage")
ev = approve(event_id, 11, 'VP')
check_status(event_id, 'PRELIM_PENDING_PRESIDENT')

# ─── 4. President Approves (User 10) ─────────────────────────────────────────
print("\n[4] President Review Stage")
ev = approve(event_id, 10, 'President')
check_status(event_id, 'PRELIM_PENDING_SA')

# ─── 5. SA Office Approves (User 8) ──────────────────────────────────────────
print("\n[5] SA Office Review Stage")
ev = approve(event_id, 8, 'SA')
check_status(event_id, 'PRELIM_PENDING_FACULTY')

# ─── 6. Faculty Approves (User 6 = Faculty Tech) ─────────────────────────────
print("\n[6] Faculty Coordinator Review Stage")
ev = approve(event_id, 6, 'Faculty')
check_status(event_id, 'PRELIM_PENDING_ADSA')

# ─── 7. ADSA Approves (User 9) ───────────────────────────────────────────────
print("\n[7] ADSA Final Review Stage")
ev = approve(event_id, 9, 'ADSA')
check_status(event_id, 'PRELIM_APPROVED')

# ─── 8. Fetch History ────────────────────────────────────────────────────────
print("\n[8] Fetching Approval Timeline...")
history = req('GET', f'{BASE}/events/{event_id}/history')
print(f"    Total history entries: {len(history)}")
for h in history:
    user_name = h.get('user', {}).get('name', '?') if h.get('user') else '?'
    print(f"    • {h.get('stage'):<30} | {h.get('action'):<20} | {user_name}")

print("\n══════════════════════════════════════════════")
print(f"  ✅ ALL STAGES PASSED! Event #{event_id} is PRELIM_APPROVED")
print(f"     View at: http://127.0.0.1:5504/proposal_details.html?id={event_id}")
print("══════════════════════════════════════════════\n")
