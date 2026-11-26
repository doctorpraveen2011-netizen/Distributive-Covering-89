Add-Type -AssemblyName System.Drawing
$img = [System.Drawing.Bitmap]::FromFile("$PSScriptRoot\..\assets\order_detail_packing_reference.jpg")
$cropRect = New-Object System.Drawing.Rectangle(415, 305, 370, 160)
$cropped = $img.Clone($cropRect, $img.PixelFormat)
$cropped.Save("$PSScriptRoot\..\public\inspection_camera_laptop.jpg", [System.Drawing.Imaging.ImageFormat]::Jpeg)
$cropped.Dispose()
$img.Dispose()
Write-Host "Cropped laptop inspection camera image successfully!"

