<#
Copy the local `init_seed.groovy` into the running Jenkins container's init.groovy.d
and restart the container so credentials and job config are seeded on startup.

Usage (from this repo folder):
PowerShell:
  Set-Location -LiteralPath 'C:\Users\Aditya\OneDrive\ドキュメント\cicd'
  .\scripts\apply_init_to_jenkins.ps1

This script will pick the first running container using image `jenkins/jenkins`.
If none are found, it will list running containers for you to choose from.
#>

Set-StrictMode -Version Latest

try {
    $repoRoot = Get-Location
    $initPath = Resolve-Path -LiteralPath (Join-Path $repoRoot 'init_seed.groovy') -ErrorAction Stop
} catch {
    Write-Error "init_seed.groovy not found in the current folder. Run this script from the repository root."
    exit 1
}

$container = docker ps --filter "ancestor=jenkins/jenkins" --format "{{.Names}}" | Select -First 1
if (-not $container) {
    Write-Host "No running Jenkins container found using image 'jenkins/jenkins'. Listing all containers:"
    docker ps --format "{{.ID}} {{.Image}} {{.Names}}"
    exit 1
}

Write-Host "Using Jenkins container: $container"

$dest = "${container}:/var/jenkins_home/init.groovy.d/init_seed.groovy"
docker cp $initPath.Path $dest
docker exec $container chown jenkins:jenkins /var/jenkins_home/init.groovy.d/init_seed.groovy
docker exec $container ls -l /var/jenkins_home/init.groovy.d/
Write-Host "Restarting Jenkins container..."
docker restart $container
Write-Host "Done. Jenkins will seed credentials on startup (check Jenkins logs)."
