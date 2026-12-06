# ==============================================================================
# IIS Automated Deployment Script for Bazaar 3D Mega Mart
# Run this script in an ELEVATED PowerShell window (Run as Administrator)
# ==============================================================================

param (
    [string]$SiteName = "Bazaar3D",
    [int]$Port = 8085,
    [string]$PhysicalPath = "$PSScriptRoot\..\dist"
)

# Resolve full absolute physical path
$ResolvedPath = (Resolve-Path $PhysicalPath).Path
Write-Host ">>> Deploying Bazaar 3D to IIS..." -ForegroundColor Cyan
Write-Host ">>> Target Physical Path: $ResolvedPath" -ForegroundColor Gray
Write-Host ">>> Target Port: $Port" -ForegroundColor Gray

# Ensure WebAdministration module is available
Import-Module WebAdministration -ErrorAction Stop

# 1. Grant IIS_IUSRS read & execute permissions to the dist directory
Write-Host ">>> Setting NTFS permissions for IIS_IUSRS..." -ForegroundColor Cyan
$acl = Get-Acl $ResolvedPath
$permission = "IIS_IUSRS", "ReadAndExecute", "ContainerInherit,ObjectInherit", "None", "Allow"
$accessRule = New-Object System.Security.AccessControl.FileSystemAccessRule $permission
$acl.AddAccessRule($accessRule)
Set-Acl $ResolvedPath $acl

# 2. Check if the site already exists; update or create
$existingSite = Get-Website -Name $SiteName -ErrorAction SilentlyContinue

if ($existingSite) {
    Write-Host ">>> Website '$SiteName' already exists. Updating physical path and bindings..." -ForegroundColor Yellow
    Set-ItemProperty "IIS:\Sites\$SiteName" -Name physicalPath -Value $ResolvedPath
    Set-ItemProperty "IIS:\Sites\$SiteName" -Name bindings -Value @{protocol="http";bindingInformation="*:$Port:"}
} else {
    Write-Host ">>> Creating new IIS Website '$SiteName' on port $Port..." -ForegroundColor Green
    New-Website -Name $SiteName -Port $Port -PhysicalPath $ResolvedPath -ApplicationPool "DefaultAppPool"
}

# 3. Ensure the site is running
Start-Website -Name $SiteName
Write-Host ">>> IIS Website '$SiteName' is successfully started!" -ForegroundColor Green
Write-Host ">>> Open in browser: http://localhost:$Port" -ForegroundColor Magenta
