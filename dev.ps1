param(
    [switch]$Check,
    [switch]$Help
)

$ErrorActionPreference = 'Stop'
$Root = $PSScriptRoot
$Backend = Join-Path $Root 'BACKEND'
$Bots = Join-Path $Root 'BOTS'
$Web = Join-Path $Root 'FRONTEND\web'
$Venv = Join-Path $Root '.venv'
$Logs = Join-Path $Root '.dev-logs'

if ($Help) {
    @'
Usage:
    .\dev.ps1          Install dependencies, apply migrations, and run all services
    .\dev.ps1 -Check   Check prerequisites and MySQL connection without starting services
    .\dev.ps1 -Help    Show this help

Press Ctrl+C to stop the services started by this script.
'@ | Write-Output
    exit 0
}

function Stop-ServiceTree {
    param([System.Diagnostics.Process[]]$Processes)

    $taskkill = Join-Path $env:SystemRoot 'System32\taskkill.exe'
    foreach ($process in $Processes) {
        if (-not $process.HasExited) {
            & $taskkill /PID $process.Id /T /F | Out-Null
        }
    }
}

function Start-ProjectService {
    param(
        [string]$Name,
        [string]$WorkingDirectory,
        [string]$FilePath,
        [string[]]$Arguments
    )

    $stdout = Join-Path $Logs "$Name.out.log"
    $stderr = Join-Path $Logs "$Name.err.log"
    $process = Start-Process -FilePath $FilePath -ArgumentList $Arguments `
        -WorkingDirectory $WorkingDirectory -PassThru -NoNewWindow `
        -RedirectStandardOutput $stdout -RedirectStandardError $stderr
    Write-Host "$Name started (PID $($process.Id)); logs: .dev-logs\$Name.*.log"
    return $process
}

$pythonCommand = Get-Command python.exe -ErrorAction SilentlyContinue
$nodeCommand = Get-Command node.exe -ErrorAction SilentlyContinue
$ollamaCommand = Get-Command ollama.exe -ErrorAction SilentlyContinue
if (-not $ollamaCommand) {
    $ollamaDefaultPath = Join-Path $env:LOCALAPPDATA 'Programs\Ollama\ollama.exe'
    if (Test-Path $ollamaDefaultPath) {
        $ollamaPath = $ollamaDefaultPath
    }
    else {
        throw 'Ollama was not found. Install Ollama and ensure ollama.exe is on PATH.'
    }
}
else {
    $ollamaPath = $ollamaCommand.Source
}
if (-not $pythonCommand) {
    throw 'Python 3.10+ was not found. Install Python and ensure python.exe is on PATH.'
}
if (-not $nodeCommand) {
    throw 'Node.js 20.19+ or 22.12+ was not found. Install Node.js and ensure node.exe is on PATH.'
}

$Python = $pythonCommand.Source
$Node = $nodeCommand.Source
$Ollama = $ollamaPath
$Npm = Join-Path (Split-Path $Node) 'npm.cmd'
if (-not (Test-Path $Npm)) {
    throw "npm.cmd was not found beside Node.js at '$Npm'. Install npm with Node.js."
}

$pythonVersionOutput = (& $Python --version).Trim()
$pythonVersionText = ($pythonVersionOutput -split '\s+')[-1]
if ($LASTEXITCODE -ne 0 -or [version]$pythonVersionText -lt [version]'3.10') {
    throw 'Python 3.10 or later is required.'
}

$nodeVersionText = (& $Node --version).Trim().TrimStart('v')
$nodeVersion = [version]$nodeVersionText
if (-not (($nodeVersion.Major -eq 20 -and $nodeVersion -ge [version]'20.19') -or
          ($nodeVersion.Major -eq 22 -and $nodeVersion -ge [version]'22.12') -or
          $nodeVersion.Major -gt 22)) {
    throw "Node.js 20.19+ or 22.12+ is required; found $nodeVersionText."
}

$envFile = Join-Path $Backend '.env'
if (-not (Test-Path $envFile)) {
    throw 'BACKEND\.env is missing. Copy BACKEND\.env.example to BACKEND\.env and configure its values first.'
}
foreach ($key in @('SECRET_KEY', 'ALGORITHM', 'TIMER', 'DATABASE_URL')) {
    if (-not (Select-String -Path $envFile -Pattern "^\s*$key\s*=\s*\S+" -Quiet)) {
        throw "BACKEND\.env must define a non-empty $key."
    }
}

foreach ($port in @(8000, 8002, 5173)) {
    $listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, $port)
    try {
        $listener.Start()
    }
    catch {
        throw "Port $port is already in use. Stop the service using it and try again."
    }
    finally {
        $listener.Stop()
    }
}

New-Item -ItemType Directory -Force -Path $Logs | Out-Null
$venvPython = Join-Path $Venv 'Scripts\python.exe'
$backendRequirements = Join-Path $Backend 'requirements.txt'
$botRequirements = Join-Path $Bots 'requirements.txt'
$requirementsHash = (Get-FileHash $backendRequirements -Algorithm SHA256).Hash +
    (Get-FileHash $botRequirements -Algorithm SHA256).Hash
$installedRequirementsHashFile = Join-Path $Venv '.requirements-hash'
$installedRequirementsHash = if (Test-Path $installedRequirementsHashFile) {
    (Get-Content $installedRequirementsHashFile -Raw).Trim()
}
else {
    ''
}

if (-not (Test-Path $venvPython) -or $installedRequirementsHash -ne $requirementsHash) {
    if (-not (Test-Path $venvPython)) {
        & $Python -m venv $Venv
        if ($LASTEXITCODE -ne 0) {
            throw 'Could not create the Python virtual environment.'
        }
    }
    & $venvPython -m pip install --upgrade pip
    if ($LASTEXITCODE -ne 0) {
        throw 'Could not upgrade pip. Check your internet connection and Python installation.'
    }
    $previousSqlAlchemyCext = $env:DISABLE_SQLALCHEMY_CEXT
    $env:DISABLE_SQLALCHEMY_CEXT = '1'
    try {
        & $venvPython -m pip install --no-binary=SQLAlchemy -r $backendRequirements -r $botRequirements
        if ($LASTEXITCODE -ne 0) {
            throw 'Could not install Python dependencies. Check the pip output above.'
        }
    }
    finally {
        if ($null -eq $previousSqlAlchemyCext) {
            Remove-Item Env:\DISABLE_SQLALCHEMY_CEXT -ErrorAction SilentlyContinue
        }
        else {
            $env:DISABLE_SQLALCHEMY_CEXT = $previousSqlAlchemyCext
        }
    }
    Set-Content -Path $installedRequirementsHashFile -Value $requirementsHash -NoNewline
}

$webPackage = Join-Path $Web 'package.json'
$webPackageHash = (Get-FileHash $webPackage -Algorithm SHA256).Hash
$webNodeModules = Join-Path $Web 'node_modules'
$webMarker = Join-Path $webNodeModules '.organizzai-package-hash'
$installedWebPackageHash = if (Test-Path $webMarker) {
    (Get-Content $webMarker -Raw).Trim()
}
else {
    ''
}
if (-not (Test-Path (Join-Path $webNodeModules '.bin\vite.cmd')) -or
    $installedWebPackageHash -ne $webPackageHash) {
    Push-Location $Web
    try {
        & $Npm install --package-lock=false --workspaces=false
        if ($LASTEXITCODE -ne 0) {
            throw 'Could not install web dependencies. Check the npm output above.'
        }
        Set-Content -Path $webMarker -Value $webPackageHash -NoNewline
    }
    finally {
        Pop-Location
    }
}

Write-Host 'Checking the MySQL connection...'
$databaseCheckLog = Join-Path $Logs 'database-check.log'
Push-Location $Backend
try {
    $previousErrorActionPreference = $ErrorActionPreference
    try {
        $ErrorActionPreference = 'Continue'
        $databaseOutput = & $venvPython -c 'from database import engine; connection = engine.connect(); connection.close()' 2>&1
        $databaseExitCode = $LASTEXITCODE
    }
    finally {
        $ErrorActionPreference = $previousErrorActionPreference
    }
    if ($databaseExitCode -ne 0) {
        $databaseOutput | Set-Content $databaseCheckLog
        throw "Could not connect to MySQL using BACKEND\.env. Check that the Windows MySQL service is running, the database exists, and the credentials are correct. Details: .dev-logs\database-check.log"
    }
}
finally {
    Pop-Location
}

if ($Check) {
    Write-Host "Prerequisites and MySQL connection are OK (Python $pythonVersionText, Node.js $nodeVersionText, Ollama at $Ollama)."
    exit 0
}

Write-Host 'Applying database migrations...'
Push-Location $Backend
try {
    & $venvPython -m alembic upgrade head
    if ($LASTEXITCODE -ne 0) {
        throw 'Database migrations failed. Check the Alembic output above.'
    }
}
finally {
    Pop-Location
}

$services = @()
try {
    $ollamaReady = $false
    try {
        Invoke-RestMethod -Uri 'http://127.0.0.1:11434/api/tags' -TimeoutSec 2 -ErrorAction Stop | Out-Null
        $ollamaReady = $true
    }
    catch [System.Net.WebException] {
        $ollamaReady = $false
    }

    if (-not $ollamaReady) {
        $ollamaProcess = Start-ProjectService -Name 'ollama' -WorkingDirectory $Root `
            -FilePath $Ollama -Arguments @('serve')
        $services += $ollamaProcess
        Write-Host 'Waiting for Ollama to become ready...'
        for ($attempt = 0; $attempt -lt 120; $attempt++) {
            if ($ollamaProcess.HasExited) {
                throw "Ollama exited during startup. Inspect .dev-logs\ollama.err.log."
            }
            try {
                Invoke-RestMethod -Uri 'http://127.0.0.1:11434/api/tags' -TimeoutSec 2 -ErrorAction Stop | Out-Null
                $ollamaReady = $true
                break
            }
            catch [System.Net.WebException] {
                Start-Sleep -Milliseconds 500
            }
        }
        if (-not $ollamaReady) {
            throw 'Ollama did not become ready within 60 seconds. Inspect .dev-logs\ollama.err.log.'
        }
    }

    $installedModels = & $Ollama list 2>&1
    if ($LASTEXITCODE -ne 0) {
        throw 'Could not list Ollama models. Check that the Ollama service is running.'
    }
    if (-not ($installedModels | Where-Object { $_ -match '^\s*llama3\.2(?::[^\s]+)?\s' })) {
        Write-Host 'Downloading the required Ollama model llama3.2...'
        & $Ollama pull llama3.2
        if ($LASTEXITCODE -ne 0) {
            throw 'Could not download llama3.2 from Ollama.'
        }
    }

    $services += Start-ProjectService -Name 'backend' -WorkingDirectory $Backend `
        -FilePath $venvPython -Arguments @('-m', 'uvicorn', 'main:app', '--port', '8000')
    $services += Start-ProjectService -Name 'bot' -WorkingDirectory $Bots `
        -FilePath $venvPython -Arguments @('-m', 'uvicorn', 'main:app', '--port', '8002')
    $services += Start-ProjectService -Name 'web' -WorkingDirectory $Web `
        -FilePath $Npm -Arguments @('run', 'dev', '--', '--host', '0.0.0.0')

    Start-Sleep -Seconds 2
    $exited = @($services | Where-Object { $_.HasExited })
    if ($exited.Count -gt 0) {
        foreach ($process in $exited) {
            Write-Warning "A service exited during startup (PID $($process.Id)); inspect its .dev-logs output."
        }
        throw 'A service failed to start.'
    }

    Write-Host ''
    Write-Host 'Project started:'
    Write-Host '  Web:     http://localhost:5173'
    Write-Host '  Backend: http://localhost:8000'
    Write-Host '  Bot WS:  ws://localhost:8002/robo/ws'
    Write-Host '  Ollama:  http://localhost:11434 (llama3.2)'
    Write-Host ''
    Write-Host 'Press Ctrl+C to stop the services started by this script.'

    while ($true) {
        Start-Sleep -Seconds 1
        $exited = @($services | Where-Object { $_.HasExited })
        if ($exited.Count -gt 0) {
            foreach ($process in $exited) {
                Write-Warning "A service exited (PID $($process.Id)); stopping the others."
            }
            break
        }
    }
}
finally {
    Stop-ServiceTree -Processes $services
}
