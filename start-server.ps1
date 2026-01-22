# Start server in a new cmd window so it remains running
Start-Process cmd -ArgumentList '/k','node serve.js' -WorkingDirectory (Get-Location)
