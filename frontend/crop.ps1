Add-Type -AssemblyName System.Drawing
$inputPath = "e:\JavaProject\MusicStreamingPlatform\frontend\public\meloflow_reference.jpg"
$outputPath = "e:\JavaProject\MusicStreamingPlatform\frontend\public\collage_right.jpg"

$img = [System.Drawing.Image]::FromFile($inputPath)
$w = $img.Width
$h = $img.Height
Write-Host "Image size: $w x $h"

# The collage starts around 49.5% from left to 100%
$cropWidth = [int]($w * 0.505)
$cropX = $w - $cropWidth

$rect = New-Object System.Drawing.Rectangle($cropX, 0, $cropWidth, $h)
$bmp = New-Object System.Drawing.Bitmap($cropWidth, $h)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.DrawImage($img, 0, 0, $rect, [System.Drawing.GraphicsUnit]::Pixel)
$bmp.Save($outputPath, [System.Drawing.Imaging.ImageFormat]::Jpeg)

$g.Dispose()
$bmp.Dispose()
$img.Dispose()
Write-Host "Collage cropped successfully to $outputPath!"
