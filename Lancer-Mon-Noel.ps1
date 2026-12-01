$ErrorActionPreference = "Stop"
$root = $PSScriptRoot
$rootPrefix = [System.IO.Path]::GetFullPath($root).TrimEnd([System.IO.Path]::DirectorySeparatorChar) +
    [System.IO.Path]::DirectorySeparatorChar
$port = 4173
$listener = $null

try {
    while ($port -le 4190) {
        $listener = [System.Net.HttpListener]::new()
        $listener.Prefixes.Add("http://127.0.0.1:$port/")
        try {
            $listener.Start()
            break
        }
        catch [System.Net.HttpListenerException] {
            $listener.Close()
            $listener = $null
            $port++
        }
    }
    if (-not $listener) {
        throw "Aucun port disponible entre 4173 et 4190."
    }

    $url = "http://127.0.0.1:$port/"
    Write-Host "Mon Noël est disponible ici : $url" -ForegroundColor Green
    Write-Host "Laissez cette fenêtre ouverte. Appuyez sur Ctrl+C pour arrêter." -ForegroundColor DarkGray
    Start-Process $url

    while ($listener.IsListening) {
        $context = $listener.GetContext()
        $relativePath = [Uri]::UnescapeDataString($context.Request.Url.AbsolutePath.TrimStart("/"))
        if ([string]::IsNullOrWhiteSpace($relativePath)) {
            $relativePath = "index.html"
        }

        $filePath = [System.IO.Path]::GetFullPath((Join-Path $root $relativePath))
        if (-not $filePath.StartsWith($rootPrefix, [System.StringComparison]::OrdinalIgnoreCase) -or
            -not (Test-Path -LiteralPath $filePath -PathType Leaf)) {
            $context.Response.StatusCode = 404
            $context.Response.Close()
            continue
        }

        $contentTypes = @{
            ".html" = "text/html; charset=utf-8"
            ".css" = "text/css; charset=utf-8"
            ".js" = "application/javascript; charset=utf-8"
            ".json" = "application/json; charset=utf-8"
            ".webmanifest" = "application/manifest+json; charset=utf-8"
            ".svg" = "image/svg+xml"
            ".png" = "image/png"
            ".zip" = "application/zip"
        }
        $extension = [System.IO.Path]::GetExtension($filePath).ToLowerInvariant()
        if ($contentTypes.ContainsKey($extension)) {
            $context.Response.ContentType = $contentTypes[$extension]
        }

        if ($context.Request.HttpMethod -ne "HEAD") {
            $bytes = [System.IO.File]::ReadAllBytes($filePath)
            $context.Response.ContentLength64 = $bytes.Length
            $context.Response.OutputStream.Write($bytes, 0, $bytes.Length)
        }
        $context.Response.Close()
    }
}
catch [System.Net.HttpListenerException] {
    Write-Error "Le serveur PowerShell a rencontré une erreur : $($_.Exception.Message)"
}
finally {
    if ($listener -and $listener.IsListening) {
        $listener.Stop()
    }
    if ($listener) { $listener.Close() }
}
