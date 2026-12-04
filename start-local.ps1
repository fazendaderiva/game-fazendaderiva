#requires -Version 5.1
<#
.SYNOPSIS
Menu de servidores HTTPS locais do Fazenda Deriva compartilhado entre as worktrees do repositorio.
.DESCRIPTION
Execute .\start-local.ps1. Sair do menu preserva os servidores em segundo plano.
Estado, certificado e logs: <git-common-dir>/fazendaderiva-local (fora dos arquivos versionados).
#>
[CmdletBinding()]
param()

$ErrorActionPreference = 'Stop'
$script:LocalPorts = @(5273, 5274, 5275, 5276, 5277, 5278, 5279)
$script:DefaultProject = $PSScriptRoot
$script:CertPassphrase = 'fazendaderiva-local'
$script:CertSubject = 'CN=localhost'
$script:CertFriendlyName = 'Fazenda Deriva Local HTTPS'

function Initialize-LocalManager {
    $common = & git -C $script:DefaultProject rev-parse --path-format=absolute --git-common-dir 2>$null
    if ($LASTEXITCODE -ne 0 -or -not $common) { throw 'Nao foi possivel localizar o repositorio Git.' }
    $script:ManagerDirectory = Join-Path $common 'fazendaderiva-local'
    $script:CertDirectory = Join-Path $script:ManagerDirectory 'certs'
    $script:PfxPath = Join-Path $script:CertDirectory 'localhost.pfx'
    $null = New-Item -ItemType Directory -Path $script:ManagerDirectory -Force
    $null = New-Item -ItemType Directory -Path $script:CertDirectory -Force
}

function Get-LocalWorktrees {
    $lines = & git -C $script:DefaultProject worktree list --porcelain 2>$null
    if ($LASTEXITCODE -ne 0) { return @($script:DefaultProject) }
    $paths = @()
    foreach ($line in $lines) {
        if ($line -match '^worktree\s+(.+)$') {
            $p = $Matches[1].Trim()
            if (Test-Path -LiteralPath $p -PathType Container) { $paths += $p }
        }
    }
    if (-not $paths.Count) { return @($script:DefaultProject) }
    return $paths
}

function Get-ServerIdentity($Process) {
    ([datetime]$Process.CreationDate).ToUniversalTime().Ticks.ToString()
}

function Test-ServerCommand($Process, [string]$ProjectPath) {
    if (-not $Process -or $Process.Name -ne 'node.exe' -or -not $Process.CommandLine) { return $false }
    $scriptPath = Join-Path $ProjectPath 'scripts\dev-https-server.mjs'
    $command = $Process.CommandLine.Replace('/', '\')
    return $command -match [regex]::Escape($scriptPath)
}

function Get-VerifiedProcess($Server) {
    $process = Get-CimInstance Win32_Process -Filter "ProcessId = $($Server.ProcessId)" -ErrorAction SilentlyContinue
    if ($process -and (Get-ServerIdentity $process) -eq $Server.Identity -and
        (Test-ServerCommand $process $Server.ProjectPath)) { return $process }
}

function Get-ProcessTreeIds([int]$RootId, [object[]]$Processes) {
    $ids = [Collections.Generic.HashSet[int]]::new()
    $null = $ids.Add($RootId)
    do {
        $added = $false
        foreach ($process in $Processes) {
            if ($ids.Contains([int]$process.ParentProcessId) -and $ids.Add([int]$process.ProcessId)) { $added = $true }
        }
    } while ($added)
    return @($ids)
}

function Get-LocalServers {
    $processes = @(Get-CimInstance Win32_Process)
    $listeners = @(Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue)
    $known = @{}
    foreach ($file in Get-ChildItem -LiteralPath $script:ManagerDirectory -Filter '*.json' -ErrorAction SilentlyContinue) {
        try { $server = Get-Content -LiteralPath $file.FullName -Raw | ConvertFrom-Json }
        catch { continue }
        $process = $processes | Where-Object { $_.ProcessId -eq $server.ProcessId } | Select-Object -First 1
        if ($process -and (Get-ServerIdentity $process) -eq $server.Identity -and
            (Test-ServerCommand $process $server.ProjectPath)) {
            $known[[int]$server.ProcessId] = $server
        } else {
            Remove-Item -LiteralPath $file.FullName -ErrorAction SilentlyContinue
        }
    }
    foreach ($server in @($known.Values | Sort-Object Port, ProjectPath)) {
        $ids = @(Get-ProcessTreeIds $server.ProcessId $processes)
        $owned = @($listeners | Where-Object { $_.LocalPort -eq $server.Port -and $_.OwningProcess -in $ids })
        $status = if ($owned.Count) { 'ESCUTANDO' } else { 'SEM PORTA' }
        $server | Add-Member -NotePropertyName Status -NotePropertyValue $status -Force
        $server
    }
}

function Test-LocalPort([int]$Port) {
    $socket = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Any, $Port)
    try {
        $socket.Server.ExclusiveAddressUse = $true
        $socket.Start()
        return $true
    } catch { return $false }
    finally { $socket.Stop() }
}

function Get-LocalCertificate {
    $now = Get-Date
    Get-ChildItem -Path 'Cert:\CurrentUser\My' -ErrorAction SilentlyContinue |
        Where-Object { $_.FriendlyName -eq $script:CertFriendlyName -and $_.NotAfter -gt $now.AddDays(7) } |
        Sort-Object NotAfter -Descending |
        Select-Object -First 1
}

function Test-CertificateTrusted($Cert) {
    if (-not $Cert) { return $false }
    $trusted = Get-ChildItem -Path 'Cert:\CurrentUser\Root' -ErrorAction SilentlyContinue |
        Where-Object { $_.Thumbprint -eq $Cert.Thumbprint }
    return ($null -ne $trusted)
}

function Ensure-LocalCertificate {
    $cert = Get-LocalCertificate
    if (-not $cert) {
        Write-Host "`n  Gerando certificado HTTPS local para localhost (127.0.0.1)..." -ForegroundColor Cyan
        $cert = New-SelfSignedCertificate `
            -DnsName 'localhost', '127.0.0.1' `
            -CertStoreLocation 'Cert:\CurrentUser\My' `
            -FriendlyName $script:CertFriendlyName `
            -NotAfter (Get-Date).AddYears(2) `
            -KeyExportPolicy Exportable `
            -KeySpec KeyExchange
    }
    if (-not (Test-CertificateTrusted $cert)) {
        Write-Host '  Instalando certificado na raiz confiavel do usuario atual (CurrentUser\Root)...' -ForegroundColor Cyan
        $store = [System.Security.Cryptography.X509Certificates.X509Store]::new('Root', 'CurrentUser')
        $store.Open('ReadWrite')
        try { $store.Add($cert) }
        finally { $store.Close() }
    }
    if (-not (Test-Path -LiteralPath $script:PfxPath -PathType Leaf)) {
        $secure = ConvertTo-SecureString -String $script:CertPassphrase -Force -AsPlainText
        $null = Export-PfxCertificate -Cert $cert -FilePath $script:PfxPath -Password $secure
    }
    return $cert
}

function Stop-LocalServer($Server) {
    if (-not (Get-VerifiedProcess $Server)) { throw 'O processo mudou ou ja terminou. Atualize a lista.' }
    & taskkill.exe /PID $Server.ProcessId /T /F | Out-Null
    $deadline = [datetime]::UtcNow.AddSeconds(10)
    while ((Get-VerifiedProcess $Server) -and [datetime]::UtcNow -lt $deadline) { Start-Sleep -Milliseconds 200 }
    if ($Server.RecordPath -and (Test-Path -LiteralPath $Server.RecordPath)) {
        Remove-Item -LiteralPath $Server.RecordPath -ErrorAction SilentlyContinue
    }
    Write-Host "  Encerrado: porta $($Server.Port) | $($Server.ProjectPath)" -ForegroundColor Yellow
}

function Start-LocalServer([string]$ProjectPath, [int]$Port) {
    $ProjectPath = [IO.Path]::GetFullPath($ProjectPath)
    $serverScript = Join-Path $ProjectPath 'scripts\dev-https-server.mjs'
    if (-not (Test-Path -LiteralPath $serverScript -PathType Leaf)) {
        throw "Script do servidor nao encontrado em: $serverScript"
    }
    if (@(Get-LocalServers | Where-Object { $_.ProjectPath -eq $ProjectPath }).Count) {
        throw 'Esta worktree ja possui um servidor ativo.'
    }
    if (-not (Test-LocalPort $Port)) {
        throw "A porta $Port ja esta ocupada."
    }

    $null = Ensure-LocalCertificate
    $node = (Get-Command node.exe -ErrorAction Stop).Source
    $id = [guid]::NewGuid().ToString('N')
    $outputLog = Join-Path $script:ManagerDirectory "$id.out.log"
    $errorLog = Join-Path $script:ManagerDirectory "$id.err.log"
    $recordPath = Join-Path $script:ManagerDirectory "$id.json"

    $argsList = @(
        '"' + $serverScript + '"',
        '--port', "$Port",
        '--host', '127.0.0.1',
        '--pfx', '"' + $script:PfxPath + '"',
        '--passphrase', $script:CertPassphrase
    )
    $process = Start-Process -FilePath $node -ArgumentList $argsList `
        -WorkingDirectory $ProjectPath -WindowStyle Hidden -PassThru `
        -RedirectStandardOutput $outputLog -RedirectStandardError $errorLog

    $native = Get-CimInstance Win32_Process -Filter "ProcessId = $($process.Id)" -ErrorAction SilentlyContinue
    if (-not $native) {
        throw "O processo terminou durante a inicializacao. Veja: $errorLog"
    }

    $server = [pscustomobject]@{
        ProcessId   = $process.Id
        Identity    = Get-ServerIdentity $native
        ProjectPath = $ProjectPath
        Port        = $Port
        RecordPath  = $recordPath
        OutputLog   = $outputLog
        ErrorLog    = $errorLog
    }
    $server | ConvertTo-Json | Set-Content -LiteralPath $recordPath -Encoding UTF8

    $timer = [Diagnostics.Stopwatch]::StartNew()
    $ready = $false
    while ($timer.Elapsed.TotalSeconds -lt 15) {
        if (-not (Get-VerifiedProcess $server)) {
            throw "O servidor encerrou inesperadamente. Veja: $errorLog"
        }
        $processes = @(Get-CimInstance Win32_Process)
        $ids = @(Get-ProcessTreeIds $server.ProcessId $processes)
        $owned = @(Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue |
            Where-Object { $_.OwningProcess -in $ids }).Count -gt 0
        if ($owned) { $ready = $true; break }
        Start-Sleep -Milliseconds 250
    }

    if (-not $ready) {
        Stop-LocalServer $server
        throw "Tempo esgotado aguardando a porta $Port. Veja: $errorLog"
    }

    Write-Host "`n  Pronto: https://localhost:$Port" -ForegroundColor Green
    Write-Host "  Worktree: $ProjectPath"
    Write-Host "  Logs: $outputLog`n        $errorLog" -ForegroundColor DarkGray
}

function Read-MenuIndex([string]$Prompt, [int]$Count, [int]$Default = 0) {
    while ($true) {
        $answer = Read-Host $Prompt
        if ($answer -eq '0') { return -1 }
        if ([string]::IsNullOrWhiteSpace($answer) -and $Default -gt 0) { return ($Default - 1) }
        $number = 0
        if ([int]::TryParse($answer, [ref]$number) -and $number -ge 1 -and $number -le $Count) { return ($number - 1) }
        Write-Host "  Digite uma opcao de 1 a $Count, ou 0 para voltar." -ForegroundColor Yellow
    }
}

function Select-LocalProject {
    $paths = @(Get-LocalWorktrees | Sort-Object @{ Expression = { $_ -ne $script:DefaultProject } }, { $_ })
    $servers = @(Get-LocalServers)
    Write-Host "`n  Escolha a worktree:" -ForegroundColor Cyan
    for ($i = 0; $i -lt $paths.Count; $i++) {
        $label = if ($paths[$i] -eq $script:DefaultProject) { ' [atual]' } else { '' }
        $active = @($servers | Where-Object { $_.ProjectPath -eq $paths[$i] })
        if ($active.Count) { $label += " [servidor :$($active[0].Port)]" }
        Write-Host "  [$($i + 1)] $($paths[$i])$label"
    }
    $index = Read-MenuIndex '  Worktree [Enter = 1; 0 = voltar]' $paths.Count 1
    if ($index -ge 0) { return $paths[$index] }
}

function Select-LocalPort {
    $servers = @(Get-LocalServers)
    $available = @()
    Write-Host "`n  Portas disponiveis:" -ForegroundColor Cyan
    foreach ($port in $script:LocalPorts) {
        $owner = @($servers | Where-Object { $_.Port -eq $port })
        if ($owner.Count) {
            Write-Host "  [--] $port  EM USO | $($owner[0].ProjectPath)" -ForegroundColor DarkGray
        } elseif (Test-LocalPort $port) {
            $available += $port
            Write-Host "  [$($available.Count)] $port  LIVRE" -ForegroundColor Green
        } else {
            Write-Host "  [--] $port  OCUPADA POR OUTRO PROGRAMA" -ForegroundColor DarkGray
        }
    }
    if (-not $available.Count) { throw 'Nenhuma porta disponivel.' }
    $index = Read-MenuIndex "  Porta [Enter = $($available[0]); 0 = voltar]" $available.Count 1
    if ($index -ge 0) { return $available[$index] }
}

function Show-LocalServers([object[]]$Servers) {
    if (-not $Servers.Count) { Write-Host '  Nenhum servidor ativo neste repositorio.' -ForegroundColor DarkGray; return }
    for ($i = 0; $i -lt $Servers.Count; $i++) {
        $server = $Servers[$i]
        Write-Host "`n  [$($i + 1)] :$($server.Port)  $(Split-Path -Leaf $server.ProjectPath)  $($server.Status)  PID $($server.ProcessId)" -ForegroundColor Cyan
        Write-Host "      https://localhost:$($server.Port)"
        Write-Host "      $($server.ProjectPath)"
        Write-Host "      Saida: $($server.OutputLog)" -ForegroundColor DarkGray
        Write-Host "      Erros: $($server.ErrorLog)" -ForegroundColor DarkGray
    }
}

function Show-DevServers {
    while ($true) {
        $servers = @(Get-LocalServers)
        Write-Host "`n  SERVIDORES LIGADOS" -ForegroundColor Cyan
        Show-LocalServers $servers
        if (-not $servers.Count) { $null = Read-Host '  Enter para voltar'; return }
        $answer = Read-Host "`n  Numero para desligar; T = todos; 0 ou Enter = voltar"
        if ($answer -in @('0', '')) { return }
        $number = 0
        if ($answer -eq 'T') {
            if ((Read-Host "  Desligar os $($servers.Count) servidores? [s/N]") -eq 's') {
                foreach ($server in $servers) { Stop-LocalServer $server }
                return
            }
        } elseif ([int]::TryParse($answer, [ref]$number) -and $number -ge 1 -and $number -le $servers.Count) {
            Stop-LocalServer $servers[$number - 1]
            if ($servers.Count -eq 1) { return }
        } else { Write-Host '  Opcao invalida.' -ForegroundColor Yellow }
    }
}

function Show-CertificateMenu {
    $cert = Get-LocalCertificate
    $trusted = Test-CertificateTrusted $cert
    Write-Host "`n  CERTIFICADO HTTPS LOCAL" -ForegroundColor Cyan
    if ($cert) {
        Write-Host "  Thumbprint: $($cert.Thumbprint)"
        Write-Host "  Valido ate: $($cert.NotAfter)"
        Write-Host "  Confiavel (CurrentUser\Root): $trusted"
        Write-Host "  PFX: $($script:PfxPath) (existe: $(Test-Path -LiteralPath $script:PfxPath))"
    } else {
        Write-Host '  Nenhum certificado gerado ainda.' -ForegroundColor Yellow
    }
    if ((Read-Host '  Gerar/reparar certificado agora? [s/N]') -eq 's') {
        $null = Ensure-LocalCertificate
        Write-Host '  Certificado HTTPS pronto e confiavel.' -ForegroundColor Green
    }
}

function Show-LocalMenu {
    while ($true) {
        $pause = $false
        try {
            $servers = @(Get-LocalServers)
            $active = if ($servers.Count) { "$($servers.Count) ligado(s): $($servers.Port -join ', ')" } else { 'nenhum ligado' }
            Write-Host "`n  FAZENDA DERIVA | START LOCAL (HTTPS)`n" -ForegroundColor Cyan
            Write-Host '  [1] Iniciar servidor HTTPS'
            Write-Host "  [2] Servidores (consultar e desligar)   $active"
            Write-Host '  [3] Certificado HTTPS'
            Write-Host '  [0] Sair (manter servidores ligados)'
            $choice = Read-Host '  Opcao'
            switch ($choice) {
                '0' { return }
                '1' {
                    $path = Select-LocalProject
                    if ($path) {
                        $port = Select-LocalPort
                        if ($port) { Start-LocalServer $path $port; $pause = $true }
                    }
                }
                '2' { Show-DevServers }
                '3' { $pause = $true; Show-CertificateMenu }
                default { Write-Host '  Opcao invalida. Escolha de 0 a 3.' }
            }
        } catch { $pause = $true; Write-Host "`n  $($_.Exception.Message)" -ForegroundColor Red }
        if ($pause) { $null = Read-Host '  Enter para voltar ao menu' }
    }
}

if ($MyInvocation.InvocationName -ne '.') {
    Initialize-LocalManager
    Show-LocalMenu
}
