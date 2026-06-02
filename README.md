# Budget Tracker Pro

A modern, offline-first personal budget tracker built as a single-page web app.

## Included features

- Dashboard with balance, income, expenses, savings, savings rate, net worth, budget progress, and health score
- Income / expense / transfer transaction management
- Cash Book section for cash-only transactions
- Custom categories with icons and colors
- Accounts & wallets
- Monthly and category-wise budgets
- Savings goals
- Bill reminders
- Recurring transactions
- Investment tracking
- Loan & EMI tracker
- Search, filters, duplicate, bulk delete
- CSV export/import
- Excel export/import (`.xlsx`)
- JSON backup and restore
- Receipt attachment for transactions
- Dark mode
- Mobile responsive layout
- Offline local storage via browser storage
- Installable mobile app (PWA) with service worker + app manifest
- Built-in charts and AI-style spending insights

## How to use

1. Open `index.html` in the Arena preview or in a browser.
2. Start adding transactions.
3. Tap **Install App** to install on supported browsers/devices.
4. On iPhone/iPad, use Safari's **Share → Add to Home Screen**.
5. Use **Cash Book** for cash-only entries.
6. Use **Settings** for import/export and backup.
7. Use **Load Demo Data** if you want sample entries.

## Storage

Data is stored locally in your browser using `localStorage`, so it persists between sessions on the same device/browser.

## Android wrapper

A Capacitor Android wrapper scaffold is included in:
- `capacitor-app/`

Use the instructions in `capacitor-app/README.md` to build an Android APK in Android Studio.

## Notes

- Excel support is powered by a bundled local SheetJS file.
- Receipt images are stored locally in browser storage, so very large images may use space quickly.
- Browser/PWA reminders work best while the app is open or reopened regularly.
- Capacitor local reminders are scaffolded to be more reliable on Android once the native wrapper is built.
