@echo off
title Seguimiento de Contactos y Citas
cd /d "%~dp0"
start "" http://localhost:8787
node servidor.js
pause
