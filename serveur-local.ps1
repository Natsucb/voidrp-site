# Petit serveur web pour tester le site sur ton PC avant de l'envoyer sur GitHub.
# Lancer : clic droit > « Exécuter avec PowerShell », puis ouvrir http://localhost:8080
# Arrêter : fermer la fenêtre (ou Ctrl+C).
$port = 8080
$racine = $PSScriptRoot
$types = @{ '.html'='text/html; charset=utf-8'; '.css'='text/css; charset=utf-8'; '.js'='text/javascript; charset=utf-8';
            '.json'='application/json'; '.png'='image/png'; '.jpg'='image/jpeg'; '.svg'='image/svg+xml'; '.ico'='image/x-icon' }
$http = New-Object System.Net.HttpListener
$http.Prefixes.Add("http://localhost:$port/")
$http.Start()
Write-Host "Site VoidRP : http://localhost:$port  (Ctrl+C pour arreter)"
try {
  while ($http.IsListening) {
    $ctx = $http.GetContext()
    $chemin = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath.TrimStart('/'))
    if ($chemin -eq '') { $chemin = 'index.html' }
    $fichier = [IO.Path]::GetFullPath((Join-Path $racine $chemin))
    if ($fichier.StartsWith($racine) -and (Test-Path $fichier -PathType Leaf)) {
      $octets = [IO.File]::ReadAllBytes($fichier)
      $ext = [IO.Path]::GetExtension($fichier).ToLower()
      $ctx.Response.ContentType = if ($types[$ext]) { $types[$ext] } else { 'application/octet-stream' }
      $ctx.Response.OutputStream.Write($octets, 0, $octets.Length)
    } else {
      $ctx.Response.StatusCode = 404
    }
    $ctx.Response.Close()
  }
} finally { $http.Stop() }
