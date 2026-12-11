# Screenshots & Demo Recording Checklist

Automated Chrome DevTools capture could not run in this environment because Chrome remote debugging (`DevToolsActivePort`) was not enabled. Use this checklist to capture genuine local screenshots and/or a short demo recording before submission:

1. Start the application: `npm run dev`
2. Open `http://localhost:5000` in Chrome.
3. Capture the following screenshots using your local demo account (`demo@example.com`) and save them in `docs/screenshots/`:
   - `01-registration.png` (`/register`)
   - `02-login.png` (`/login`)
   - `03-dashboard.png` (`/dashboard`)
   - `04-add-reading.png` (Add Reading modal)
   - `05-reading-history.png` (`/readings`)
   - `06-edit-reading.png` (Edit Reading modal)
   - `07-delete-confirmation.png` (Delete Confirmation dialog)
   - `08-daily-report.png` (`/reports` Daily tab)
   - `09-month-to-date-report.png` (`/reports` Month-to-Date tab)
   - `10-previous-month-report.png` (`/reports` Previous Month tab)
   - `11-mobile-dashboard.png` (`375x812` mobile viewport in DevTools)
4. Optional demo recording (`docs/demo/sweety-demo.mp4`): Walk through login -> dashboard -> add/edit/delete reading -> daily/MTD/previous-month reports -> logout.
