@echo off
cd /d "%~dp0"
if not exist node_modules call npm install
start "Convex" cmd /k npx convex dev
start "Website" cmd /k npm run dev
