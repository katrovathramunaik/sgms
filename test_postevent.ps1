$ErrorActionPreference = 'Stop'

Write-Host "=== STEP 1: Proposer submits REPORT ===" -ForegroundColor Cyan
$report = @{
  summary = 'Event ran successfully with 240 participants. All rounds completed on schedule.'
  photosLink = 'https://drive.google.com/folder/codeclash-report'
  actualParticipants = 240
  actualExpenditure = 92000
} | ConvertTo-Json
$r1 = Invoke-RestMethod -Uri "http://localhost:8080/api/events/3/report" -Method Post -Headers @{Authorization='1'; 'Content-Type'='application/json'} -Body $report
Write-Host "Report id=$($r1.id), summary='$($r1.summary)'"
$ev = Invoke-RestMethod -Uri "http://localhost:8080/api/events/3" -Headers @{Authorization='1'}
Write-Host "Event status after report: $($ev.status)`n"

Write-Host "=== STEP 2: Proposer submits BILL SETTLEMENT ===" -ForegroundColor Cyan
$settle = @{
  documentsLink = 'https://drive.google.com/bills/codeclash'
  reportLink = 'https://drive.google.com/folder/codeclash-report'
  advanceTaken = 10000
  funds = @(
    @{ source='Institute'; amount=40000 },
    @{ source='Sponsor: TechCorp'; amount=20000 },
    @{ source='Sponsor: CodeHub'; amount=15000 },
    @{ source='Registration Fee'; amount=20000 }
  )
  expenses = @(
    @{ itemName='Venue & AV'; amount=38000; vendorInfo='AV Rentals Pvt Ltd'; category='Logistics'; proofType='BILL'; paymentStatus='PAID'; receiptUrl='https://drive.google.com/r1' },
    @{ itemName='Prize Money'; amount=30000; vendorInfo='Direct Transfer'; category='Prizes'; proofType='RECEIPT'; paymentStatus='PAID'; receiptUrl='https://drive.google.com/r2' },
    @{ itemName='Food'; amount=24000; vendorInfo='Campus Catering'; category='Food'; proofType='BILL'; paymentStatus='PAID'; receiptUrl='https://drive.google.com/r3' }
  )
} | ConvertTo-Json -Depth 5
$r2 = Invoke-RestMethod -Uri "http://localhost:8080/api/events/3/settlements" -Method Post -Headers @{Authorization='1'; 'Content-Type'='application/json'} -Body $settle
Write-Host "Settlement id=$($r2.id), status=$($r2.status)"
Write-Host "  totalCollection=$($r2.totalCollection), totalExpenditure=$($r2.totalExpenditure), balance=$($r2.balance)"
$ev = Invoke-RestMethod -Uri "http://localhost:8080/api/events/3" -Headers @{Authorization='1'}
Write-Host "Event status after settlement submit: $($ev.status)`n"
$sid = $r2.id

Write-Host "=== STEP 3: Faculty Coordinator (user 6) verifies ===" -ForegroundColor Cyan
$body = @{ action='APPROVE'; remarks='Bills verified, all receipts attached.' } | ConvertTo-Json
$r3 = Invoke-RestMethod -Uri "http://localhost:8080/api/finance/settlements/$sid/workflow" -Method Post -Headers @{Authorization='6'; 'Content-Type'='application/json'} -Body $body
Write-Host "Settlement status: $($r3.status)"
$ev = Invoke-RestMethod -Uri "http://localhost:8080/api/events/3" -Headers @{Authorization='1'}
Write-Host "Event status: $($ev.status)`n"

Write-Host "=== STEP 4: SA Office (user 8) checks & prints ===" -ForegroundColor Cyan
$body = @{ action='APPROVE'; remarks='Verified and printed for records.' } | ConvertTo-Json
$r4 = Invoke-RestMethod -Uri "http://localhost:8080/api/finance/settlements/$sid/workflow" -Method Post -Headers @{Authorization='8'; 'Content-Type'='application/json'} -Body $body
Write-Host "Settlement status: $($r4.status)"
$ev = Invoke-RestMethod -Uri "http://localhost:8080/api/events/3" -Headers @{Authorization='1'}
Write-Host "Event status: $($ev.status)`n"

Write-Host "=== STEP 5: ADSA (user 9) approves ===" -ForegroundColor Cyan
$body = @{ action='APPROVE'; remarks='ADSA approved for reimbursement.' } | ConvertTo-Json
$r5 = Invoke-RestMethod -Uri "http://localhost:8080/api/finance/settlements/$sid/workflow" -Method Post -Headers @{Authorization='9'; 'Content-Type'='application/json'} -Body $body
Write-Host "Settlement status: $($r5.status)"
$ev = Invoke-RestMethod -Uri "http://localhost:8080/api/events/3" -Headers @{Authorization='1'}
Write-Host "Event status: $($ev.status)`n"

Write-Host "=== STEP 6: Finance Office (user 12) reimburses ===" -ForegroundColor Cyan
$body = @{ action='APPROVE'; remarks='Reimbursement disbursed.' } | ConvertTo-Json
$r6 = Invoke-RestMethod -Uri "http://localhost:8080/api/finance/settlements/$sid/workflow" -Method Post -Headers @{Authorization='12'; 'Content-Type'='application/json'} -Body $body
Write-Host "Settlement status: $($r6.status), reimbursementDate=$($r6.reimbursementDate)"
$ev = Invoke-RestMethod -Uri "http://localhost:8080/api/events/3" -Headers @{Authorization='1'}
Write-Host "Event status: $($ev.status)`n"

Write-Host "=== FINAL ===" -ForegroundColor Green
Write-Host "Event 3 final status: $($ev.status)"
Write-Host "Settlement $sid final status: $($r6.status)"
