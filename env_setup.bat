@echo off
cd /d "%~dp0"

call npm install dotenv || goto :failed
call npm install @faker-js/faker || goto :failed
call npm install luxon || goto :failed
call npm install ajv csv-parse xlsx || goto :failed
call npm install @axe-core/playwright || goto :failed
call npm install allure-playwright || goto :failed
call npm install -D @types/node || goto :failed
call npx playwright install || goto :failed
call npm install mysql2 || goto :failed

echo ========================================
echo Environment setup completed successfully!
echo ========================================
exit /b 0

:failed
echo Environment setup failed. Check the errors above.
exit /b 1
