$ErrorActionPreference = 'Stop'

Write-Host "=== SEED: Create Preliminary + approve chain ===" -ForegroundColor Cyan
$prelim = @{
  title = 'CodeClash 2026'
  description = '24-hour intercollegiate competitive programming contest.'
  objectives = 'Promote problem-solving; build community; provide industry exposure.'
  proposalType = 'PRELIMINARY'
  category = 'REGULAR'
  boardId = 1
  clubId = 1
  eventDate = '2026-07-15'
  eventEndDate = '2026-07-16'
  finalProposalDeadline = '2026-06-10'
  venue = 'IIITG Main Auditorium'
  expectedParticipants = 250
  fundingRequirements = 'Advance Rs 8000 for venue and printing.'
  documentPath = 'https://drive.google.com/folder/codeclash2026'
} | ConvertTo-Json
$p = Invoke-RestMethod -Uri "http://localhost:8080/api/events" -Method Post -Headers @{Authorization='1'; 'Content-Type'='application/json'} -Body $prelim
Write-Host "Prelim id=$($p.id) status=$($p.status)"

$body = '{"action":"APPROVE","comment":"ok"}'
foreach ($uid in 4,11,10,8,6,9) {
  $null = Invoke-RestMethod -Uri "http://localhost:8080/api/events/$($p.id)/workflow" -Method Post -Headers @{Authorization=$uid.ToString(); 'Content-Type'='application/json'} -Body $body
}

Write-Host "=== Create FINAL ===" -ForegroundColor Cyan
$final = @{
  title = 'CodeClash 2026'
  description = 'Full proposal: 24-hour contest with workshops and prize pool.'
  objectives = 'Competitive programming + industry mentorship.'
  proposalType = 'FINAL'
  category = 'REGULAR'
  boardId = 1
  clubId = 1
  linkedPreliminaryId = $p.id
  eventDate = '2026-07-15'
  eventEndDate = '2026-07-16'
  venue = 'IIITG Auditorium + Lab Block'
  expectedParticipants = 250
  instituteFunds = 40000
  sponsorAmount = 35000
  otherFunds = 20000
  budgetRequired = 95000
  advanceRequested = 10000
  sponsorInfo = 'TechCorp Rs20000 MoU, CodeHub Rs15000 tentative'
  resourcesRequired = '100 chairs, 2 projectors, PA, 30 lab PCs'
  documentPath = 'https://drive.google.com/folder/codeclash2026-final'
  fundingRequirements = 'Funding: 42% institute, 37% sponsors, 21% collections.'
  budgetItems = @(
    @{ itemName='Venue & AV Setup'; description='Auditorium, mics, projectors'; amount=40000 },
    @{ itemName='Prize Pool'; description='Top 3 prizes'; amount=30000 },
    @{ itemName='Food & Beverages'; description='Meals for 2 days'; amount=25000 }
  )
  scheduleItems = @(
    @{ dayNumber=1; subEventName='Opening Ceremony'; timing='09:00-10:00'; venue='Auditorium' },
    @{ dayNumber=1; subEventName='Coding Round 1'; timing='10:00-14:00'; venue='Lab Block' },
    @{ dayNumber=2; subEventName='Finals & Awards'; timing='10:00-13:00'; venue='Auditorium' }
  )
} | ConvertTo-Json -Depth 5
$f = Invoke-RestMethod -Uri "http://localhost:8080/api/events" -Method Post -Headers @{Authorization='1'; 'Content-Type'='application/json'} -Body $final
Write-Host "Final id=$($f.id) status=$($f.status)"
foreach ($uid in 4,11,10,8,6,9) {
  $null = Invoke-RestMethod -Uri "http://localhost:8080/api/events/$($f.id)/workflow" -Method Post -Headers @{Authorization=$uid.ToString(); 'Content-Type'='application/json'} -Body $body
}

Write-Host "=== Submit Report + Settlement ===" -ForegroundColor Cyan
$rep = @{ summary='Event ran successfully with 240 participants.'; photosLink='https://drive.google.com/folder/codeclash-report'; actualParticipants=240; actualExpenditure=92000 } | ConvertTo-Json
$null = Invoke-RestMethod -Uri "http://localhost:8080/api/events/$($f.id)/report" -Method Post -Headers @{Authorization='1'; 'Content-Type'='application/json'} -Body $rep

$settle = @{
  documentsLink='https://drive.google.com/bills/codeclash'
  reportLink='https://drive.google.com/folder/codeclash-report'
  advanceTaken=10000
  funds=@(@{source='Institute';amount=40000},@{source='Sponsor TechCorp';amount=20000},@{source='Sponsor CodeHub';amount=15000},@{source='Registration';amount=20000})
  expenses=@(@{itemName='Venue & AV';amount=38000;vendorInfo='AV Rentals';category='Logistics';proofType='BILL';paymentStatus='PAID';receiptUrl='https://drive.google.com/r1'},@{itemName='Prize Money';amount=30000;vendorInfo='Direct Transfer';category='Prizes';proofType='RECEIPT';paymentStatus='PAID';receiptUrl='https://drive.google.com/r2'},@{itemName='Food';amount=24000;vendorInfo='Campus Catering';category='Food';proofType='BILL';paymentStatus='PAID';receiptUrl='https://drive.google.com/r3'})
} | ConvertTo-Json -Depth 5
$s = Invoke-RestMethod -Uri "http://localhost:8080/api/events/$($f.id)/settlements" -Method Post -Headers @{Authorization='1'; 'Content-Type'='application/json'} -Body $settle
Write-Host "Settlement id=$($s.id) status=$($s.status)"

Write-Host "=== Approve Settlement Chain ===" -ForegroundColor Cyan
$w = '{"action":"APPROVE","remarks":"ok"}'
foreach ($uid in 6,8,9,12) {
  $r = Invoke-RestMethod -Uri "http://localhost:8080/api/finance/settlements/$($s.id)/workflow" -Method Post -Headers @{Authorization=$uid.ToString(); 'Content-Type'='application/json'} -Body $w
  Write-Host "user=$uid -> $($r.status)"
}
Write-Host "Event ID for test: $($f.id)"
