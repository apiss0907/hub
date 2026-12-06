<#
 Peluncur worker Mercusuar — satu skrip yang menjaga semua worker laptop (Lentera + AI Study).
 - Menyalakan worker yang belum jalan (tersembunyi, log ke peluncur\log\<nama>.log)
 - Kalau worker sudah jalan (mis. dinyalakan manual), tidak dobel: hanya dipantau
 - Kalau worker mati, dinyalakan lagi dalam beberapa detik; kalau mati terlalu sering, jeda 5 menit
 - Hanya satu peluncur yang boleh jalan sekaligus
 Pakai:  peluncur.ps1            (jalan terus)
         peluncur.ps1 -Cek       (hanya lapor status, tidak menyalakan apa pun)
#>
param(
  [string]$Config = (Join-Path $PSScriptRoot 'workers.json'),
  [int]$Interval = 15,
  [switch]$Cek,
  [int]$MaksSiklus = 0      # untuk uji: berhenti setelah N siklus (0 = selamanya)
)
$ErrorActionPreference = 'Continue'
$logDir = Join-Path $PSScriptRoot 'log'
New-Item -ItemType Directory -Force -Path $logDir | Out-Null
$logUtama = Join-Path $logDir 'peluncur.log'
if ((Test-Path $logUtama) -and (Get-Item $logUtama).Length -gt 1MB) { Move-Item $logUtama "$logUtama.lama" -Force }

function Catat([string]$pesan) {
  $baris = '{0:yyyy-MM-dd HH:mm:ss} {1}' -f (Get-Date), $pesan
  Add-Content -Path $logUtama -Value $baris -Encoding UTF8
  if ($Cek -or $env:PELUNCUR_BAWEL) { Write-Host $baris }
}

function Proses-Worker($w) {
  Get-CimInstance Win32_Process | Where-Object {
    $_.CommandLine -and $_.ProcessId -ne $PID -and $_.Name -match $w.proses -and $_.CommandLine -match $w.cocok
  }
}

$cfg = Get-Content $Config -Raw -Encoding UTF8 | ConvertFrom-Json
if ($Cek) {
  foreach ($w in $cfg.workers) {
    $p = @(Proses-Worker $w)
    '{0,-8} {1}' -f $w.nama, $(if ($p.Count) { 'JALAN (pid ' + (($p | ForEach-Object ProcessId) -join ', ') + ')' } else { 'MATI' })
  }
  return
}

# Hanya satu peluncur
$mutex = New-Object System.Threading.Mutex($false, 'Local\MercusuarPeluncur')
if (-not $mutex.WaitOne(0)) { Catat 'peluncur lain sudah jalan, keluar'; return }

Catat "peluncur mulai (interval $Interval dtk, $($cfg.workers.Count) worker)"
$riwayat = @{}      # nama -> daftar waktu start
$jedaSampai = @{}   # nama -> waktu boleh start lagi
$siklus = 0
try {
  while ($true) {
    foreach ($w in $cfg.workers) {
      if (@(Proses-Worker $w).Count -gt 0) { continue }
      if ($jedaSampai[$w.nama] -and (Get-Date) -lt $jedaSampai[$w.nama]) { continue }
      $skrg = Get-Date
      $riwayat[$w.nama] = @($riwayat[$w.nama] | Where-Object { $_ -gt $skrg.AddMinutes(-10) }) + $skrg
      if ($riwayat[$w.nama].Count -gt 5) {
        $jedaSampai[$w.nama] = $skrg.AddMinutes(5)
        $riwayat[$w.nama] = @()
        Catat "$($w.nama): mati terlalu sering (>5x/10 mnt), jeda 5 menit — cek log\$($w.nama).log"
        continue
      }
      $log = Join-Path $logDir "$($w.nama).log"
      if ((Test-Path $log) -and (Get-Item $log).Length -gt 2MB) { Move-Item $log "$log.lama" -Force }
      Catat "$($w.nama): tidak jalan → dinyalakan"
      $cmd = 'set PYTHONIOENCODING=utf-8&& ' + $w.perintah + ' >> "' + $log + '" 2>&1'
      Start-Process -FilePath 'cmd.exe' -ArgumentList '/c', $cmd -WorkingDirectory $w.folder -WindowStyle Hidden | Out-Null
    }
    $siklus++
    if ($MaksSiklus -gt 0 -and $siklus -ge $MaksSiklus) { break }
    Start-Sleep -Seconds $Interval
  }
} finally {
  $mutex.ReleaseMutex(); $mutex.Dispose()
  Catat 'peluncur berhenti'
}
