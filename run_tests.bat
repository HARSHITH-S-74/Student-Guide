@echo off
echo Running CareerPath AI Automated Verification Test Suite...
set PYTHONPATH=backend
tools\python\tools\python.exe backend\tests\verify_all.py
