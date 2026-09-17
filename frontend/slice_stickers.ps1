Add-Type -AssemblyName System.Drawing

$srcPath = "c:\Users\Windows\Downloads\cms redo (5)\cms redo (14)\cms redo\frontend\public\festivalStickers.jpg"
$outDir = "c:\Users\Windows\Downloads\cms redo (5)\cms redo (14)\cms redo\frontend\public\stickers"

if (-not (Test-Path $outDir)) {
    New-Item -ItemType Directory -Path $outDir -Force | Out-Null
}

$img = [System.Drawing.Bitmap]::FromFile($srcPath)
$totalW = $img.Width
$totalH = $img.Height
Write-Host "Source image: $totalW x $totalH"

$cols = 4
$rows = 3

$festivals = @(
    @("diwali", "holi", "eid", "navratri"),
    @("pongal", "tiranga", "christmas", "halloween"),
    @("lunar-new-year", "mardi-gras", "st-patricks", "new-years-eve")
)

$cardW = [int]($totalW / $cols)
$cardH = [int]($totalH / $rows)

for ($r = 0; $r -lt $rows; $r++) {
    for ($c = 0; $c -lt $cols; $c++) {
        $name = $festivals[$r][$c]
        $x = $c * $cardW
        $y = $r * $cardH

        $rect = New-Object System.Drawing.Rectangle($x, $y, $cardW, $cardH)
        $cropped = $img.Clone($rect, $img.PixelFormat)
        $outPath = Join-Path $outDir "sticker-$name.png"
        $cropped.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
        $cropped.Dispose()
        Write-Host "Saved: $outPath"
    }
}

$img.Dispose()
Write-Host "All 12 festival sticker packs extracted successfully!"
