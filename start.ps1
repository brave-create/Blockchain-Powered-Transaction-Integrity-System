Write-Host "Starting Blockchain Loan System..." -ForegroundColor Cyan

Write-Host "Starting Flask ML API..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit -Command `"cd flask_api; `$env:PYTHONIOENCODING='utf-8'; `$env:PYTHONUNBUFFERED='1'; ..\venv\Scripts\python.exe app.py`"" -WindowStyle Normal

Write-Host "Starting Node.js Backend..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit -Command `"cd backend; node server.js`"" -WindowStyle Normal

Write-Host "Starting React Frontend..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit -Command `"cd frontend; npm run dev`"" -WindowStyle Normal

Write-Host "All services are starting up in separate windows!" -ForegroundColor Green
Write-Host "You can now use the application. Close the respective windows to stop the services." -ForegroundColor White
