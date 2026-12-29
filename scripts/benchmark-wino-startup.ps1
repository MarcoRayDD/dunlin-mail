param(
  [Parameter(Mandatory = $true)]
  [string]$ExePath,
  [string]$ProcessName = "Wino",
  [int]$Runs = 10,
  [int]$IdleSeconds = 15,
  [string]$OutFile = "wino-startup.csv"
)

if (-not (Test-Path -LiteralPath $ExePath)) {
  Write-Error "Exe not found: $ExePath"
  exit 1
}

if (Test-Path -LiteralPath $OutFile) {
  Remove-Item -LiteralPath $OutFile -Force
}

"Run,WindowReadyMs,WorkingSetMB,PrivateMB,CpuMs,Handles,Notes" | Set-Content -LiteralPath $OutFile -Encoding UTF8

for ($i = 1; $i -le $Runs; $i++) {
  Get-Process -Name $ProcessName -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
  Start-Sleep -Seconds 30

  $sw = [System.Diagnostics.Stopwatch]::StartNew()
  $p = Start-Process -FilePath $ExePath -PassThru
  $windowReadyMs = -1
  while ($sw.Elapsed.TotalSeconds -lt 60) {
    Start-Sleep -Milliseconds 50
    try {
      $p.Refresh()
    } catch {
      break
    }
    if ($p.HasExited) { break }
    if ($p.MainWindowHandle -ne 0 -and $p.Responding) {
      $windowReadyMs = [math]::Round($sw.Elapsed.TotalMilliseconds)
      break
    }
  }
  $sw.Stop()

  Start-Sleep -Seconds $IdleSeconds
  try {
    $p.Refresh()
    $ws = [math]::Round($p.WorkingSet64 / 1MB, 1)
    $pm = [math]::Round($p.PrivateMemorySize64 / 1MB, 1)
    $cpu = [math]::Round($p.TotalProcessorTime.TotalMilliseconds)
    $handles = $p.HandleCount
  } catch {
    $ws = -1; $pm = -1; $cpu = -1; $handles = -1
  }

  $note = if ($windowReadyMs -lt 0) { "timeout_or_exit" } else { "" }
  "$i,$windowReadyMs,$ws,$pm,$cpu,$handles,$note" | Add-Content -LiteralPath $OutFile -Encoding UTF8
  Write-Host "Run $i/$Runs -> windowReady=${windowReadyMs}ms, WS=${ws}MB, Private=${pm}MB"
}

$rows = Import-Csv -LiteralPath $OutFile
$valid = $rows | Where-Object { [int]$_.WindowReadyMs -ge 0 } | ForEach-Object { [int]$_.WindowReadyMs }
if ($valid.Count -gt 0) {
  $sorted = $valid | Sort-Object
  $median = $sorted[[math]::Floor(($sorted.Count - 1) / 2)]
  $p95Index = [math]::Ceiling(0.95 * $sorted.Count) - 1
  Write-Host "Median=${median}ms, P95=$($sorted[$p95Index])ms, N=$($sorted.Count)"
  Write-Host "Saved: $OutFile"
}
