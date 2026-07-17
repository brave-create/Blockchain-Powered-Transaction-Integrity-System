@echo off
echo Starting Blockchain Loan System...

echo Starting Flask ML API...
start "Flask ML API" cmd /k "cd /d "%~dp0flask_api" && set PYTHONIOENCODING=utf-8 && set PYTHONUNBUFFERED=1 && ..\venv\Scripts\python.exe app.py"

echo Starting Node.js Backend...
start "Node.js Backend" cmd /k "cd /d "%~dp0backend" && node server.js"

echo Starting React Frontend...
start "React Frontend" cmd /k "cd /d "%~dp0frontend" && npm run dev"

echo All services are starting up in separate windows!
echo You can now use the application. Close the respective windows to stop the services.
