$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$mobileRoot = Split-Path $PSScriptRoot -Parent
$fixtureRoot = Join-Path $mobileRoot 'test-support\fixtures\ocr'
$spec = [IO.File]::ReadAllText((Join-Path $fixtureRoot 'source.json'), [Text.Encoding]::UTF8) | ConvertFrom-Json
foreach ($fixture in $spec.fixtures) {
  if ($fixture.name -notin @('english','vietnamese','blank')) { throw 'Unexpected synthetic fixture name' }
  $bitmap = [Drawing.Bitmap]::new([int]$spec.width, [int]$spec.height)
  $graphics = [Drawing.Graphics]::FromImage($bitmap)
  $font = [Drawing.Font]::new($spec.font, [float]$spec.fontPixels, [Drawing.FontStyle]::Regular, [Drawing.GraphicsUnit]::Pixel)
  try {
    if ($font.Name -ne $spec.font) { throw 'Fixture font unavailable; do not silently substitute.' }
    $graphics.Clear([Drawing.Color]::White)
    $graphics.TextRenderingHint = [Drawing.Text.TextRenderingHint]::AntiAliasGridFit
    $lineNumber = 0
    foreach ($line in $fixture.lines) {
      $graphics.DrawString($line, $font, [Drawing.Brushes]::Black, [float]50, [float](50 + $lineNumber * 100))
      $lineNumber += 1
    }
    $bitmap.Save((Join-Path $fixtureRoot ($fixture.name + '.png')), [Drawing.Imaging.ImageFormat]::Png)
  } finally { $font.Dispose(); $graphics.Dispose(); $bitmap.Dispose() }
}
Write-Output 'Generated three self-authored OCR PNG fixtures; no external/user images.'
