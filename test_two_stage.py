"""
test_two_stage.py - Integration test for the Two-Stage Event Proposal System
Runs against the backend at http://localhost:8080

User IDs (from data.sql):
  1  = CC Programming (CLUB_COORDINATOR)
  4  = GS Technical Board (GS)
  11 = VP (VICE_PRESIDENT)
  10 = President (PRESIDENT)
  8  = SA Office (SA_OFFICE)
  6  = Faculty Coordinator Technical (FACULTY_COORDINATOR)
  9  = ADSA (ADSA)

Run:
    python test_two_stage.py
"""

import urllib.request
import json
import sys
from datetime import date, timedelta

BASE = 'http://localhost:8080/api/events'


def req(method, url, headers=None, body=None):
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
        body_text = e.read().decode()
        print(f"  !! HTTP {e.code}: {body_text}")
        return None


def step(msg):
    print(f"\n{'='*60}\n{msg}\n{'='*60}")


def check(val, label):
    status = '✓ PASS' if val else '✗ FAIL'
    print(f"  [{status}] {label}")
    if not val:
        print("  Aborting test due to failure.")
        sys.exit(1)


TODAY = date.today().isoformat()
FUTURE_DEADLINE = (date.today() + timedelta(days=30)).isoformat()
PAST_DEADLINE = (date.today() - timedelta(days=1)).isoformat()

# ─────────────────────────────────────────────────────────────────────────────
# STAGE 1: Preliminary Proposal by Club Coordinator (User 1)
# ─────────────────────────────────────────────────────────────────────────────
step("1. CC submits Preliminary Proposal")
prelim = req('POST', BASE, headers={'Authorization': '1'}, body={
    "proposalType": "PRELIMINARY",
    "title": "TechFest 2026 – Preliminary",
    "description": "Annual Technical Festival preliminary proposal",
    "objectives": "Promote technical culture, enable student innovation",
    "finalProposalDeadline": FUTURE_DEADLINE,
    "venue": "Main Campus (TBD)",
    "expectedParticipants": 500,
    "fundingRequirements": "Advance fund of Rs 10,000",
    "clubId": 1
})
check(prelim is not None, "Preliminary proposal created")
check(prelim.get('status') == 'PRELIM_PENDING_GS', f"Status = PRELIM_PENDING_GS (got {prelim.get('status')})")
check(prelim.get('proposalType') == 'PRELIMINARY', "proposalType = PRELIMINARY")
check(prelim.get('finalProposalDeadline') == FUTURE_DEADLINE, "finalProposalDeadline stored")
PID = prelim['id']
print(f"  Preliminary Event ID: {PID}")


def wf(user_id, action, target='', comment='', extra=None):
    body = {"action": action, "targetStatus": target, "commentText": comment}
    if extra:
        body.update(extra)
    return req('POST', f'{BASE}/{PID}/workflow', headers={'Authorization': str(user_id)}, body=body)


# ─────────────────────────────────────────────────────────────────────────────
# Approval chain: GS → VP → President → SA → Faculty → ADSA
# ─────────────────────────────────────────────────────────────────────────────
step("2. GS approves (GS, user 4)")
r = wf(4, "APPROVE")
check(r and r.get('status') == 'PRELIM_PENDING_VP', f"Status = PRELIM_PENDING_VP (got {r and r.get('status')})")

step("3. VP approves (VICE_PRESIDENT, user 11)")
r = wf(11, "APPROVE")
check(r and r.get('status') == 'PRELIM_PENDING_PRESIDENT', f"Status = PRELIM_PENDING_PRESIDENT (got {r and r.get('status')})")

step("4. President approves (PRESIDENT, user 10)")
r = wf(10, "APPROVE")
check(r and r.get('status') == 'PRELIM_PENDING_SA', f"Status = PRELIM_PENDING_SA (got {r and r.get('status')})")

step("5. SA Office forwards (SA_OFFICE, user 8)")
r = wf(8, "APPROVE")
check(r and r.get('status') == 'PRELIM_PENDING_FACULTY', f"Status = PRELIM_PENDING_FACULTY (got {r and r.get('status')})")

step("6. Faculty Coordinator recommends (FACULTY_COORDINATOR, user 6)")
r = wf(6, "APPROVE")
check(r and r.get('status') == 'PRELIM_PENDING_ADSA', f"Status = PRELIM_PENDING_ADSA (got {r and r.get('status')})")

step("7. ADSA gives final approval (ADSA, user 9)")
r = wf(9, "APPROVE")
check(r and r.get('status') == 'PRELIM_APPROVED', f"Status = PRELIM_APPROVED (got {r and r.get('status')})")
print(f"  ✓ Preliminary Proposal APPROVED! Deadline: {FUTURE_DEADLINE}")

# ─────────────────────────────────────────────────────────────────────────────
# Eligibility check endpoint
# ─────────────────────────────────────────────────────────────────────────────
step("8. Check Final Proposal Eligibility via API")
elig = req('GET', f'{BASE}/{PID}/final-proposal-eligible')
check(elig is not None, "Eligibility endpoint responded")
check(elig.get('eligible') is True, f"eligible=true (got {elig})")
check(elig.get('approved') is True, "approved=true")
check(elig.get('withinDeadline') is True, "withinDeadline=true")
print(f"  Deadline reported: {elig.get('deadline')}")

# ─────────────────────────────────────────────────────────────────────────────
# STAGE 2: Final Proposal submitted by CC (User 1)
# ─────────────────────────────────────────────────────────────────────────────
step("9. CC submits Final Proposal linked to approved preliminary")
final = req('POST', BASE, headers={'Authorization': '1'}, body={
    "proposalType": "FINAL",
    "linkedPreliminaryId": PID,
    "title": "TechFest 2026 – Final Proposal",
    "description": "Complete final event proposal for TechFest 2026",
    "objectives": "Promote technical culture, enable student innovation",
    "eventDate": (date.today() + timedelta(days=60)).isoformat(),
    "venue": "Main Auditorium & SAC Grounds",
    "expectedParticipants": 600,
    "budgetItems": [
        {"itemName": "Sound System", "description": "PA setup", "amount": 15000},
        {"itemName": "Lighting", "description": "Stage lighting", "amount": 8000},
        {"itemName": "Prizes", "description": "Competition prizes", "amount": 20000}
    ],
    "scheduleItems": [
        {"subEventName": "Inauguration", "timing": "9:00AM - 11:00AM", "venue": "Main Auditorium"},
        {"subEventName": "Hackathon", "timing": "11:00AM - 6:00PM", "venue": "CS Labs"}
    ],
    "sponsorInfo": "TechCorp: Rs 15,000 (MoU signed), Alumni Fund: Rs 8,000",
    "instituteFunds": 20000,
    "fundingRequirements": "Institute fund request: Rs 20,000",
    "resourcesRequired": "Projectors x3, Chairs x200, PA System",
    "clubId": 1
})
check(final is not None, "Final proposal created")
check(final.get('status') == 'FINAL_PENDING_GS', f"Status = FINAL_PENDING_GS (got {final and final.get('status')})")
check(final.get('proposalType') == 'FINAL', "proposalType = FINAL")
check(final.get('linkedPreliminaryId') == PID, "linkedPreliminaryId stored")
FID = final['id']
print(f"  Final Event ID: {FID}")


def wff(user_id, action, target='', comment='', extra=None):
    body = {"action": action, "targetStatus": target, "commentText": comment}
    if extra:
        body.update(extra)
    return req('POST', f'{BASE}/{FID}/workflow', headers={'Authorization': str(user_id)}, body=body)


# Full approval chain for Final proposal
step("10. Full approval chain for Final Proposal")
r = wff(4, "APPROVE")
check(r and r.get('status') == 'FINAL_PENDING_VP', f"GS→VP: {r and r.get('status')}")

r = wff(11, "APPROVE")
check(r and r.get('status') == 'FINAL_PENDING_PRESIDENT', f"VP→President: {r and r.get('status')}")

r = wff(10, "APPROVE")
check(r and r.get('status') == 'FINAL_PENDING_SA', f"President→SA: {r and r.get('status')}")

r = wff(8, "APPROVE")
check(r and r.get('status') == 'FINAL_PENDING_FACULTY', f"SA→Faculty: {r and r.get('status')}")

r = wff(6, "APPROVE")
check(r and r.get('status') == 'FINAL_PENDING_ADSA', f"Faculty→ADSA: {r and r.get('status')}")

r = wff(9, "APPROVE")
check(r and r.get('status') == 'APPROVED', f"ADSA→APPROVED: {r and r.get('status')}")
print("  ✓ Final Proposal APPROVED for execution!")

# ─────────────────────────────────────────────────────────────────────────────
# NEGATIVE TEST: Final proposal with past deadline should fail
# ─────────────────────────────────────────────────────────────────────────────
step("11. NEGATIVE: Submit final proposal after expired deadline (should fail)")
# Create a preliminary with an already-past deadline
prelim2 = req('POST', BASE, headers={'Authorization': '1'}, body={
    "proposalType": "PRELIMINARY",
    "title": "Expired Test Preliminary",
    "description": "Test",
    "finalProposalDeadline": PAST_DEADLINE,
    "clubId": 1
})
check(prelim2 is not None, "Expired preliminary created")
P2ID = prelim2['id']
# Manually push to PRELIM_APPROVED via workflow (admin override via targetStatus)
req('POST', f'{BASE}/{P2ID}/workflow', headers={'Authorization': '9'},
    body={"action": "UPDATE", "targetStatus": "PRELIM_APPROVED", "commentText": "Force approved for test"})
# Now try submitting final proposal – should be rejected
result = req('POST', BASE, headers={'Authorization': '1'}, body={
    "proposalType": "FINAL",
    "linkedPreliminaryId": P2ID,
    "title": "Should Fail Final",
    "description": "Test",
    "eventDate": (date.today() + timedelta(days=10)).isoformat(),
    "venue": "Test",
    "expectedParticipants": 50,
    "clubId": 1
})
check(result is None, "Final proposal after expired deadline correctly rejected")

# ─────────────────────────────────────────────────────────────────────────────
print("\n" + "="*60)
print("ALL TESTS PASSED ✓")
print("="*60)
