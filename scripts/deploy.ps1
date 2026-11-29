# Deploy to Vercel production using a token from the current terminal session.
# Usage (in this terminal):  $env:VERCEL_TOKEN="your-token"   then   & .\scripts\deploy.ps1
if (-not $env:VERCEL_TOKEN) {
  Write-Host "VERCEL_TOKEN is not set in this terminal. Run:  `$env:VERCEL_TOKEN=`"your-token`"" -ForegroundColor Yellow
  exit 1
}
npx --yes vercel@50.1.6 deploy --prod --yes --token $env:VERCEL_TOKEN
