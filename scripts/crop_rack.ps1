Add-Type -AssemblyName System.Drawing
$img = [System.Drawing.Bitmap]::FromFile("$PSScriptRoot\..\assets\inventory_intelligence_replenishment_reference.jpg")
# Crop rack diagram around x=500, y=195, width=65, height=45
$cropRect = New-Object System.Drawing.Rectangle(498, 195, 68, 48)
$cropped = $img.Clone($cropRect, $img.PixelFormat)
$cropped.Save("$PSScriptRoot\..\public\rack_diagram_tomatoes.jpg", [System.Drawing.Imaging.ImageFormat]::Jpeg)
$cropped.Dispose()
$img.Dispose()
Write-Host "Cropped rack diagram successfully!"

