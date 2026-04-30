"""
check_gs_flow.py - Simulates CC submission and checks GS queue visibility
"""
import urllib.request
import json

BASE = 'http://localhost:8080/api/events'

def req(method, url, headers=None, body=None):
    if headers is None: headers = {}
    data = None
    if body is not None:
        data = json.dumps(body).encode('utf-8')
        headers['Content-Type'] = 'application/json'
    r = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(r) as resp:
            content = resp.read()
            return json.loads(content) if content else {}
    except Exception as e:
        print(f"Error: {e}")
        return None

# 1. CC submits a new Preliminary proposal (User 1)
print("--- Coordinator submitting Preliminary proposal ---")
proposal = req('POST', BASE, headers={'Authorization': '1'}, body={
    "proposalType": "PRELIMINARY",
    "title": "Drama Night 2026",
    "clubId": 1
})
if proposal:
    print(f"Proposal Created: ID={proposal['id']}, Status={proposal['status']}")
else:
    print("Failed to create proposal")
    exit(1)

# 2. GS checks their queue (User 4)
print("\n--- GS checking Pending Approvals queue ---")
gs_queue = req('GET', BASE, headers={'Authorization': '4'})
if gs_queue is not None:
    found = any(e['id'] == proposal['id'] for e in gs_queue)
    print(f"GS Queue size: {len(gs_queue)}")
    if found:
        print(f"SUCCESS: Proposal {proposal['id']} is VISIBLE in GS queue.")
        # Find the specific event in queue to check its data
        ev = next(e for e in gs_queue if e['id'] == proposal['id'])
        print(f"Event Status in GS View: {ev['status']}")
    else:
        print(f"FAILURE: Proposal {proposal['id']} NOT FOUND in GS queue.")
else:
    print("Failed to fetch GS queue")
