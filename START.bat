@echo off
title Codvo Talent Portal
color 5F
echo.
echo  ==========================================
echo    CODVO TALENT PORTAL
echo    Starting up...
echo  ==========================================
echo.

IF NOT EXIST "node_modules\vite" (
  echo  Installing dependencies - please wait...
  echo  This only happens once.
  echo.
  npm install --legacy-peer-deps
  echo.
)

echo  Opening at http://localhost:3000
echo  Press Ctrl+C to stop.
echo.
npm run dev
pause
