$ErrorActionPreference = 'Stop'
$B = 'http://localhost:8080'

function Test-Endpoint {
  param($name, $uri, $uid)
  try {
    $r = Invoke-WebRequest -Uri $uri -Headers @{Authorization=$uid.ToString()} -TimeoutSec 5 -UseBasicParsing
    $ok = $r.StatusCode -ge 200 -and $r.StatusCode -lt 300
    $len = $r.Content.Length
    Write-Host ("  [{0}] {1} -> {2} ({3} bytes)" -f ($(if ($ok) {'OK'} else {'FAIL'})), $name, $r.StatusCode, $len) -ForegroundColor $(if ($ok) {'Green'} else {'Red'})
  } catch {
    Write-Host ("  [FAIL] {0} -> {1}" -f $name, $_.Exception.Message) -ForegroundColor Red
  }
}

Write-Host "=== STATIC PAGES (anonymous) ===" -ForegroundColor Cyan
foreach ($p in 'index.html','login.html','dashboard.html','myproposal.html','createproposal.html','pendingapprovals.html','faculty_finance.html','pastevents.html','proposal_details.html','submitreport.html','bill_settlement.html','board_reports.html','counselling.html','scholarships.html') {
  try {
    $r = Invoke-WebRequest -Uri "$B/$p" -TimeoutSec 5 -UseBasicParsing
    Write-Host ("  [{0}] /{1}" -f ($(if ($r.StatusCode -eq 200) {'OK'} else {'WARN'})), $p) -ForegroundColor Green
  } catch {
    Write-Host ("  [FAIL] /$p -> $($_.Exception.Message)") -ForegroundColor Red
  }
}

Write-Host "`n=== CSS/JS ASSETS ===" -ForegroundColor Cyan
foreach ($p in 'css/style.css','js/auth.js','js/dashboard.js','js/proposal.js','js/faculty_finance.js','js/approvals.js','js/settlement.js','js/finance.js','js/sa.js') {
  try {
    $r = Invoke-WebRequest -Uri "$B/$p" -TimeoutSec 5 -UseBasicParsing
    Write-Host ("  [OK] /$p ({0} bytes)" -f $r.Content.Length) -ForegroundColor Green
  } catch {
    Write-Host ("  [FAIL] /$p") -ForegroundColor Red
  }
}

Write-Host "`n=== API ENDPOINTS (per role) ===" -ForegroundColor Cyan
$users = @{
  'CC'=1; 'GS_TECH'=4; 'FACULTY_TECH'=6; 'SA'=8; 'ADSA'=9; 'PRESIDENT'=10; 'VP'=11; 'FINANCE'=12
}
foreach ($kv in $users.GetEnumerator()) {
  Write-Host "`n-- $($kv.Key) (uid=$($kv.Value)) --" -ForegroundColor Yellow
  Test-Endpoint "GET /api/events"            "$B/api/events"            $kv.Value
  Test-Endpoint "GET /api/events/2"          "$B/api/events/2"          $kv.Value
  Test-Endpoint "GET /api/events/2/history"  "$B/api/events/2/history"  $kv.Value
  Test-Endpoint "GET /api/events/2/report"   "$B/api/events/2/report"   $kv.Value
  Test-Endpoint "GET /api/events/2/settlements" "$B/api/events/2/settlements" $kv.Value
  Test-Endpoint "GET /api/finance/settlements"  "$B/api/finance/settlements"  $kv.Value
  Test-Endpoint "GET /api/finance/boards"    "$B/api/finance/boards"    $kv.Value
}

Write-Host "`n=== DATA INTEGRITY ===" -ForegroundColor Cyan
$evs = Invoke-RestMethod -Uri "$B/api/events" -Headers @{Authorization='1'}
Write-Host ("  Events visible to CC: {0}" -f $evs.Count)
$settles = Invoke-RestMethod -Uri "$B/api/finance/settlements" -Headers @{Authorization='8'}
Write-Host ("  Settlements visible to SA: {0}" -f $settles.Count)
$boards = Invoke-RestMethod -Uri "$B/api/finance/boards" -Headers @{Authorization='8'}
Write-Host ("  Board budgets: {0}" -f $boards.Count)
foreach ($b in $boards) {
  Write-Host ("    {0}: total={1} used={2} remaining={3}" -f $b.board.name,$b.totalBudget,$b.usedBudget,$b.remainingBudget)
}
