Add-Type -AssemblyName System.Drawing
New-Item -ItemType Directory -Force -Path public | Out-Null
$img = [System.Drawing.Bitmap]::FromFile("$PSScriptRoot\..\assets\inventory_intelligence_replenishment_reference.jpg")
# Crop rectangle for video camera inspection
$cropRect = New-Object System.Drawing.Rectangle(398, 415, 350, 140)
$cropped = $img.Clone($cropRect, $img.PixelFormat)
$cropped.Save("$PSScriptRoot\..\public\inspection_camera_tomatoes.jpg", [System.Drawing.Imaging.ImageFormat]::Jpeg)
$cropped.Dispose()
$img.Dispose()
Write-Host "Cropped inspection camera image successfully!"

