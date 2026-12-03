param([switch]$Watch)

$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$sourceFile = Join-Path $PSScriptRoot 'qldpc_codesign_explorer_report.tex'
$buildDirectory = Join-Path $projectRoot 'tmp/report-build'
$outputDirectory = Join-Path $projectRoot 'output/pdf'
$pdfName = 'qldpc_codesign_explorer_report.pdf'
$compiler = (Get-Command tectonic -ErrorAction Stop).Source

function Build-Report {
    New-Item -ItemType Directory -Force -Path $buildDirectory, $outputDirectory | Out-Null
    & $compiler --keep-logs --outdir $buildDirectory $sourceFile
    if ($LASTEXITCODE -ne 0) {
        throw 'LaTeX compilation failed. The previous PDF has not been replaced.'
    }
    Copy-Item -LiteralPath (Join-Path $buildDirectory $pdfName) -Destination (Join-Path $outputDirectory $pdfName) -Force
    Write-Host "Rendered: $(Join-Path $outputDirectory $pdfName)"
}

$lastHash = (Get-FileHash -LiteralPath $sourceFile -Algorithm SHA256).Hash
Build-Report
if ($Watch) {
    Write-Host 'Watching the LaTeX source. Press Ctrl+C to stop.'
    while ($true) {
        Start-Sleep -Seconds 1
        $currentHash = (Get-FileHash -LiteralPath $sourceFile -Algorithm SHA256).Hash
        if ($currentHash -ne $lastHash) {
            $lastHash = $currentHash
            try { Build-Report } catch { Write-Warning $_.Exception.Message }
        }
    }
}
