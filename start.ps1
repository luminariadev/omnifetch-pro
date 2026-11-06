# OmniFetch PowerShell Launcher
Set-Location -Path $PSScriptRoot

Write-Host "===================================================" -ForegroundColor Cyan
Write-Host "    OmniFetch PRO - Universal Media Downloader" -ForegroundColor White
Write-Host "===================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Menjalankan aplikasi di http://127.0.0.1:8000 ..." -ForegroundColor Green
Write-Host "Browser akan terbuka otomatis dalam 2 detik." -ForegroundColor Yellow
Write-Host "Tekan Ctrl+C untuk menghentikan server." -ForegroundColor Gray
Write-Host ""

Start-Job -ScriptBlock {
    Start-Sleep -Seconds 2
    Start-Process "http://127.0.0.1:8000"
} | Out-Null

python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
