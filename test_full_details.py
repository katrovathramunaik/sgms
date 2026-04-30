import urllib.request
import json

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

print("=== Creating Comprehensive Test Event ===")

# Step 1: Create Preliminary Proposal
print("\n1. Creating Preliminary Proposal...")
prelim_payload = {
    "title": "Annual Tech Hackathon 2026",
    "description": "A 24-hour coding competition to foster innovation and collaboration among students.",
    "objectives": "To encourage problem-solving skills, teamwork, and creativity in software development. To provide platform for students to showcase their talent and network with industry professionals.",
    "proposalType": "PRELIMINARY",
    "eventDate": "2026-06-15",
    "eventEndDate": "2026-06-16",
    "venue": "SAC Hall and Computer Lab",
    "expectedParticipants": 250,
    "finalProposalDeadline": "2026-05-20",
    "fundingRequirements": "Approximate budget around ₹50,000. Advance fund needed for initial setup."
}

prelim = request('POST', BASE_URL, headers={'Authorization': '1'}, body=prelim_payload)
if not prelim:
    print("Failed to create preliminary proposal")
    exit(1)

prelim_id = prelim.get('id')
print(f"✓ Created Preliminary Event ID: {prelim_id}")
print(f"  - Status: {prelim.get('status')}")

# Step 2: Approve Preliminary Proposal through full workflow chain
print("\n2. Approving Preliminary Proposal through workflow chain...")
def update_workflow(event_id, user_id, action, comment=""):
    payload = {"action": action, "commentText": comment}
    res = request('POST', f'{BASE_URL}/{event_id}/workflow', headers={'Authorization': str(user_id)}, body=payload)
    return res

# Full approval chain for preliminary
update_workflow(prelim_id, 4, "APPROVE", "Approved by GS")  # GS approves (ID 4)
print("  ✓ GS Approved")
update_workflow(prelim_id, 11, "APPROVE", "Approved by VP")  # VP approves (ID 11)
print("  ✓ VP Approved")
update_workflow(prelim_id, 10, "APPROVE", "Approved by President")  # President approves (ID 10)
print("  ✓ President Approved")
update_workflow(prelim_id, 8, "APPROVE", "Approved by SA")  # SA approves (ID 8)
print("  ✓ SA Approved")
update_workflow(prelim_id, 6, "APPROVE", "Approved by Faculty")  # Faculty approves (ID 6)
print("  ✓ Faculty Approved")
update_workflow(prelim_id, 9, "APPROVE", "Approved by ADSA")  # ADSA approves (ID 9)
print("  ✓ ADSA Approved - Preliminary now FULLY APPROVED")

# Step 3: Create Final Proposal
print("\n3. Creating Final Proposal...")
final_payload = {
    "title": "Annual Tech Hackathon 2026",
    "description": "A 24-hour coding competition to foster innovation and collaboration among students.",
    "objectives": "To encourage problem-solving skills, teamwork, and creativity in software development. To provide platform for students to showcase their talent and network with industry professionals.",
    "proposalType": "FINAL",
    "category": "BIG_FEST",
    "eventDate": "2026-06-15",
    "eventEndDate": "2026-06-16",
    "venue": "SAC Hall and Computer Lab",
    "expectedParticipants": 250,
    "budgetRequired": 50000,
    "instituteFunds": 30000,
    "sponsorAmount": 15000,
    "advanceRequested": 10000,
    "sponsorInfo": "Sponsored by TechCorp India Ltd. (₹15,000), Google for Students (₹5,000 in-kind)",
    "fundingRequirements": "Advance fund of ₹10,000 required for venue setup. Final settlement within 10 days of event completion.",
    "resourcesRequired": "50 Laptops, Projectors, Sound System, WiFi Setup, Catering for 250 people",
    "linkedPreliminaryId": prelim_id,
    "budgetItems": [
        {"itemName": "Venue Rental", "description": "SAC Hall for 24 hours", "amount": 8000},
        {"itemName": "Prizes & Certificates", "description": "Cash prizes and certificates for winners", "amount": 15000},
        {"itemName": "Catering", "description": "Food and beverages for 250 participants", "amount": 12000},
        {"itemName": "Equipment & Tech", "description": "Sound system, projectors, mics", "amount": 8000},
        {"itemName": "Miscellaneous", "description": "Decoration, posters, contingency", "amount": 7000}
    ],
    "scheduleItems": [
        {"dayNumber": 1, "subEventName": "Registration & Inauguration", "timing": "08:00 - 10:00", "venue": "SAC Main Hall"},
        {"dayNumber": 1, "subEventName": "Problem Discussion", "timing": "10:00 - 11:00", "venue": "SAC Main Hall"},
        {"dayNumber": 1, "subEventName": "Coding Competition", "timing": "11:00 - 22:00", "venue": "Computer Lab"},
        {"dayNumber": 2, "subEventName": "Judging & Results", "timing": "08:00 - 10:00", "venue": "SAC Main Hall"},
        {"dayNumber": 2, "subEventName": "Prize Distribution", "timing": "10:00 - 12:00", "venue": "SAC Main Hall"}
    ]
}

event = request('POST', BASE_URL, headers={'Authorization': '1'}, body=final_payload)
if not event:
    print("Failed to create final proposal")
    exit(1)

event_id = event.get('id')
print(f"✓ Created Final Event ID: {event_id}")
print(f"  - Title: {event.get('title')}")
print(f"  - Status: {event.get('status')}")
print(f"  - Budget: ₹{event.get('budgetRequired')}")
print(f"  - Sponsor: ₹{event.get('sponsorAmount')}")
print(f"  - Advance Requested: ₹{event.get('advanceRequested')}")
print(f"\n✓ View Event: file:///c:/Users/katro/OneDrive/Desktop/sem6/project/proposal_details.html?id={event_id}")
print("\n=== Test Event Created Successfully ===")
