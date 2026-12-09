Add-Type -AssemblyName System.Drawing

$size = 128
$bmp = New-Object System.Drawing.Bitmap($size, $size)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$g.Clear([System.Drawing.Color]::Transparent)

function New-RoundedPath([single]$x, [single]$y, [single]$w, [single]$h, [single]$r) {
  $path = New-Object System.Drawing.Drawing2D.GraphicsPath
  $d = 2 * $r
  $path.AddArc($x, $y, $d, $d, 180, 90)
  $path.AddArc(($x + $w - $d), $y, $d, $d, 270, 90)
  $path.AddArc(($x + $w - $d), ($y + $h - $d), $d, $d, 0, 90)
  $path.AddArc($x, ($y + $h - $d), $d, $d, 90, 90)
  $path.CloseFigure()
  return $path
}

$bgPath = New-RoundedPath 0 0 $size $size 26
$bgBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
  (New-Object System.Drawing.Point(0, 0)),
  (New-Object System.Drawing.Point($size, $size)),
  ([System.Drawing.Color]::FromArgb(255, 37, 99, 235)),
  ([System.Drawing.Color]::FromArgb(255, 14, 165, 233))
)
$g.FillPath($bgBrush, $bgPath)

# 後方卡片：僅描邊，做出堆疊感
$backPath = New-RoundedPath 46 26 58 46 10
$backPen = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(200, 255, 255, 255)), 6
$backPen.LineJoin = [System.Drawing.Drawing2D.LineJoin]::Round
$g.DrawPath($backPen, $backPath)

# 前方卡片：白底實心
$frontPath = New-RoundedPath 24 48 72 54 10
$white = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::White)
$g.FillPath($white, $frontPath)

# 卡片上的兩行文字提示
$linePen = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(255, 37, 99, 235)), 7
$linePen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
$linePen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
$g.DrawLine($linePen, 38, 68, 82, 68)
$g.DrawLine($linePen, 38, 84, 68, 84)

$repoRoot = Split-Path -Parent $PSScriptRoot
$out = Join-Path $repoRoot 'resources/logo.png'
$bmp.Save($out, [System.Drawing.Imaging.ImageFormat]::Png)

$g.Dispose()
$bmp.Dispose()

$info = Get-Item -LiteralPath $out
Write-Output ('{0} | {1} bytes' -f $info.FullName, $info.Length)
