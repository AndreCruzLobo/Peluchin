$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

$projectRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$envPath = Join-Path $projectRoot 'backend\.env'
if (-not (Test-Path $envPath)) {
  throw 'No se encontró backend\.env. Créalo a partir de backend\.env.example y configura sus secretos.'
}

$envValues = @{}
foreach ($line in Get-Content $envPath) {
  if ($line -match '^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$') {
    $name = $Matches[1].Trim()
    $value = $Matches[2].Trim()
    if (
      $value.Length -ge 2 -and
      (($value.StartsWith('"') -and $value.EndsWith('"')) -or
        ($value.StartsWith("'") -and $value.EndsWith("'")))
    ) {
      $value = $value.Substring(1, $value.Length - 2)
    }
    $envValues[$name] = $value
  }
}

foreach ($requiredName in @('DATABASE_URL', 'JWT_SECRET', 'RECAPTCHA_SECRET_KEY')) {
  if ([string]::IsNullOrWhiteSpace($envValues[$requiredName])) {
    throw "La variable $requiredName debe estar configurada en backend\.env."
  }
}

$databaseUri = [System.Uri]$envValues['DATABASE_URL']
$separator = $databaseUri.UserInfo.IndexOf(':')
if ($separator -lt 1 -or $separator -eq ($databaseUri.UserInfo.Length - 1)) {
  throw 'DATABASE_URL debe incluir usuario y contraseña de PostgreSQL.'
}

$databaseUser = [System.Uri]::UnescapeDataString($databaseUri.UserInfo.Substring(0, $separator))
$databasePassword = [System.Uri]::UnescapeDataString($databaseUri.UserInfo.Substring($separator + 1))
$databaseName = [System.Uri]::UnescapeDataString($databaseUri.AbsolutePath.TrimStart('/'))
if ([string]::IsNullOrWhiteSpace($databaseName)) {
  throw 'DATABASE_URL debe incluir el nombre de la base de datos.'
}

$secret = @{
  apiVersion = 'v1'
  kind       = 'Secret'
  metadata   = @{
    name      = 'peluchin-secrets'
    namespace = 'peluchin'
  }
  type       = 'Opaque'
  stringData = @{
    POSTGRES_USER       = $databaseUser
    POSTGRES_PASSWORD   = $databasePassword
    POSTGRES_DB         = $databaseName
    DATABASE_URL        = "postgresql://$($databaseUri.UserInfo)@peluchin-postgres:5432$($databaseUri.AbsolutePath)$($databaseUri.Query)"
    JWT_SECRET          = $envValues['JWT_SECRET']
    RECAPTCHA_SECRET_KEY = $envValues['RECAPTCHA_SECRET_KEY']
  }
}

$secret | ConvertTo-Json -Depth 5 -Compress | kubectl apply -f -
if ($LASTEXITCODE -ne 0) {
  throw 'No se pudo crear el Secret peluchin-secrets.'
}

Write-Output 'Secret peluchin-secrets aplicado sin imprimir sus valores.'
