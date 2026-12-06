<#
 Pasang / copot peluncur worker Mercusuar di folder Startup Windows.
   pasang.ps1           -> pasang (jalan otomatis saat login), nonaktifkan ai-study-worker.vbs lama
   pasang.ps1 -Copot    -> kembalikan seperti semula
 Tidak butuh hak admin. Tidak mematikan worker yang sedang jalan.
#>
param([switch]$Copot)
$startup = [Environment]::GetFolderPath('Startup')
$vbsBaru = Join-Path $startup 'Mercusuar-Peluncur.vbs'
$vbsLama = Join-Path $startup 'ai-study-worker.vbs'
$nonaktif = "$vbsLama.dimatikan-peluncur"
$skrip = Join-Path $PSScriptRoot 'peluncur.ps1'

if ($Copot) {
  Remove-Item $vbsBaru -ErrorAction SilentlyContinue
  if (Test-Path $nonaktif) { Move-Item $nonaktif $vbsLama -Force }
  'Dicopot. Startup kembali seperti semula (worker AI Study lama aktif lagi saat login berikutnya).'
  return
}

$isi = 'Set sh = CreateObject("WScript.Shell")' + "`r`n" +
       'sh.Run "powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File ""' + $skrip + '""", 0, False'
Set-Content -Path $vbsBaru -Value $isi -Encoding ASCII
if (Test-Path $vbsLama) { Move-Item $vbsLama $nonaktif -Force }
"Terpasang: $vbsBaru"
'Worker AI Study lama (ai-study-worker.vbs) dinonaktifkan supaya tidak dobel. Peluncur menyalakan Lentera + AI Study saat login.'
'Mau jalan sekarang tanpa logout?  powershell -ExecutionPolicy Bypass -WindowStyle Hidden -File "' + $skrip + '"'
