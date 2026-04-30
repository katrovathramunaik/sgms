$ErrorActionPreference = 'Stop'
$HostUrl = "http://127.0.0.1:8080/api/events"

Write-Host "Creating new Event as Coordinator (ID: 2)..."
$newEvent = Invoke-RestMethod -Uri $HostUrl -Method POST -Headers @{ "Content-Type" = "application/json"; "Authorization" = "2" } -Body '{"title":"Automated Powershell Test","description":"Testing the backend workflow","venue":"Main Hall","expectedParticipants":150,"budgetRequired":5000,"proposalType":"PRELIMINARY","category":"REGULAR","eventDate":"2026-05-01"}'
$eventId = $newEvent.id
Write-Host "Created Event ID: $eventId"

function Approve-Event($RoleStr, $UserId) {
    Write-Host "Approving as $RoleStr (ID: $UserId)..."
    try {
        $result = Invoke-RestMethod -Uri "$HostUrl/$eventId/workflow" -Method POST -Headers @{ "Content-Type" = "application/json"; "Authorization" = "$UserId" } -Body '{"action":"APPROVED","comment":"Looks good!"}'
        Write-Host "   -> Event Status: " $result.status
    } catch {
        Write-Host "   -> Skip/Fail: $_"
    }
}

Approve-Event "GS" "5"
Approve-Event "SA" "7"
Approve-Event "FACULTY" "9"
Approve-Event "ADSA" "11"

Write-Host "Promoting to Final Proposal as Coordinator (ID: 2)..."
try {
    $result = Invoke-RestMethod -Uri "$HostUrl/$eventId" -Method PUT -Headers @{ "Content-Type" = "application/json"; "Authorization" = "2" } -Body '{"title":"Automated Powershell Test (FINAL)","proposalType":"FINAL","budgetRequired":5000,"sponsorAmount":1000}'
    Write-Host "   -> Event Status: " $result.status
} catch {
    Write-Host "   -> Update failed: $_"
}

Approve-Event "GS" "5"
Approve-Event "SA" "7"
Approve-Event "FACULTY" "9"
Approve-Event "ADSA" "11"

Write-Host "DONE! Event ID $eventId should now be ready for report."
