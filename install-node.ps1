$installer = Join-Path $env:TEMP "node-installer.msi"
Write-Host "Installing Node.js from: $installer" -ForegroundColor Yellow
Start-Process msiexec.exe -ArgumentList "/i", $installer, "/quiet", "/norestart" -Wait
Write-Host "Installation complete!" -ForegroundColor Green
