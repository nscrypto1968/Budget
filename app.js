const STORAGE_KEY = 'arena-budget-tracker-pro-v1';
const DEFAULT_PAYMENT_METHODS = ['Cash', 'UPI', 'Debit Card', 'Credit Card', 'Net Banking', 'Wallet'];

const DEFAULT_CATEGORIES = [
  { id: 'salary', name: 'Salary', type: 'income', icon: '💼', color: '#22c55e', system: true },
  { id: 'business', name: 'Business', type: 'income', icon: '🏢', color: '#10b981', system: true },
  { id: 'freelancing', name: 'Freelancing', type: 'income', icon: '🧑‍💻', color: '#14b8a6', system: true },
  { id: 'dividends', name: 'Dividends', type: 'income', icon: '📈', color: '#06b6d4', system: true },
  { id: 'interest', name: 'Interest', type: 'income', icon: '🏦', color: '#0ea5e9', system: true },
  { id: 'rental', name: 'Rental Income', type: 'income', icon: '🏠', color: '#38bdf8', system: true },
  { id: 'food', name: 'Food', type: 'expense', icon: '🍔', color: '#f97316', system: true },
  { id: 'rent', name: 'Rent', type: 'expense', icon: '🏠', color: '#ef4444', system: true },
  { id: 'utilities', name: 'Utilities', type: 'expense', icon: '💡', color: '#eab308', system: true },
  { id: 'transport', name: 'Transport', type: 'expense', icon: '🚌', color: '#a855f7', system: true },
  { id: 'fuel', name: 'Fuel', type: 'expense', icon: '⛽', color: '#fb7185', system: true },
  { id: 'emi', name: 'EMI', type: 'expense', icon: '🧾', color: '#f43f5e', system: true },
  { id: 'insurance', name: 'Insurance', type: 'expense', icon: '🛡️', color: '#2563eb', system: true },
  { id: 'shopping', name: 'Shopping', type: 'expense', icon: '🛍️', color: '#ec4899', system: true },
  { id: 'entertainment', name: 'Entertainment', type: 'expense', icon: '🎬', color: '#8b5cf6', system: true },
  { id: 'education', name: 'Education', type: 'expense', icon: '📚', color: '#6366f1', system: true },
  { id: 'medical', name: 'Medical', type: 'expense', icon: '🏥', color: '#ef4444', system: true },
  { id: 'investment', name: 'Investment', type: 'expense', icon: '📊', color: '#06b6d4', system: true },
  { id: 'travel', name: 'Travel', type: 'expense', icon: '✈️', color: '#0ea5e9', system: true },
  { id: 'misc', name: 'Miscellaneous', type: 'expense', icon: '📦', color: '#64748b', system: true },
];

const DEFAULT_ACCOUNTS = [
  { id: 'cash-wallet', name: 'Cash Wallet', type: 'cash', openingBalance: 0, system: true },
  { id: 'savings-account', name: 'Savings Account', type: 'savings', openingBalance: 0, system: true },
  { id: 'credit-card', name: 'Credit Card', type: 'credit', openingBalance: 0, system: true },
];

const defaultState = () => ({
  settings: {
    theme: 'dark',
    currency: 'INR',
    remindersEnabled: false,
  },
  notificationLog: {
    shownKeys: [],
    scheduledIds: [],
    lastMonthlySummaryMonth: '',
  },
  categories: structuredClone(DEFAULT_CATEGORIES),
  accounts: structuredClone(DEFAULT_ACCOUNTS),
  budgets: [],
  goals: [],
  bills: [],
  recurring: [],
  assets: [],
  loans: [],
  transactions: [],
});

const ui = {
  activeSection: 'dashboard',
  selectedTransactions: new Set(),
  editingReceipt: null,
  deferredInstallPrompt: null,
};

let state = loadState();

document.addEventListener('DOMContentLoaded', () => {
  initializeApp();
});

function initializeApp() {
  processRecurringTransactions();
  applyTheme();
  bindGlobalEvents();
  setupInstallPrompt();
  registerServiceWorker();
  ui.activeSection = getSectionFromHash();
  setDefaultDates();
  renderAll();
  startReminderEngine();
  syncReminderSchedules();
  queueSplashDismiss();
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    return mergeState(parsed);
  } catch (error) {
    console.error('Failed to load budget tracker data', error);
    return defaultState();
  }
}

function mergeState(partial) {
  const base = defaultState();
  return {
    ...base,
    ...partial,
    settings: { ...base.settings, ...(partial.settings || {}) },
    notificationLog: {
      ...base.notificationLog,
      ...(partial.notificationLog || {}),
      shownKeys: ensureArray(partial.notificationLog?.shownKeys),
      scheduledIds: ensureArray(partial.notificationLog?.scheduledIds),
    },
    categories: Array.isArray(partial.categories) && partial.categories.length ? partial.categories : base.categories,
    accounts: Array.isArray(partial.accounts) && partial.accounts.length ? partial.accounts : base.accounts,
    budgets: ensureArray(partial.budgets),
    goals: ensureArray(partial.goals),
    bills: ensureArray(partial.bills),
    recurring: ensureArray(partial.recurring),
    assets: ensureArray(partial.assets),
    loans: ensureArray(partial.loans),
    transactions: ensureArray(partial.transactions),
  };
}

function ensureArray(value) {
  return Array.isArray(value) ? value : [];
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function renderAll() {
  applyTheme();
  updateInstallButtonVisibility();
  renderReminderControls();
  renderSectionNav();
  renderSelectOptions();
  renderDashboard();
  renderTransactions();
  renderCashBook();
  renderBudgets();
  renderGoals();
  renderBills();
  renderAssetsAndLoans();
  renderReports();
  renderSettingsLists();
}

function bindGlobalEvents() {
  document.getElementById('installAppBtn').addEventListener('click', handleInstallApp);
  document.getElementById('themeToggle').addEventListener('click', toggleTheme);
  document.getElementById('openSettingsBtn').addEventListener('click', () => showSection('settings'));

  window.addEventListener('hashchange', handleHashNavigation);

  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.addEventListener('click', () => showSection(btn.dataset.section));
  });

  document.getElementById('transactionForm').addEventListener('submit', handleTransactionSubmit);
  document.getElementById('transactionCancelBtn').addEventListener('click', resetTransactionForm);
  document.getElementById('transactionTypeSelect').addEventListener('change', updateTransactionFormVisibility);
  document.getElementById('saveRecurringCheckbox').addEventListener('change', updateTransactionFormVisibility);
  document.getElementById('transactionReceiptInput').addEventListener('change', handleReceiptSelection);

  document.getElementById('searchInput').addEventListener('input', renderTransactions);
  document.getElementById('filterType').addEventListener('change', () => {
    populateFilterCategoryOptions();
    renderTransactions();
  });
  ['filterCategory', 'filterPayment', 'filterAccount', 'filterStart', 'filterEnd', 'sortTransactions'].forEach((id) => {
    document.getElementById(id).addEventListener('input', renderTransactions);
    document.getElementById(id).addEventListener('change', renderTransactions);
  });
  document.getElementById('clearFiltersBtn').addEventListener('click', clearTransactionFilters);
  document.getElementById('bulkDeleteBtn').addEventListener('click', bulkDeleteTransactions);
  document.getElementById('selectAllTransactions').addEventListener('change', toggleSelectAllTransactions);
  document.getElementById('transactionsTableBody').addEventListener('click', handleTransactionTableClick);
  document.getElementById('transactionsTableBody').addEventListener('change', handleTransactionRowCheckbox);

  document.getElementById('cashForm').addEventListener('submit', handleCashFormSubmit);
  document.getElementById('cashTypeSelect').addEventListener('change', updateCashCategoryOptions);

  document.getElementById('budgetForm').addEventListener('submit', handleBudgetSubmit);
  document.getElementById('budgetCards').addEventListener('click', handleBudgetActions);

  document.getElementById('goalForm').addEventListener('submit', handleGoalSubmit);
  document.getElementById('goalCancelBtn').addEventListener('click', resetGoalForm);
  document.getElementById('goalCards').addEventListener('click', handleGoalActions);

  document.getElementById('billForm').addEventListener('submit', handleBillSubmit);
  document.getElementById('billList').addEventListener('click', handleBillActions);

  document.getElementById('recurringForm').addEventListener('submit', handleRecurringSubmit);
  document.getElementById('recurringTypeSelect').addEventListener('change', updateRecurringFormVisibility);
  document.getElementById('recurringList').addEventListener('click', handleRecurringActions);

  document.getElementById('assetForm').addEventListener('submit', handleAssetSubmit);
  document.getElementById('loanForm').addEventListener('submit', handleLoanSubmit);
  document.getElementById('assetList').addEventListener('click', handleAssetActions);
  document.getElementById('loanList').addEventListener('click', handleLoanActions);

  document.getElementById('categoryForm').addEventListener('submit', handleCategorySubmit);
  document.getElementById('accountForm').addEventListener('submit', handleAccountSubmit);
  document.getElementById('categoryList').addEventListener('click', handleCategoryActions);
  document.getElementById('accountList').addEventListener('click', handleAccountActions);

  document.getElementById('exportCsvBtn').addEventListener('click', exportCsv);
  document.getElementById('exportXlsxBtn').addEventListener('click', exportXlsx);
  document.getElementById('exportJsonBtn').addEventListener('click', exportJsonBackup);
  document.getElementById('importCsvBtn').addEventListener('click', () => document.getElementById('csvFileInput').click());
  document.getElementById('importXlsxBtn').addEventListener('click', () => document.getElementById('xlsxFileInput').click());
  document.getElementById('restoreJsonBtn').addEventListener('click', () => document.getElementById('jsonFileInput').click());
  document.getElementById('loadDemoBtn').addEventListener('click', loadDemoData);
  document.getElementById('resetDataBtn').addEventListener('click', resetAllData);
  document.getElementById('csvFileInput').addEventListener('change', importCsv);
  document.getElementById('xlsxFileInput').addEventListener('change', importXlsx);
  document.getElementById('jsonFileInput').addEventListener('change', restoreJsonBackup);

  document.getElementById('enableNotificationsBtn').addEventListener('click', requestReminderPermission);
  document.getElementById('testNotificationBtn').addEventListener('click', sendTestReminder);
  document.getElementById('syncRemindersBtn').addEventListener('click', async () => {
    await syncReminderSchedules();
    await runReminderChecks(true);
    showToast('Bill reminder sync complete.');
  });

  document.querySelectorAll('.bottom-nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => showSection(btn.dataset.section));
  });

  document.getElementById('printReportBtn').addEventListener('click', () => window.print());

  document.getElementById('closeReceiptModal').addEventListener('click', closeReceiptModal);
  document.getElementById('receiptModal').addEventListener('click', (event) => {
    if (event.target.id === 'receiptModal') closeReceiptModal();
  });
}

function registerServiceWorker() {
  if (isNativeCapacitor()) return;
  if (!('serviceWorker' in navigator)) return;
  window.addEventListener('load', async () => {
    try {
      await navigator.serviceWorker.register('./sw.js');
      console.log('Service worker registered');
    } catch (error) {
      console.error('Service worker registration failed', error);
    }
  });
}

function setupInstallPrompt() {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    ui.deferredInstallPrompt = event;
    updateInstallButtonVisibility();
    showToast('Install option is ready. Tap Install App.', 'success');
  });

  window.addEventListener('appinstalled', () => {
    ui.deferredInstallPrompt = null;
    updateInstallButtonVisibility();
    showToast('Budget Tracker Pro installed successfully.');
  });
}

async function handleInstallApp() {
  if (!ui.deferredInstallPrompt) {
    showToast('Install prompt is not available yet. On iPhone/iPad use Share → Add to Home Screen.', 'error');
    return;
  }
  ui.deferredInstallPrompt.prompt();
  const choice = await ui.deferredInstallPrompt.userChoice;
  if (choice.outcome === 'accepted') {
    showToast('Installing Budget Tracker Pro...');
  }
  ui.deferredInstallPrompt = null;
  updateInstallButtonVisibility();
}

function updateInstallButtonVisibility() {
  const button = document.getElementById('installAppBtn');
  if (!button) return;
  const isStandalone = window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true || isNativeCapacitor();
  button.classList.toggle('hidden', isStandalone);
}

function renderReminderControls() {
  const button = document.getElementById('enableNotificationsBtn');
  if (!button) return;
  button.textContent = state.settings.remindersEnabled ? 'Reminders Enabled ✓' : 'Enable Reminders';
}

function isNativeCapacitor() {
  return Boolean(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform());
}

function getCapacitorLocalNotifications() {
  return window.Capacitor?.Plugins?.LocalNotifications || null;
}

function queueSplashDismiss() {
  const splash = document.getElementById('splashScreen');
  if (!splash) return;
  requestAnimationFrame(() => {
    setTimeout(() => splash.classList.add('hidden'), 700);
    setTimeout(() => splash.remove(), 1500);
  });
}

function deterministicId(seed) {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) hash = ((hash << 5) - hash) + seed.charCodeAt(i);
  return Math.abs(hash || 1) % 2147483000;
}

function getUpcomingReminderItems(withinDays = 30) {
  return getUpcomingBills(withinDays).map((bill) => ({
    ...bill,
    daysLeft: daysBetween(todayISO(), bill.nextDueDate),
    reminderKey: `bill:${bill.id}:${bill.nextDueDate}`,
  }));
}

async function requestReminderPermission() {
  if (isNativeCapacitor() && getCapacitorLocalNotifications()) {
    try {
      const plugin = getCapacitorLocalNotifications();
      const permission = await plugin.requestPermissions();
      const granted = permission.display === 'granted';
      state.settings.remindersEnabled = granted;
      saveState();
      if (granted) {
        await syncReminderSchedules();
        showToast('Native local reminders enabled.');
      } else {
        showToast('Notification permission was not granted.', 'error');
      }
      renderAll();
      return granted;
    } catch (error) {
      console.error(error);
      showToast('Unable to enable native reminders.', 'error');
      return false;
    }
  }

  if (!('Notification' in window)) {
    showToast('Notifications are not supported on this device/browser.', 'error');
    return false;
  }

  const permission = await Notification.requestPermission();
  const granted = permission === 'granted';
  state.settings.remindersEnabled = granted;
  saveState();
  if (granted) {
    await runReminderChecks(true);
    showToast('Browser reminders enabled.');
  } else {
    showToast('Notification permission was not granted.', 'error');
  }
  renderAll();
  return granted;
}

async function sendAppNotification(title, body, urlHash = '#bills') {
  if (isNativeCapacitor() && getCapacitorLocalNotifications()) {
    const plugin = getCapacitorLocalNotifications();
    await plugin.schedule({
      notifications: [{
        id: deterministicId(`${title}:${body}:${Date.now()}`),
        title,
        body,
        schedule: { at: new Date(Date.now() + 1000) },
        sound: 'default',
        extra: { urlHash },
      }],
    });
    return;
  }

  if ('serviceWorker' in navigator) {
    try {
      const registration = await navigator.serviceWorker.ready;
      await registration.showNotification(title, {
        body,
        icon: './icons/icon-192.png',
        badge: './icons/icon-192.png',
        data: { url: `./index.html${urlHash}` },
      });
      return;
    } catch (error) {
      console.warn('Service worker notification fallback used', error);
    }
  }

  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification(title, {
      body,
      icon: './icons/icon-192.png',
      data: { url: `./index.html${urlHash}` },
    });
  }
}

async function sendTestReminder() {
  if (!state.settings.remindersEnabled) {
    const granted = await requestReminderPermission();
    if (!granted) return;
  }
  await sendAppNotification('Budget Tracker Pro', 'This is a test reminder notification.', '#bills');
  showToast('Test reminder sent.');
}

async function clearNativeReminderSchedules(idsToClear = state.notificationLog.scheduledIds) {
  if (!isNativeCapacitor() || !getCapacitorLocalNotifications()) return;
  try {
    const plugin = getCapacitorLocalNotifications();
    const ids = ensureArray(idsToClear).map((id) => ({ id }));
    if (ids.length) await plugin.cancel({ notifications: ids });
    state.notificationLog.scheduledIds = [];
    saveState();
  } catch (error) {
    console.error('Failed to clear native reminder schedules', error);
  }
}

async function syncReminderSchedules() {
  if (!state.settings.remindersEnabled) {
    await clearNativeReminderSchedules();
    return;
  }
  if (!isNativeCapacitor() || !getCapacitorLocalNotifications()) return;

  try {
    const plugin = getCapacitorLocalNotifications();
    const permission = plugin.checkPermissions ? await plugin.checkPermissions() : { display: 'granted' };
    if (permission.display !== 'granted') return;

    await clearNativeReminderSchedules();

    const notifications = [];
    getUpcomingReminderItems(45).forEach((bill) => {
      const dueAt = parseLocalDate(bill.nextDueDate);
      dueAt.setHours(9, 0, 0, 0);
      const reminderAt = new Date(dueAt);
      reminderAt.setDate(reminderAt.getDate() - 1);

      if (reminderAt.getTime() > Date.now() + 60000) {
        notifications.push({
          id: deterministicId(`${bill.id}:before:${bill.nextDueDate}`),
          title: `Bill due tomorrow: ${bill.name}`,
          body: `${bill.name} of ${formatCurrency(bill.amount)} is due on ${formatDate(bill.nextDueDate)}.`,
          schedule: { at: reminderAt },
          sound: 'default',
          extra: { urlHash: '#bills' },
        });
      }

      if (dueAt.getTime() > Date.now() + 60000) {
        notifications.push({
          id: deterministicId(`${bill.id}:due:${bill.nextDueDate}`),
          title: `Bill due today: ${bill.name}`,
          body: `${bill.name} of ${formatCurrency(bill.amount)} is due today.`,
          schedule: { at: dueAt },
          sound: 'default',
          extra: { urlHash: '#bills' },
        });
      }
    });

    if (notifications.length) {
      await plugin.schedule({ notifications });
      state.notificationLog.scheduledIds = notifications.map((item) => item.id);
      saveState();
    }
  } catch (error) {
    console.error('Failed to sync local reminders', error);
  }
}

async function runReminderChecks(includeMonthlySummary = false) {
  if (isNativeCapacitor()) return;
  if (!state.settings.remindersEnabled) return;
  if (!('Notification' in window) || Notification.permission !== 'granted') return;

  const dueSoon = getUpcomingReminderItems(3).filter((bill) => bill.daysLeft <= 1);
  const activeKeys = new Set(dueSoon.map((bill) => bill.reminderKey));
  state.notificationLog.shownKeys = ensureArray(state.notificationLog.shownKeys).filter((key) => activeKeys.has(key));

  for (const bill of dueSoon) {
    if (state.notificationLog.shownKeys.includes(bill.reminderKey)) continue;
    const title = bill.daysLeft < 0 ? `Overdue bill: ${bill.name}` : bill.daysLeft === 0 ? `Bill due today: ${bill.name}` : `Bill due tomorrow: ${bill.name}`;
    const body = `${bill.name} of ${formatCurrency(bill.amount)} ${bill.daysLeft < 0 ? 'is overdue' : `is due on ${formatDate(bill.nextDueDate)}`}.`;
    await sendAppNotification(title, body, '#bills');
    state.notificationLog.shownKeys.push(bill.reminderKey);
  }

  if (includeMonthlySummary) {
    const currentMonth = todayISO().slice(0, 7);
    if (state.notificationLog.lastMonthlySummaryMonth !== currentMonth) {
      const tx = getTransactionsByMonth(currentMonth);
      if (tx.length) {
        const income = sumTransactions(tx, 'income');
        const expense = sumTransactions(tx, 'expense');
        await sendAppNotification('Monthly Summary', `This month: Income ${formatCurrency(income)}, Expense ${formatCurrency(expense)}.`, '#reports');
      }
      state.notificationLog.lastMonthlySummaryMonth = currentMonth;
    }
  }

  saveState();
}

function startReminderEngine() {
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      runReminderChecks(true);
      syncReminderSchedules();
    }
  });

  window.addEventListener('focus', () => {
    runReminderChecks(true);
    syncReminderSchedules();
  });

  setTimeout(() => runReminderChecks(true), 1800);
  setInterval(() => {
    if (!document.hidden) runReminderChecks(false);
  }, 60 * 1000);
}

function setDefaultDates() {
  const today = todayISO();
  document.querySelector('[name="date"]').value ||= today;
  document.querySelector('#cashForm [name="date"]').value ||= today;
  document.querySelector('#goalForm [name="targetDate"]').value ||= addMonths(today, 6);
  document.querySelector('#billForm [name="dueDate"]').value ||= today;
  document.querySelector('#recurringForm [name="nextDate"]').value ||= today;
  document.querySelector('#loanForm [name="dueDate"]').value ||= addMonths(today, 1);
  document.querySelector('#budgetForm [name="month"]').value ||= today.slice(0, 7);
}

function toggleTheme() {
  state.settings.theme = state.settings.theme === 'dark' ? 'light' : 'dark';
  saveState();
  applyTheme();
  renderAll();
}

function applyTheme() {
  const isLight = state.settings.theme === 'light';
  document.body.classList.toggle('light', isLight);
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  if (themeMeta) themeMeta.setAttribute('content', isLight ? '#2563eb' : '#0f172a');
}

function showSection(section) {
  ui.activeSection = section;
  const newHash = `#${section}`;
  if (window.location.hash !== newHash) {
    history.replaceState(null, '', newHash);
  }
  renderSectionNav();
}

function handleHashNavigation() {
  ui.activeSection = getSectionFromHash();
  renderSectionNav();
}

function getSectionFromHash() {
  const fromHash = (window.location.hash || '').replace('#', '').trim();
  const validSections = new Set(['dashboard', 'transactions', 'cashbook', 'budgets', 'goals', 'bills', 'assets', 'reports', 'settings']);
  return validSections.has(fromHash) ? fromHash : 'dashboard';
}

function renderSectionNav() {
  document.querySelectorAll('.nav-tab, .bottom-nav-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.section === ui.activeSection);
  });
  document.querySelectorAll('.section').forEach((section) => {
    section.classList.toggle('active', section.id === `section-${ui.activeSection}`);
  });
}

function renderSelectOptions() {
  const transactionType = document.getElementById('transactionTypeSelect').value;
  populateCategorySelect(document.getElementById('transactionCategorySelect'), transactionType);
  populateAccountSelect(document.getElementById('transactionAccountSelect'));
  populateAccountSelect(document.getElementById('transactionToAccountSelect'));
  populateCategorySelect(document.getElementById('cashCategorySelect'), document.getElementById('cashTypeSelect').value);
  populateBudgetCategoryOptions();
  populateCategorySelect(document.getElementById('recurringCategorySelect'), document.getElementById('recurringTypeSelect').value);
  populateAccountSelect(document.getElementById('recurringAccountSelect'));
  populateAccountSelect(document.getElementById('recurringToAccountSelect'));
  populateFilterCategoryOptions();
  populateFilterAccountOptions();
  updateTransactionFormVisibility();
  updateRecurringFormVisibility();
}

function populateCategorySelect(select, type, includeBlank = true) {
  if (!select) return;
  const currentValue = select.value;
  const categories = type === 'transfer'
    ? []
    : state.categories.filter((category) => category.type === type);
  select.innerHTML = '';
  if (includeBlank) {
    const blank = document.createElement('option');
    blank.value = '';
    blank.textContent = type === 'transfer' ? 'Not required' : 'Select category';
    select.appendChild(blank);
  }
  categories.forEach((category) => {
    const option = document.createElement('option');
    option.value = category.id;
    option.textContent = `${category.icon || '•'} ${category.name}`;
    select.appendChild(option);
  });
  if (Array.from(select.options).some((option) => option.value === currentValue)) {
    select.value = currentValue;
  }
}

function populateAccountSelect(select, includeBlank = false) {
  if (!select) return;
  const currentValue = select.value;
  select.innerHTML = '';
  if (includeBlank) {
    const blank = document.createElement('option');
    blank.value = '';
    blank.textContent = 'Select account';
    select.appendChild(blank);
  }
  state.accounts.forEach((account) => {
    const option = document.createElement('option');
    option.value = account.id;
    option.textContent = account.name;
    select.appendChild(option);
  });
  if (Array.from(select.options).some((option) => option.value === currentValue)) {
    select.value = currentValue;
  }
}

function populateBudgetCategoryOptions() {
  const select = document.getElementById('budgetCategorySelect');
  const currentValue = select.value;
  select.innerHTML = '<option value="__overall__">Overall Monthly Budget</option>';
  state.categories.filter((category) => category.type === 'expense').forEach((category) => {
    const option = document.createElement('option');
    option.value = category.id;
    option.textContent = `${category.icon || '•'} ${category.name}`;
    select.appendChild(option);
  });
  if (Array.from(select.options).some((option) => option.value === currentValue)) {
    select.value = currentValue;
  }
}

function populateFilterCategoryOptions() {
  const select = document.getElementById('filterCategory');
  const filterType = document.getElementById('filterType').value;
  const currentValue = select.value;
  select.innerHTML = '<option value="">All</option>';
  state.categories
    .filter((category) => !filterType || filterType === 'transfer' ? true : category.type === filterType)
    .forEach((category) => {
      const option = document.createElement('option');
      option.value = category.id;
      option.textContent = `${category.icon || '•'} ${category.name}`;
      select.appendChild(option);
    });
  if (Array.from(select.options).some((option) => option.value === currentValue)) select.value = currentValue;
}

function populateFilterAccountOptions() {
  const select = document.getElementById('filterAccount');
  const currentValue = select.value;
  select.innerHTML = '<option value="">All</option>';
  state.accounts.forEach((account) => {
    const option = document.createElement('option');
    option.value = account.id;
    option.textContent = account.name;
    select.appendChild(option);
  });
  if (Array.from(select.options).some((option) => option.value === currentValue)) select.value = currentValue;
}

function updateTransactionFormVisibility() {
  const type = document.getElementById('transactionTypeSelect').value;
  const saveRecurring = document.getElementById('saveRecurringCheckbox').checked;
  const toAccountField = document.getElementById('toAccountField');
  const recurringField = document.getElementById('recurringFrequencyField');
  toAccountField.classList.toggle('hidden-field', type !== 'transfer');
  recurringField.classList.toggle('hidden-field', !saveRecurring);
  document.getElementById('transactionPaymentMethod').disabled = type === 'transfer';
  populateCategorySelect(document.getElementById('transactionCategorySelect'), type);
}

function updateRecurringFormVisibility() {
  const type = document.getElementById('recurringTypeSelect').value;
  document.getElementById('recurringToAccountField').classList.toggle('hidden-field', type !== 'transfer');
  populateCategorySelect(document.getElementById('recurringCategorySelect'), type);
}

function updateCashCategoryOptions() {
  populateCategorySelect(document.getElementById('cashCategorySelect'), document.getElementById('cashTypeSelect').value);
}

async function handleReceiptSelection(event) {
  const file = event.target.files?.[0];
  if (!file) {
    ui.editingReceipt = null;
    return;
  }
  ui.editingReceipt = await fileToDataUrl(file);
  showToast('Receipt attached to transaction draft.');
}

function handleTransactionSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const formData = new FormData(form);
  const type = formData.get('type');
  const amount = Number(formData.get('amount'));
  const date = formData.get('date');
  if (!amount || !date) {
    showToast('Please fill amount and date.', 'error');
    return;
  }

  const transaction = {
    id: formData.get('transactionId') || uid(),
    type,
    title: String(formData.get('title') || '').trim(),
    amount,
    categoryId: type === 'transfer' ? '' : String(formData.get('categoryId') || ''),
    accountId: String(formData.get('accountId') || ''),
    toAccountId: type === 'transfer' ? String(formData.get('toAccountId') || '') : '',
    paymentMethod: type === 'transfer' ? 'Transfer' : String(formData.get('paymentMethod') || 'Cash'),
    date,
    tags: String(formData.get('tags') || '').trim(),
    notes: String(formData.get('notes') || '').trim(),
    receiptData: ui.editingReceipt,
    createdAt: new Date().toISOString(),
  };

  if (!transaction.title) {
    showToast('Please enter a transaction title.', 'error');
    return;
  }
  if (!transaction.accountId) {
    showToast('Please select an account.', 'error');
    return;
  }
  if (type === 'transfer' && (!transaction.toAccountId || transaction.toAccountId === transaction.accountId)) {
    showToast('Please choose a different destination account for transfer.', 'error');
    return;
  }

  const existingIndex = state.transactions.findIndex((item) => item.id === transaction.id);
  if (existingIndex >= 0) {
    const previous = state.transactions[existingIndex];
    state.transactions[existingIndex] = {
      ...previous,
      ...transaction,
      receiptData: ui.editingReceipt || previous.receiptData || null,
      updatedAt: new Date().toISOString(),
    };
    showToast('Transaction updated.');
  } else {
    state.transactions.unshift(transaction);
    showToast('Transaction saved.');
  }

  if (formData.get('saveRecurring')) {
    state.recurring.unshift({
      id: uid(),
      title: transaction.title,
      type: transaction.type,
      amount: transaction.amount,
      categoryId: transaction.categoryId,
      accountId: transaction.accountId,
      toAccountId: transaction.toAccountId,
      paymentMethod: transaction.paymentMethod,
      notes: transaction.notes,
      tags: transaction.tags,
      nextDate: transaction.date,
      frequency: String(formData.get('frequency') || 'monthly'),
    });
    showToast('Recurring template created.');
  }

  saveState();
  resetTransactionForm();
  renderAll();
}

function resetTransactionForm() {
  const form = document.getElementById('transactionForm');
  form.reset();
  form.elements.namedItem('transactionId').value = '';
  ui.editingReceipt = null;
  document.getElementById('transactionCancelBtn').classList.add('hidden');
  document.querySelector('#transactionForm [name="date"]').value = todayISO();
  document.getElementById('transactionTypeSelect').value = 'expense';
  document.getElementById('saveRecurringCheckbox').checked = false;
  updateTransactionFormVisibility();
}

function clearTransactionFilters() {
  ['searchInput', 'filterType', 'filterCategory', 'filterPayment', 'filterAccount', 'filterStart', 'filterEnd', 'sortTransactions'].forEach((id) => {
    const element = document.getElementById(id);
    if (!element) return;
    if (element.tagName === 'SELECT') {
      element.selectedIndex = 0;
    } else {
      element.value = '';
    }
  });
  document.getElementById('sortTransactions').value = 'date-desc';
  ui.selectedTransactions.clear();
  renderTransactions();
}

function getFilteredTransactions() {
  const search = document.getElementById('searchInput').value.trim().toLowerCase();
  const filterType = document.getElementById('filterType').value;
  const filterCategory = document.getElementById('filterCategory').value;
  const filterPayment = document.getElementById('filterPayment').value;
  const filterAccount = document.getElementById('filterAccount').value;
  const filterStart = document.getElementById('filterStart').value;
  const filterEnd = document.getElementById('filterEnd').value;
  const sort = document.getElementById('sortTransactions').value;

  const filtered = state.transactions.filter((transaction) => {
    const haystack = `${transaction.title} ${transaction.notes || ''} ${transaction.tags || ''}`.toLowerCase();
    const matchesSearch = !search || haystack.includes(search);
    const matchesType = !filterType || transaction.type === filterType;
    const matchesCategory = !filterCategory || transaction.categoryId === filterCategory;
    const matchesPayment = !filterPayment || transaction.paymentMethod === filterPayment;
    const matchesAccount = !filterAccount || transaction.accountId === filterAccount || transaction.toAccountId === filterAccount;
    const matchesStart = !filterStart || transaction.date >= filterStart;
    const matchesEnd = !filterEnd || transaction.date <= filterEnd;
    return matchesSearch && matchesType && matchesCategory && matchesPayment && matchesAccount && matchesStart && matchesEnd;
  });

  filtered.sort((a, b) => {
    switch (sort) {
      case 'date-asc': return a.date.localeCompare(b.date);
      case 'amount-desc': return b.amount - a.amount;
      case 'amount-asc': return a.amount - b.amount;
      default: return b.date.localeCompare(a.date);
    }
  });

  return filtered;
}

function renderTransactions() {
  const tbody = document.getElementById('transactionsTableBody');
  const transactions = getFilteredTransactions();
  tbody.innerHTML = '';

  if (!transactions.length) {
    tbody.innerHTML = `<tr><td colspan="9" class="empty-state">No transactions match your current filters.</td></tr>`;
    document.getElementById('selectAllTransactions').checked = false;
    return;
  }

  transactions.forEach((transaction) => {
    const category = findCategory(transaction.categoryId);
    const account = findAccount(transaction.accountId);
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><input type="checkbox" data-id="${transaction.id}" ${ui.selectedTransactions.has(transaction.id) ? 'checked' : ''}></td>
      <td>${formatDate(transaction.date)}</td>
      <td>
        <div><strong>${escapeHtml(transaction.title)}</strong></div>
        <div class="mini-meta">
          ${transaction.tags ? `<span>#${escapeHtml(transaction.tags.replace(/,/g, ' #'))}</span>` : ''}
          ${transaction.receiptData ? '<span>📎 Receipt</span>' : ''}
        </div>
      </td>
      <td><span class="pill">${capitalize(transaction.type)}</span></td>
      <td>${category ? renderCategoryInline(category) : '<span class="list-muted">—</span>'}</td>
      <td>${account ? escapeHtml(account.name) : '<span class="list-muted">—</span>'}</td>
      <td>${escapeHtml(transaction.paymentMethod || '—')}</td>
      <td class="amount-${transaction.type}">${formatSignedAmount(transaction)}</td>
      <td>
        <div class="toolbar-inline">
          <button class="secondary-btn" data-action="edit-transaction" data-id="${transaction.id}" type="button">Edit</button>
          <button class="secondary-btn" data-action="duplicate-transaction" data-id="${transaction.id}" type="button">Duplicate</button>
          ${transaction.receiptData ? `<button class="secondary-btn" data-action="view-receipt" data-id="${transaction.id}" type="button">Receipt</button>` : ''}
          <button class="danger-btn" data-action="delete-transaction" data-id="${transaction.id}" type="button">Delete</button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });

  const allVisibleSelected = transactions.every((transaction) => ui.selectedTransactions.has(transaction.id));
  document.getElementById('selectAllTransactions').checked = allVisibleSelected;
}

function handleTransactionTableClick(event) {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const transactionId = button.dataset.id;
  const transaction = state.transactions.find((item) => item.id === transactionId);
  if (!transaction) return;

  const action = button.dataset.action;
  if (action === 'edit-transaction') {
    populateTransactionForm(transaction);
  } else if (action === 'duplicate-transaction') {
    state.transactions.unshift({
      ...structuredClone(transaction),
      id: uid(),
      date: todayISO(),
      createdAt: new Date().toISOString(),
    });
    saveState();
    renderAll();
    showToast('Transaction duplicated.');
  } else if (action === 'delete-transaction') {
    if (!confirm(`Delete transaction "${transaction.title}"?`)) return;
    state.transactions = state.transactions.filter((item) => item.id !== transactionId);
    ui.selectedTransactions.delete(transactionId);
    saveState();
    renderAll();
    showToast('Transaction deleted.');
  } else if (action === 'view-receipt') {
    openReceiptModal(transaction.receiptData);
  }
}

function handleTransactionRowCheckbox(event) {
  const checkbox = event.target.closest('input[type="checkbox"][data-id]');
  if (!checkbox) return;
  if (checkbox.checked) ui.selectedTransactions.add(checkbox.dataset.id);
  else ui.selectedTransactions.delete(checkbox.dataset.id);
}

function toggleSelectAllTransactions(event) {
  const checked = event.target.checked;
  getFilteredTransactions().forEach((transaction) => {
    if (checked) ui.selectedTransactions.add(transaction.id);
    else ui.selectedTransactions.delete(transaction.id);
  });
  renderTransactions();
}

function bulkDeleteTransactions() {
  if (!ui.selectedTransactions.size) {
    showToast('Select transactions first.', 'error');
    return;
  }
  if (!confirm(`Delete ${ui.selectedTransactions.size} selected transaction(s)?`)) return;
  state.transactions = state.transactions.filter((transaction) => !ui.selectedTransactions.has(transaction.id));
  ui.selectedTransactions.clear();
  saveState();
  renderAll();
  showToast('Selected transactions deleted.');
}

function populateTransactionForm(transaction) {
  const form = document.getElementById('transactionForm');
  form.elements.namedItem('transactionId').value = transaction.id;
  form.elements.namedItem('type').value = transaction.type;
  updateTransactionFormVisibility();
  form.elements.namedItem('title').value = transaction.title;
  form.elements.namedItem('amount').value = transaction.amount;
  form.elements.namedItem('categoryId').value = transaction.categoryId || '';
  form.elements.namedItem('accountId').value = transaction.accountId || '';
  form.elements.namedItem('toAccountId').value = transaction.toAccountId || '';
  form.elements.namedItem('paymentMethod').value = DEFAULT_PAYMENT_METHODS.includes(transaction.paymentMethod) ? transaction.paymentMethod : 'Cash';
  form.elements.namedItem('date').value = transaction.date;
  form.elements.namedItem('tags').value = transaction.tags || '';
  form.elements.namedItem('notes').value = transaction.notes || '';
  ui.editingReceipt = transaction.receiptData || null;
  document.getElementById('transactionCancelBtn').classList.remove('hidden');
  showSection('transactions');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function handleCashFormSubmit(event) {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const cashAccount = state.accounts.find((account) => account.type === 'cash') || state.accounts[0];
  const transaction = {
    id: uid(),
    type: String(formData.get('type')),
    title: String(formData.get('title') || '').trim(),
    amount: Number(formData.get('amount') || 0),
    categoryId: String(formData.get('categoryId') || ''),
    accountId: cashAccount.id,
    toAccountId: '',
    paymentMethod: 'Cash',
    date: String(formData.get('date') || todayISO()),
    tags: 'cash-entry',
    notes: String(formData.get('notes') || '').trim(),
    receiptData: null,
    createdAt: new Date().toISOString(),
  };
  if (!transaction.title || !transaction.amount) {
    showToast('Please enter title and amount for the cash entry.', 'error');
    return;
  }
  state.transactions.unshift(transaction);
  saveState();
  event.currentTarget.reset();
  document.querySelector('#cashForm [name="date"]').value = todayISO();
  updateCashCategoryOptions();
  renderAll();
  showToast('Cash transaction added.');
}

function renderCashBook() {
  const cashTransactions = state.transactions
    .filter((transaction) => transaction.paymentMethod === 'Cash' || findAccount(transaction.accountId)?.type === 'cash')
    .sort((a, b) => b.date.localeCompare(a.date));

  const cashIncome = sumTransactions(cashTransactions, 'income');
  const cashExpense = sumTransactions(cashTransactions, 'expense');
  const cashBalance = computeAccountBalance((state.accounts.find((account) => account.type === 'cash') || {}).id);

  document.getElementById('cashSummaryCards').innerHTML = [
    statCard('Cash Balance', formatCurrency(cashBalance), 'Wallet balance based on cash transactions'),
    statCard('Cash In', formatCurrency(cashIncome), 'All cash income recorded'),
    statCard('Cash Out', formatCurrency(cashExpense), 'All cash expenses recorded'),
    statCard('Net Cash', formatCurrency(cashIncome - cashExpense), 'Cash surplus / deficit'),
  ].join('');

  const tbody = document.getElementById('cashTableBody');
  if (!cashTransactions.length) {
    tbody.innerHTML = `<tr><td colspan="5" class="empty-state">No cash transactions recorded yet.</td></tr>`;
    return;
  }

  tbody.innerHTML = cashTransactions.slice(0, 30).map((transaction) => {
    const category = findCategory(transaction.categoryId);
    return `
      <tr>
        <td>${formatDate(transaction.date)}</td>
        <td>${escapeHtml(transaction.title)}</td>
        <td><span class="pill">${capitalize(transaction.type)}</span></td>
        <td>${category ? renderCategoryInline(category) : '—'}</td>
        <td class="amount-${transaction.type}">${formatSignedAmount(transaction)}</td>
      </tr>
    `;
  }).join('');
}

function handleBudgetSubmit(event) {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const month = String(formData.get('month'));
  const categoryId = String(formData.get('categoryId'));
  const limit = Number(formData.get('limit') || 0);
  if (!month || !limit) {
    showToast('Please fill the month and budget limit.', 'error');
    return;
  }
  const existing = state.budgets.find((budget) => budget.month === month && budget.categoryId === categoryId);
  if (existing) {
    existing.limit = limit;
    showToast('Budget updated.');
  } else {
    state.budgets.unshift({ id: uid(), month, categoryId, limit });
    showToast('Budget saved.');
  }
  saveState();
  event.currentTarget.reset();
  document.querySelector('#budgetForm [name="month"]').value = todayISO().slice(0, 7);
  renderAll();
}

function handleBudgetActions(event) {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const budgetId = button.dataset.id;
  if (button.dataset.action === 'delete-budget') {
    state.budgets = state.budgets.filter((budget) => budget.id !== budgetId);
    saveState();
    renderAll();
    showToast('Budget deleted.');
  }
}

function renderBudgets() {
  const currentMonth = todayISO().slice(0, 7);
  const budgetCards = document.getElementById('budgetCards');
  if (!state.budgets.length) {
    budgetCards.innerHTML = `<div class="card empty-state">No budgets yet. Add an overall or category-wise monthly budget to start tracking progress.</div>`;
    return;
  }

  budgetCards.innerHTML = state.budgets
    .sort((a, b) => b.month.localeCompare(a.month))
    .map((budget) => {
      const spent = calculateBudgetSpent(budget.month, budget.categoryId);
      const remaining = budget.limit - spent;
      const percent = budget.limit ? Math.min((spent / budget.limit) * 100, 100) : 0;
      const category = budget.categoryId === '__overall__' ? { name: 'Overall Monthly Budget', icon: '📅', color: '#60a5fa' } : findCategory(budget.categoryId);
      const overspent = remaining < 0;
      return `
        <div class="card budget-card">
          <div class="section-header">
            <div>
              <div class="pill">${renderCategoryInline(category || { name: 'Unknown', icon: '❔', color: '#64748b' })}</div>
              <div class="small-label">${budget.month}${budget.month === currentMonth ? ' • Current month' : ''}</div>
            </div>
            <button class="danger-btn" data-action="delete-budget" data-id="${budget.id}" type="button">Delete</button>
          </div>
          <div class="progress"><span style="width:${Math.min(percent, 100)}%"></span></div>
          <div class="mini-meta">
            <span>Budget: ${formatCurrency(budget.limit)}</span>
            <span>Spent: ${formatCurrency(spent)}</span>
            <span>${overspent ? 'Overspent' : 'Remaining'}: ${formatCurrency(Math.abs(remaining))}</span>
          </div>
          ${overspent ? '<div class="alert-card danger">Overspending alert: spending crossed the budget limit.</div>' : ''}
        </div>
      `;
    }).join('');
}

function handleGoalSubmit(event) {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const goal = {
    id: formData.get('goalId') || uid(),
    name: String(formData.get('name') || '').trim(),
    target: Number(formData.get('target') || 0),
    current: Number(formData.get('current') || 0),
    targetDate: String(formData.get('targetDate') || ''),
    color: String(formData.get('color') || '#60a5fa'),
  };
  if (!goal.name || !goal.target) {
    showToast('Please fill goal name and target amount.', 'error');
    return;
  }
  const existingIndex = state.goals.findIndex((item) => item.id === goal.id);
  if (existingIndex >= 0) {
    state.goals[existingIndex] = goal;
    showToast('Goal updated.');
  } else {
    state.goals.unshift(goal);
    showToast('Goal saved.');
  }
  saveState();
  resetGoalForm();
  renderAll();
}

function resetGoalForm() {
  const form = document.getElementById('goalForm');
  form.reset();
  form.elements.namedItem('goalId').value = '';
  form.elements.namedItem('color').value = '#60a5fa';
  form.elements.namedItem('targetDate').value = addMonths(todayISO(), 6);
  document.getElementById('goalCancelBtn').classList.add('hidden');
}

function handleGoalActions(event) {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const goal = state.goals.find((item) => item.id === button.dataset.id);
  if (!goal) return;
  if (button.dataset.action === 'edit-goal') {
    const form = document.getElementById('goalForm');
    form.elements.namedItem('goalId').value = goal.id;
    form.elements.namedItem('name').value = goal.name;
    form.elements.namedItem('target').value = goal.target;
    form.elements.namedItem('current').value = goal.current;
    form.elements.namedItem('targetDate').value = goal.targetDate;
    form.elements.namedItem('color').value = goal.color || '#60a5fa';
    document.getElementById('goalCancelBtn').classList.remove('hidden');
    showSection('goals');
  } else if (button.dataset.action === 'delete-goal') {
    state.goals = state.goals.filter((item) => item.id !== goal.id);
    saveState();
    renderAll();
    showToast('Goal deleted.');
  }
}

function renderGoals() {
  const container = document.getElementById('goalCards');
  if (!state.goals.length) {
    container.innerHTML = `<div class="card empty-state">No savings goals yet. Add an emergency fund, vacation, or retirement goal.</div>`;
    return;
  }
  container.innerHTML = state.goals.map((goal) => {
    const percent = goal.target ? Math.min((goal.current / goal.target) * 100, 100) : 0;
    return `
      <div class="card goal-card">
        <div class="section-header">
          <div>
            <h3>${escapeHtml(goal.name)}</h3>
            <div class="small-label">Target date: ${goal.targetDate ? formatDate(goal.targetDate) : 'Not set'}</div>
          </div>
          <div class="list-item-actions">
            <button class="secondary-btn" data-action="edit-goal" data-id="${goal.id}" type="button">Edit</button>
            <button class="danger-btn" data-action="delete-goal" data-id="${goal.id}" type="button">Delete</button>
          </div>
        </div>
        <div class="progress"><span style="width:${percent}%; background: linear-gradient(90deg, ${goal.color}, #34d399);"></span></div>
        <div class="mini-meta">
          <span>Current: ${formatCurrency(goal.current)}</span>
          <span>Target: ${formatCurrency(goal.target)}</span>
          <span>${percent.toFixed(1)}% completed</span>
        </div>
      </div>
    `;
  }).join('');
}

function handleBillSubmit(event) {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const bill = {
    id: uid(),
    name: String(formData.get('name') || '').trim(),
    amount: Number(formData.get('amount') || 0),
    dueDate: String(formData.get('dueDate') || ''),
    frequency: String(formData.get('frequency') || 'none'),
  };
  if (!bill.name || !bill.amount || !bill.dueDate) {
    showToast('Please fill bill name, amount, and due date.', 'error');
    return;
  }
  state.bills.unshift(bill);
  saveState();
  syncReminderSchedules();
  event.currentTarget.reset();
  document.querySelector('#billForm [name="dueDate"]').value = todayISO();
  renderAll();
  showToast('Bill reminder saved.');
}

function handleBillActions(event) {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  if (button.dataset.action === 'delete-bill') {
    state.bills = state.bills.filter((bill) => bill.id !== button.dataset.id);
    saveState();
    syncReminderSchedules();
    renderAll();
    showToast('Bill deleted.');
  }
}

function renderBills() {
  const billList = document.getElementById('billList');
  if (!state.bills.length) {
    billList.innerHTML = `<div class="empty-state">No bill reminders yet.</div>`;
  } else {
    const upcoming = getUpcomingBills(30);
    billList.innerHTML = upcoming.length ? upcoming.map((bill) => {
      const daysLeft = daysBetween(todayISO(), bill.nextDueDate);
      return `
        <div class="list-item">
          <div class="list-item-main">
            <strong>${escapeHtml(bill.name)}</strong>
            <div class="mini-meta">
              <span>${formatCurrency(bill.amount)}</span>
              <span>Due ${formatDate(bill.nextDueDate)}</span>
              <span>${daysLeft < 0 ? 'Overdue' : `${daysLeft} day(s) left`}</span>
              <span>${bill.frequency === 'none' ? 'One-time' : capitalize(bill.frequency)}</span>
            </div>
          </div>
          <div class="list-item-actions">
            <button class="danger-btn" data-action="delete-bill" data-id="${bill.id}" type="button">Delete</button>
          </div>
        </div>
      `;
    }).join('') : '<div class="empty-state">No bills due in the next 30 days.</div>';
  }

  const recurringList = document.getElementById('recurringList');
  if (!state.recurring.length) {
    recurringList.innerHTML = `<div class="empty-state">No recurring templates yet.</div>`;
  } else {
    recurringList.innerHTML = state.recurring.map((item) => {
      const category = findCategory(item.categoryId);
      const account = findAccount(item.accountId);
      return `
        <div class="list-item">
          <div class="list-item-main">
            <strong>${escapeHtml(item.title)}</strong>
            <div class="mini-meta">
              <span>${capitalize(item.type)}</span>
              <span>${formatCurrency(item.amount)}</span>
              <span>${category ? escapeHtml(category.name) : 'No category'}</span>
              <span>${account ? escapeHtml(account.name) : 'No account'}</span>
              <span>Next: ${formatDate(item.nextDate)}</span>
              <span>${capitalize(item.frequency)}</span>
            </div>
          </div>
          <div class="list-item-actions">
            <button class="secondary-btn" data-action="run-recurring-now" data-id="${item.id}" type="button">Run Now</button>
            <button class="danger-btn" data-action="delete-recurring" data-id="${item.id}" type="button">Delete</button>
          </div>
        </div>
      `;
    }).join('');
  }
}

function handleRecurringSubmit(event) {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const type = String(formData.get('type') || 'expense');
  const recurring = {
    id: uid(),
    title: String(formData.get('title') || '').trim(),
    type,
    amount: Number(formData.get('amount') || 0),
    categoryId: type === 'transfer' ? '' : String(formData.get('categoryId') || ''),
    accountId: String(formData.get('accountId') || ''),
    toAccountId: type === 'transfer' ? String(formData.get('toAccountId') || '') : '',
    paymentMethod: type === 'transfer' ? 'Transfer' : String(formData.get('paymentMethod') || 'Cash'),
    nextDate: String(formData.get('nextDate') || todayISO()),
    frequency: String(formData.get('frequency') || 'monthly'),
    notes: '',
    tags: '',
  };
  if (!recurring.title || !recurring.amount || !recurring.accountId) {
    showToast('Please fill title, amount, and account for recurring entry.', 'error');
    return;
  }
  if (type === 'transfer' && (!recurring.toAccountId || recurring.toAccountId === recurring.accountId)) {
    showToast('Pick a different transfer destination account.', 'error');
    return;
  }
  state.recurring.unshift(recurring);
  saveState();
  event.currentTarget.reset();
  document.querySelector('#recurringForm [name="nextDate"]').value = todayISO();
  updateRecurringFormVisibility();
  renderAll();
  showToast('Recurring template saved.');
}

function handleRecurringActions(event) {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const recurring = state.recurring.find((item) => item.id === button.dataset.id);
  if (!recurring) return;
  if (button.dataset.action === 'delete-recurring') {
    state.recurring = state.recurring.filter((item) => item.id !== recurring.id);
    saveState();
    renderAll();
    showToast('Recurring template deleted.');
  } else if (button.dataset.action === 'run-recurring-now') {
    createTransactionFromRecurring(recurring, todayISO(), false);
    recurring.nextDate = advanceDate(todayISO(), recurring.frequency);
    saveState();
    renderAll();
    showToast('Recurring transaction created.');
  }
}

function processRecurringTransactions() {
  const today = todayISO();
  let hasChanges = false;
  state.recurring.forEach((item) => {
    let guard = 0;
    while (item.nextDate && item.nextDate <= today && guard < 60) {
      const exists = state.transactions.some((transaction) => transaction.recurringSourceId === item.id && transaction.date === item.nextDate);
      if (!exists) {
        createTransactionFromRecurring(item, item.nextDate, true);
        hasChanges = true;
      }
      item.nextDate = advanceDate(item.nextDate, item.frequency);
      hasChanges = true;
      guard += 1;
    }
  });
  if (hasChanges) saveState();
}

function createTransactionFromRecurring(item, date, autoGenerated) {
  state.transactions.unshift({
    id: uid(),
    type: item.type,
    title: item.title,
    amount: item.amount,
    categoryId: item.categoryId || '',
    accountId: item.accountId,
    toAccountId: item.toAccountId || '',
    paymentMethod: item.paymentMethod,
    date,
    tags: item.tags || '',
    notes: item.notes || '',
    receiptData: null,
    recurringSourceId: item.id,
    autoGenerated,
    createdAt: new Date().toISOString(),
  });
}

function handleAssetSubmit(event) {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const asset = {
    id: uid(),
    name: String(formData.get('name') || '').trim(),
    type: String(formData.get('type') || 'Stocks'),
    investedAmount: Number(formData.get('investedAmount') || 0),
    currentValue: Number(formData.get('currentValue') || 0),
  };
  if (!asset.name || !asset.investedAmount) {
    showToast('Please fill asset name and invested amount.', 'error');
    return;
  }
  state.assets.unshift(asset);
  saveState();
  event.currentTarget.reset();
  renderAll();
  showToast('Investment saved.');
}

function handleLoanSubmit(event) {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const loan = {
    id: uid(),
    name: String(formData.get('name') || '').trim(),
    type: String(formData.get('type') || 'Personal Loan'),
    emiAmount: Number(formData.get('emiAmount') || 0),
    dueDate: String(formData.get('dueDate') || todayISO()),
    remainingBalance: Number(formData.get('remainingBalance') || 0),
    interestPaid: Number(formData.get('interestPaid') || 0),
  };
  if (!loan.name || !loan.emiAmount) {
    showToast('Please fill loan name and EMI amount.', 'error');
    return;
  }
  state.loans.unshift(loan);
  saveState();
  event.currentTarget.reset();
  document.querySelector('#loanForm [name="dueDate"]').value = addMonths(todayISO(), 1);
  renderAll();
  showToast('Loan saved.');
}

function handleAssetActions(event) {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  if (button.dataset.action === 'delete-asset') {
    state.assets = state.assets.filter((asset) => asset.id !== button.dataset.id);
    saveState();
    renderAll();
    showToast('Asset deleted.');
  }
}

function handleLoanActions(event) {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  if (button.dataset.action === 'delete-loan') {
    state.loans = state.loans.filter((loan) => loan.id !== button.dataset.id);
    saveState();
    renderAll();
    showToast('Loan deleted.');
  }
}

function renderAssetsAndLoans() {
  const assetList = document.getElementById('assetList');
  assetList.innerHTML = state.assets.length ? state.assets.map((asset) => {
    const profit = asset.currentValue - asset.investedAmount;
    return `
      <div class="list-item">
        <div class="list-item-main">
          <strong>${escapeHtml(asset.name)}</strong>
          <div class="mini-meta">
            <span>${escapeHtml(asset.type)}</span>
            <span>Invested: ${formatCurrency(asset.investedAmount)}</span>
            <span>Current: ${formatCurrency(asset.currentValue)}</span>
            <span class="${profit >= 0 ? 'amount-income' : 'amount-expense'}">P/L: ${formatCurrency(profit)}</span>
          </div>
        </div>
        <div class="list-item-actions">
          <button class="danger-btn" data-action="delete-asset" data-id="${asset.id}" type="button">Delete</button>
        </div>
      </div>
    `;
  }).join('') : '<div class="empty-state">No investment entries yet.</div>';

  const loanList = document.getElementById('loanList');
  loanList.innerHTML = state.loans.length ? state.loans.map((loan) => `
      <div class="list-item">
        <div class="list-item-main">
          <strong>${escapeHtml(loan.name)}</strong>
          <div class="mini-meta">
            <span>${escapeHtml(loan.type)}</span>
            <span>EMI: ${formatCurrency(loan.emiAmount)}</span>
            <span>Due: ${formatDate(loan.dueDate)}</span>
            <span>Balance: ${formatCurrency(loan.remainingBalance)}</span>
            <span>Interest paid: ${formatCurrency(loan.interestPaid)}</span>
          </div>
        </div>
        <div class="list-item-actions">
          <button class="danger-btn" data-action="delete-loan" data-id="${loan.id}" type="button">Delete</button>
        </div>
      </div>
    `).join('') : '<div class="empty-state">No loans or EMIs tracked yet.</div>';
}

function handleCategorySubmit(event) {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const category = {
    id: slugify(`${formData.get('name')}-${Date.now()}`),
    name: String(formData.get('name') || '').trim(),
    type: String(formData.get('type') || 'expense'),
    icon: String(formData.get('icon') || '🏷️').trim() || '🏷️',
    color: String(formData.get('color') || '#8b5cf6'),
    system: false,
  };
  if (!category.name) {
    showToast('Please enter a category name.', 'error');
    return;
  }
  state.categories.push(category);
  saveState();
  event.currentTarget.reset();
  renderAll();
  showToast('Category added.');
}

function handleAccountSubmit(event) {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const account = {
    id: slugify(`${formData.get('name')}-${Date.now()}`),
    name: String(formData.get('name') || '').trim(),
    type: String(formData.get('type') || 'savings'),
    openingBalance: Number(formData.get('openingBalance') || 0),
    system: false,
  };
  if (!account.name) {
    showToast('Please enter an account name.', 'error');
    return;
  }
  state.accounts.push(account);
  saveState();
  event.currentTarget.reset();
  renderAll();
  showToast('Account added.');
}

function handleCategoryActions(event) {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  if (button.dataset.action === 'delete-category') {
    const category = state.categories.find((item) => item.id === button.dataset.id);
    if (!category || category.system) {
      showToast('Built-in categories cannot be deleted.', 'error');
      return;
    }
    state.categories = state.categories.filter((item) => item.id !== category.id);
    state.budgets = state.budgets.filter((budget) => budget.categoryId !== category.id);
    saveState();
    renderAll();
    showToast('Category deleted.');
  }
}

function handleAccountActions(event) {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  if (button.dataset.action === 'delete-account') {
    const account = state.accounts.find((item) => item.id === button.dataset.id);
    if (!account || account.system) {
      showToast('Built-in accounts cannot be deleted.', 'error');
      return;
    }
    state.accounts = state.accounts.filter((item) => item.id !== account.id);
    saveState();
    renderAll();
    showToast('Account deleted.');
  }
}

function renderSettingsLists() {
  const categoryList = document.getElementById('categoryList');
  categoryList.innerHTML = state.categories.map((category) => `
    <div class="list-item">
      <div class="list-item-main">
        <strong>${renderCategoryInline(category)}</strong>
        <div class="mini-meta">
          <span>${capitalize(category.type)}</span>
          <span>${category.system ? 'Built-in' : 'Custom'}</span>
        </div>
      </div>
      <div class="list-item-actions">
        <button class="danger-btn" data-action="delete-category" data-id="${category.id}" type="button">Delete</button>
      </div>
    </div>
  `).join('');

  const accountList = document.getElementById('accountList');
  accountList.innerHTML = state.accounts.map((account) => `
    <div class="list-item">
      <div class="list-item-main">
        <strong>${escapeHtml(account.name)}</strong>
        <div class="mini-meta">
          <span>${escapeHtml(formatAccountType(account.type))}</span>
          <span>Opening balance: ${formatCurrency(account.openingBalance || 0)}</span>
          <span>Current balance: ${formatCurrency(computeAccountBalance(account.id))}</span>
        </div>
      </div>
      <div class="list-item-actions">
        <button class="danger-btn" data-action="delete-account" data-id="${account.id}" type="button">Delete</button>
      </div>
    </div>
  `).join('');
}

function renderDashboard() {
  const currentMonth = todayISO().slice(0, 7);
  const monthlyIncome = sumTransactions(getTransactionsByMonth(currentMonth), 'income');
  const monthlyExpense = sumTransactions(getTransactionsByMonth(currentMonth), 'expense');
  const liquidBalance = state.accounts.reduce((sum, account) => sum + computeAccountBalance(account.id), 0);
  const investmentsValue = state.assets.reduce((sum, asset) => sum + Number(asset.currentValue || 0), 0);
  const loansValue = state.loans.reduce((sum, loan) => sum + Number(loan.remainingBalance || 0), 0);
  const savings = monthlyIncome - monthlyExpense;
  const savingsRate = monthlyIncome ? (savings / monthlyIncome) * 100 : 0;
  const overallBudget = getBudget(currentMonth, '__overall__')?.limit || 0;
  const budgetProgress = overallBudget ? Math.min((monthlyExpense / overallBudget) * 100, 100) : 0;
  const healthScore = computeFinancialHealthScore();
  const netWorth = liquidBalance + investmentsValue - loansValue;

  document.getElementById('dashboardCards').innerHTML = [
    statCard('Total Balance', formatCurrency(liquidBalance), 'Across all wallets, bank accounts and cards'),
    statCard('Total Income', formatCurrency(monthlyIncome), 'Income this month'),
    statCard('Total Expenses', formatCurrency(monthlyExpense), 'Expenses this month'),
    statCard('Savings Amount', formatCurrency(savings), 'Income minus expenses this month'),
    statCard('Savings Rate', `${savingsRate.toFixed(1)}%`, 'Monthly savings efficiency'),
    statCard('Budget Progress', overallBudget ? `${budgetProgress.toFixed(1)}%` : 'No budget', overallBudget ? `${formatCurrency(monthlyExpense)} of ${formatCurrency(overallBudget)}` : 'Set an overall monthly budget'),
    statCard('Net Worth', formatCurrency(netWorth), 'Liquid balance + investments - loans'),
    statCard('Financial Health', `${healthScore}/100`, healthScore >= 75 ? 'Healthy money habits' : 'Opportunity to improve'),
  ].join('');

  renderAlertStrip();
  renderUpcomingBills();
  renderAiInsights();
  drawExpensePieChart();
  drawCashflowBarChart();
}

function renderAlertStrip() {
  const container = document.getElementById('alertStrip');
  const alerts = [];
  const currentMonth = todayISO().slice(0, 7);
  const overallBudget = getBudget(currentMonth, '__overall__');
  const monthlyExpense = sumTransactions(getTransactionsByMonth(currentMonth), 'expense');
  if (overallBudget && monthlyExpense > overallBudget.limit) {
    alerts.push(`<div class="alert-card danger">Budget exceeded: you spent ${formatCurrency(monthlyExpense - overallBudget.limit)} above your overall monthly budget.</div>`);
  }
  const lowBalanceAccounts = state.accounts.filter((account) => computeAccountBalance(account.id) < 0);
  lowBalanceAccounts.forEach((account) => {
    alerts.push(`<div class="alert-card danger">Low balance warning: ${escapeHtml(account.name)} is at ${formatCurrency(computeAccountBalance(account.id))}.</div>`);
  });
  const goal = state.goals.find((item) => item.target > 0 && item.current >= item.target);
  if (goal) {
    alerts.push(`<div class="alert-card success">Goal achieved: ${escapeHtml(goal.name)} reached 100% of its target.</div>`);
  }
  const dueBills = getUpcomingBills(7).filter((bill) => bill.nextDueDate >= todayISO());
  if (dueBills.length) {
    alerts.push(`<div class="alert-card">${dueBills.length} bill(s) due within the next 7 days.</div>`);
  }
  container.innerHTML = alerts.join('');
}

function renderUpcomingBills() {
  const container = document.getElementById('upcomingBills');
  const upcoming = getUpcomingBills(14);
  if (!upcoming.length) {
    container.innerHTML = `<div class="empty-state">No bills due in the next 14 days.</div>`;
    return;
  }
  container.innerHTML = upcoming.map((bill) => {
    const daysLeft = daysBetween(todayISO(), bill.nextDueDate);
    return `
      <div class="list-item">
        <div class="list-item-main">
          <strong>${escapeHtml(bill.name)}</strong>
          <div class="mini-meta">
            <span>${formatCurrency(bill.amount)}</span>
            <span>Due ${formatDate(bill.nextDueDate)}</span>
            <span>${daysLeft < 0 ? 'Overdue' : `${daysLeft} day(s) left`}</span>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function renderAiInsights() {
  const container = document.getElementById('aiInsights');
  const insights = buildInsights();
  container.innerHTML = insights.map((text) => `<div class="list-item"><div class="list-item-main">${escapeHtml(text)}</div></div>`).join('');
}

function buildInsights() {
  const currentMonth = todayISO().slice(0, 7);
  const tx = getTransactionsByMonth(currentMonth);
  const income = sumTransactions(tx, 'income');
  const expense = sumTransactions(tx, 'expense');
  const categoryTotals = getExpenseTotalsByCategory(tx);
  const topCategory = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0];
  const previousMonths = getLastNMonths(4).slice(1);
  const previousAvgExpense = previousMonths.length
    ? previousMonths.reduce((sum, month) => sum + sumTransactions(getTransactionsByMonth(month), 'expense'), 0) / previousMonths.length
    : 0;
  const insights = [];

  if (topCategory) {
    const category = findCategory(topCategory[0]);
    insights.push(`Top spending category this month is ${category ? category.name : 'Unknown'} at ${formatCurrency(topCategory[1])}.`);
  }
  if (previousAvgExpense && expense > previousAvgExpense * 1.2) {
    insights.push(`Unusual spending detected: this month's expenses are ${(((expense / previousAvgExpense) - 1) * 100).toFixed(0)}% above your last 3-month average.`);
  }
  if (income && expense / income > 0.8) {
    insights.push('Your expense-to-income ratio is above 80%. Consider tightening category budgets or reducing discretionary spend.');
  }
  const overspentBudget = state.budgets.find((budget) => budget.month === currentMonth && calculateBudgetSpent(budget.month, budget.categoryId) > budget.limit);
  if (overspentBudget) {
    const categoryName = overspentBudget.categoryId === '__overall__' ? 'overall budget' : (findCategory(overspentBudget.categoryId)?.name || 'a category budget');
    insights.push(`Budget suggestion: ${categoryName} is overspent. Raising awareness now can prevent month-end cash pressure.`);
  }
  if (!insights.length) {
    insights.push('Spending looks stable. Keep adding transactions regularly to unlock deeper monthly recommendations.');
  }
  return insights.slice(0, 4);
}

function renderReports() {
  const months = getLastNMonths(6).reverse();
  const rows = months.map((month) => {
    const tx = getTransactionsByMonth(month);
    const income = sumTransactions(tx, 'income');
    const expense = sumTransactions(tx, 'expense');
    const savings = income - expense;
    const rate = income ? (savings / income) * 100 : 0;
    return { month, income, expense, savings, rate };
  });

  const reportIncome = rows[rows.length - 1]?.income || 0;
  const reportExpense = rows[rows.length - 1]?.expense || 0;
  const reportSavings = reportIncome - reportExpense;
  const totalAssets = state.assets.reduce((sum, asset) => sum + Number(asset.currentValue || 0), 0);

  document.getElementById('reportSummaryCards').innerHTML = [
    statCard('This Month Income', formatCurrency(reportIncome), 'Current month report'),
    statCard('This Month Expenses', formatCurrency(reportExpense), 'Current month report'),
    statCard('This Month Savings', formatCurrency(reportSavings), 'Current month report'),
    statCard('Tracked Investments', formatCurrency(totalAssets), 'Current portfolio value'),
  ].join('');

  document.getElementById('monthlyComparisonBody').innerHTML = rows.map((row) => `
    <tr>
      <td>${row.month}</td>
      <td>${formatCurrency(row.income)}</td>
      <td>${formatCurrency(row.expense)}</td>
      <td>${formatCurrency(row.savings)}</td>
      <td>${row.rate.toFixed(1)}%</td>
    </tr>
  `).join('');

  drawReportCharts(rows);
}

function renderAssetsChartsData() {
  return state.assets.map((asset) => ({ label: asset.name, value: asset.currentValue, color: randomColor(asset.name) }));
}

function handleFileDownload(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function exportCsv() {
  const rows = state.transactions.map((transaction) => ({
    Date: transaction.date,
    Title: transaction.title,
    Type: transaction.type,
    Amount: transaction.amount,
    Category: findCategory(transaction.categoryId)?.name || '',
    Account: findAccount(transaction.accountId)?.name || '',
    ToAccount: findAccount(transaction.toAccountId)?.name || '',
    PaymentMethod: transaction.paymentMethod || '',
    Notes: transaction.notes || '',
    Tags: transaction.tags || '',
  }));
  const csv = convertObjectsToCsv(rows);
  handleFileDownload(`budget-transactions-${todayISO()}.csv`, csv, 'text/csv;charset=utf-8');
  showToast('CSV exported.');
}

function exportJsonBackup() {
  handleFileDownload(`budget-backup-${todayISO()}.json`, JSON.stringify(state, null, 2), 'application/json');
  showToast('JSON backup exported.');
}

function exportXlsx() {
  if (typeof XLSX === 'undefined') {
    showToast('Excel library is not available.', 'error');
    return;
  }
  const workbook = XLSX.utils.book_new();
  const sheets = {
    Transactions: state.transactions.map((transaction) => ({
      Date: transaction.date,
      Title: transaction.title,
      Type: transaction.type,
      Amount: transaction.amount,
      CategoryId: transaction.categoryId || '',
      Category: findCategory(transaction.categoryId)?.name || '',
      AccountId: transaction.accountId || '',
      Account: findAccount(transaction.accountId)?.name || '',
      ToAccountId: transaction.toAccountId || '',
      ToAccount: findAccount(transaction.toAccountId)?.name || '',
      PaymentMethod: transaction.paymentMethod || '',
      Notes: transaction.notes || '',
      Tags: transaction.tags || '',
    })),
    Budgets: state.budgets,
    Goals: state.goals,
    Bills: state.bills,
    Assets: state.assets,
    Loans: state.loans,
    Categories: state.categories,
    Accounts: state.accounts,
  };
  Object.entries(sheets).forEach(([name, data]) => {
    const sheet = XLSX.utils.json_to_sheet(data.length ? data : [{ Empty: '' }]);
    XLSX.utils.book_append_sheet(workbook, sheet, name);
  });
  XLSX.writeFile(workbook, `budget-tracker-${todayISO()}.xlsx`);
  showToast('Excel workbook exported.');
}

function importCsv(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const text = String(reader.result || '');
    const rows = parseCsv(text);
    const transactions = rows.map((row) => mapImportedTransactionRow(row)).filter(Boolean);
    if (!transactions.length) {
      showToast('No valid transactions found in CSV.', 'error');
      return;
    }
    state.transactions = [...transactions, ...state.transactions];
    saveState();
    renderAll();
    showToast(`${transactions.length} transaction(s) imported from CSV.`);
  };
  reader.readAsText(file);
  event.target.value = '';
}

function importXlsx(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  if (typeof XLSX === 'undefined') {
    showToast('Excel import library is not available.', 'error');
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    const workbook = XLSX.read(reader.result, { type: 'array' });
    const sheetName = workbook.SheetNames.includes('Transactions') ? 'Transactions' : workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' });
    const transactions = rows.map((row) => mapImportedTransactionRow(row)).filter(Boolean);
    if (!transactions.length) {
      showToast('No valid transactions found in Excel sheet.', 'error');
      return;
    }
    state.transactions = [...transactions, ...state.transactions];
    saveState();
    renderAll();
    showToast(`${transactions.length} transaction(s) imported from Excel.`);
  };
  reader.readAsArrayBuffer(file);
  event.target.value = '';
}

function restoreJsonBackup(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result || '{}'));
      state = mergeState(parsed);
      processRecurringTransactions();
      saveState();
      syncReminderSchedules();
      renderAll();
      showToast('Backup restored successfully.');
    } catch (error) {
      console.error(error);
      showToast('Invalid JSON backup file.', 'error');
    }
  };
  reader.readAsText(file);
  event.target.value = '';
}

function mapImportedTransactionRow(row) {
  const title = String(row.Title || row.title || row.Description || row.description || '').trim();
  const amount = Number(row.Amount || row.amount || 0);
  const type = String(row.Type || row.type || '').trim().toLowerCase();
  const date = normalizeImportedDate(row.Date || row.date || row.TransactionDate || row.transactionDate);
  if (!title || !amount || !['income', 'expense', 'transfer'].includes(type) || !date) return null;
  const categoryId = resolveCategoryId(row.CategoryId || row.categoryId || row.Category || row.category, type);
  const accountId = resolveAccountId(row.AccountId || row.accountId || row.Account || row.account) || state.accounts[0]?.id || 'cash-wallet';
  const toAccountId = type === 'transfer' ? (resolveAccountId(row.ToAccountId || row.toAccountId || row.ToAccount || row.toAccount) || '') : '';
  return {
    id: uid(),
    title,
    amount,
    type,
    date,
    categoryId,
    accountId,
    toAccountId,
    paymentMethod: String(row.PaymentMethod || row.paymentMethod || (type === 'transfer' ? 'Transfer' : 'Cash')),
    notes: String(row.Notes || row.notes || ''),
    tags: String(row.Tags || row.tags || ''),
    receiptData: null,
    createdAt: new Date().toISOString(),
  };
}

function loadDemoData() {
  if (!confirm('Load demo data? This will replace current data with a sample budget tracker setup.')) return;
  const month = todayISO().slice(0, 7);
  const demo = defaultState();
  demo.settings.theme = state.settings.theme;
  demo.accounts = [
    { id: 'cash-wallet', name: 'Cash Wallet', type: 'cash', openingBalance: 2200, system: true },
    { id: 'savings-account', name: 'Savings Account', type: 'savings', openingBalance: 25000, system: true },
    { id: 'credit-card', name: 'Credit Card', type: 'credit', openingBalance: -3500, system: true },
  ];
  demo.transactions = [
    { id: uid(), title: 'Salary', type: 'income', amount: 65000, categoryId: 'salary', accountId: 'savings-account', toAccountId: '', paymentMethod: 'Net Banking', date: `${month}-01`, tags: 'monthly', notes: 'Monthly salary credit', receiptData: null },
    { id: uid(), title: 'House Rent', type: 'expense', amount: 18000, categoryId: 'rent', accountId: 'savings-account', toAccountId: '', paymentMethod: 'UPI', date: `${month}-03`, tags: 'fixed', notes: '', receiptData: null },
    { id: uid(), title: 'Groceries', type: 'expense', amount: 4200, categoryId: 'food', accountId: 'cash-wallet', toAccountId: '', paymentMethod: 'Cash', date: `${month}-04`, tags: 'family', notes: '', receiptData: null },
    { id: uid(), title: 'Fuel', type: 'expense', amount: 2500, categoryId: 'fuel', accountId: 'credit-card', toAccountId: '', paymentMethod: 'Credit Card', date: `${month}-06`, tags: 'commute', notes: '', receiptData: null },
    { id: uid(), title: 'Freelance Project', type: 'income', amount: 12000, categoryId: 'freelancing', accountId: 'savings-account', toAccountId: '', paymentMethod: 'UPI', date: `${month}-08`, tags: 'side-income', notes: '', receiptData: null },
    { id: uid(), title: 'Weekend Movie', type: 'expense', amount: 900, categoryId: 'entertainment', accountId: 'cash-wallet', toAccountId: '', paymentMethod: 'Cash', date: `${month}-11`, tags: 'fun', notes: '', receiptData: null },
    { id: uid(), title: 'Transfer to Cash Wallet', type: 'transfer', amount: 3000, categoryId: '', accountId: 'savings-account', toAccountId: 'cash-wallet', paymentMethod: 'Transfer', date: `${month}-10`, tags: '', notes: 'ATM withdrawal', receiptData: null },
  ];
  demo.budgets = [
    { id: uid(), month, categoryId: '__overall__', limit: 35000 },
    { id: uid(), month, categoryId: 'food', limit: 7000 },
    { id: uid(), month, categoryId: 'fuel', limit: 4000 },
    { id: uid(), month, categoryId: 'entertainment', limit: 2500 },
  ];
  demo.goals = [
    { id: uid(), name: 'Emergency Fund', target: 100000, current: 42000, targetDate: addMonths(todayISO(), 10), color: '#22c55e' },
    { id: uid(), name: 'Vacation Goal', target: 60000, current: 18000, targetDate: addMonths(todayISO(), 8), color: '#60a5fa' },
  ];
  demo.bills = [
    { id: uid(), name: 'Internet Bill', amount: 999, dueDate: `${month}-18`, frequency: 'monthly' },
    { id: uid(), name: 'Electricity Bill', amount: 1750, dueDate: `${month}-20`, frequency: 'monthly' },
  ];
  demo.recurring = [
    { id: uid(), title: 'Salary', type: 'income', amount: 65000, categoryId: 'salary', accountId: 'savings-account', toAccountId: '', paymentMethod: 'Net Banking', nextDate: addMonths(`${month}-01`, 1), frequency: 'monthly' },
    { id: uid(), title: 'SIP Investment', type: 'expense', amount: 5000, categoryId: 'investment', accountId: 'savings-account', toAccountId: '', paymentMethod: 'Net Banking', nextDate: `${month}-15`, frequency: 'monthly' },
  ];
  demo.assets = [
    { id: uid(), name: 'Index Fund', type: 'Mutual Funds', investedAmount: 120000, currentValue: 135500 },
    { id: uid(), name: 'Gold ETF', type: 'ETFs', investedAmount: 25000, currentValue: 27400 },
  ];
  demo.loans = [
    { id: uid(), name: 'Car Loan', type: 'Car Loan', emiAmount: 12450, dueDate: `${month}-25`, remainingBalance: 320000, interestPaid: 48200 },
  ];
  state = demo;
  processRecurringTransactions();
  saveState();
  syncReminderSchedules();
  renderAll();
  showToast('Demo data loaded.');
}

function resetAllData() {
  if (!confirm('This will permanently remove all saved data from this browser. Continue?')) return;
  const previousScheduledIds = [...ensureArray(state.notificationLog.scheduledIds)];
  state = defaultState();
  saveState();
  clearNativeReminderSchedules(previousScheduledIds);
  ui.selectedTransactions.clear();
  resetTransactionForm();
  resetGoalForm();
  renderAll();
  showToast('All data reset.');
}

function openReceiptModal(src) {
  if (!src) return;
  document.getElementById('receiptModalImage').src = src;
  document.getElementById('receiptModal').classList.remove('hidden');
}

function closeReceiptModal() {
  document.getElementById('receiptModal').classList.add('hidden');
}

function computeAccountBalance(accountId) {
  const account = findAccount(accountId);
  if (!account) return 0;
  let balance = Number(account.openingBalance || 0);
  state.transactions.forEach((transaction) => {
    if (transaction.type === 'income' && transaction.accountId === accountId) balance += Number(transaction.amount || 0);
    if (transaction.type === 'expense' && transaction.accountId === accountId) balance -= Number(transaction.amount || 0);
    if (transaction.type === 'transfer') {
      if (transaction.accountId === accountId) balance -= Number(transaction.amount || 0);
      if (transaction.toAccountId === accountId) balance += Number(transaction.amount || 0);
    }
  });
  return balance;
}

function sumTransactions(transactions, type) {
  return transactions
    .filter((transaction) => transaction.type === type)
    .reduce((sum, transaction) => sum + Number(transaction.amount || 0), 0);
}

function getTransactionsByMonth(month) {
  return state.transactions.filter((transaction) => transaction.date?.startsWith(month));
}

function calculateBudgetSpent(month, categoryId) {
  const transactions = getTransactionsByMonth(month).filter((transaction) => transaction.type === 'expense');
  if (categoryId === '__overall__') return sumTransactions(transactions, 'expense');
  return transactions.filter((transaction) => transaction.categoryId === categoryId).reduce((sum, transaction) => sum + Number(transaction.amount || 0), 0);
}

function getBudget(month, categoryId) {
  return state.budgets.find((budget) => budget.month === month && budget.categoryId === categoryId);
}

function getUpcomingBills(withinDays = 14) {
  const today = todayISO();
  const end = addDays(today, withinDays);
  return state.bills.map((bill) => ({
    ...bill,
    nextDueDate: getNextDueDate(bill.dueDate, bill.frequency),
  })).filter((bill) => bill.nextDueDate <= end).sort((a, b) => a.nextDueDate.localeCompare(b.nextDueDate));
}

function getNextDueDate(dueDate, frequency) {
  if (!dueDate) return todayISO();
  if (frequency === 'none') return dueDate;
  let next = dueDate;
  let guard = 0;
  while (next < todayISO() && guard < 60) {
    next = advanceDate(next, frequency);
    guard += 1;
  }
  return next;
}

function computeFinancialHealthScore() {
  const currentMonth = todayISO().slice(0, 7);
  const tx = getTransactionsByMonth(currentMonth);
  const income = sumTransactions(tx, 'income');
  const expense = sumTransactions(tx, 'expense');
  const savingsRate = income ? Math.max(0, ((income - expense) / income) * 100) : 0;
  const emergencyGoal = state.goals.find((goal) => /emergency/i.test(goal.name));
  const emergencyProgress = emergencyGoal && emergencyGoal.target ? Math.min((emergencyGoal.current / emergencyGoal.target) * 100, 100) : 0;
  const overallBudget = getBudget(currentMonth, '__overall__');
  const budgetScore = overallBudget ? Math.max(0, 100 - ((Math.max(expense - overallBudget.limit, 0) / overallBudget.limit) * 100)) : 70;
  const liquidBalance = state.accounts.reduce((sum, account) => sum + computeAccountBalance(account.id), 0);
  const balanceScore = liquidBalance >= 0 ? 85 : 40;
  return Math.round((savingsRate * 0.35) + (emergencyProgress * 0.2) + (budgetScore * 0.25) + (balanceScore * 0.2));
}

function getExpenseTotalsByCategory(transactions) {
  return transactions.filter((transaction) => transaction.type === 'expense').reduce((acc, transaction) => {
    acc[transaction.categoryId || 'uncategorized'] = (acc[transaction.categoryId || 'uncategorized'] || 0) + Number(transaction.amount || 0);
    return acc;
  }, {});
}

function drawExpensePieChart() {
  const month = todayISO().slice(0, 7);
  const totals = getExpenseTotalsByCategory(getTransactionsByMonth(month));
  const entries = Object.entries(totals).map(([categoryId, value]) => ({
    label: findCategory(categoryId)?.name || 'Uncategorized',
    value,
    color: findCategory(categoryId)?.color || '#64748b',
  }));
  drawPieChart(document.getElementById('expensePieChart'), entries);
}

function drawCashflowBarChart() {
  const data = getLastNMonths(6).reverse().map((month) => ({
    label: month.slice(5),
    income: sumTransactions(getTransactionsByMonth(month), 'income'),
    expense: sumTransactions(getTransactionsByMonth(month), 'expense'),
  }));
  drawDualBarChart(document.getElementById('cashflowBarChart'), data);
}

function drawReportCharts(rows) {
  const currentMonth = todayISO().slice(0, 7);
  const currentMonthBreakdown = Object.entries(getExpenseTotalsByCategory(getTransactionsByMonth(currentMonth))).map(([categoryId, value]) => ({
    label: findCategory(categoryId)?.name || 'Uncategorized',
    value,
    color: findCategory(categoryId)?.color || '#64748b',
  }));
  drawPieChart(document.getElementById('reportCategoryChart'), currentMonthBreakdown);
  drawLineChart(document.getElementById('reportTrendChart'), rows.map((row) => ({ label: row.month.slice(5), income: row.income, expense: row.expense })));
}

function drawPieChart(canvas, data) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const width = canvas.width;
  const height = canvas.height;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = getCanvasBg();
  ctx.fillRect(0, 0, width, height);

  if (!data.length || data.every((item) => item.value === 0)) {
    drawChartEmptyState(ctx, width, height, 'Not enough data yet');
    return;
  }

  const total = data.reduce((sum, item) => sum + item.value, 0);
  const cx = 160;
  const cy = height / 2;
  const radius = 92;
  let startAngle = -Math.PI / 2;

  data.forEach((item) => {
    const slice = (item.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.fillStyle = item.color;
    ctx.arc(cx, cy, radius, startAngle, startAngle + slice);
    ctx.closePath();
    ctx.fill();
    startAngle += slice;
  });

  ctx.beginPath();
  ctx.fillStyle = getCanvasBg();
  ctx.arc(cx, cy, 48, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = getCanvasText();
  ctx.textAlign = 'center';
  ctx.font = '700 18px sans-serif';
  ctx.fillText(formatCurrency(total), cx, cy + 6);

  ctx.textAlign = 'left';
  ctx.font = '13px sans-serif';
  data.slice(0, 8).forEach((item, index) => {
    const y = 42 + index * 32;
    ctx.fillStyle = item.color;
    ctx.fillRect(330, y - 10, 14, 14);
    ctx.fillStyle = getCanvasText();
    ctx.fillText(`${item.label} (${((item.value / total) * 100).toFixed(1)}%)`, 352, y + 1);
  });
}

function drawDualBarChart(canvas, data) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const width = canvas.width;
  const height = canvas.height;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = getCanvasBg();
  ctx.fillRect(0, 0, width, height);
  if (!data.length || data.every((item) => item.income === 0 && item.expense === 0)) {
    drawChartEmptyState(ctx, width, height, 'No cash flow yet');
    return;
  }

  const max = Math.max(...data.flatMap((item) => [item.income, item.expense]), 1);
  const chartLeft = 55;
  const chartBottom = height - 40;
  const chartHeight = height - 70;
  const groupWidth = (width - chartLeft - 30) / data.length;

  ctx.strokeStyle = 'rgba(148,163,184,0.25)';
  ctx.beginPath();
  ctx.moveTo(chartLeft, 20);
  ctx.lineTo(chartLeft, chartBottom);
  ctx.lineTo(width - 20, chartBottom);
  ctx.stroke();

  data.forEach((item, index) => {
    const x = chartLeft + index * groupWidth + 18;
    const incomeHeight = (item.income / max) * chartHeight;
    const expenseHeight = (item.expense / max) * chartHeight;
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(x, chartBottom - incomeHeight, 22, incomeHeight);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(x + 28, chartBottom - expenseHeight, 22, expenseHeight);
    ctx.fillStyle = getCanvasMuted();
    ctx.font = '12px sans-serif';
    ctx.fillText(item.label, x - 2, chartBottom + 18);
  });

  drawLegend(ctx, [
    { color: '#22c55e', label: 'Income' },
    { color: '#ef4444', label: 'Expense' },
  ], width - 180, 26);
}

function drawLineChart(canvas, data) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const width = canvas.width;
  const height = canvas.height;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = getCanvasBg();
  ctx.fillRect(0, 0, width, height);
  if (!data.length || data.every((item) => item.income === 0 && item.expense === 0)) {
    drawChartEmptyState(ctx, width, height, 'No trend data yet');
    return;
  }

  const max = Math.max(...data.flatMap((item) => [item.income, item.expense]), 1);
  const left = 55;
  const bottom = height - 40;
  const top = 26;
  const stepX = (width - left - 24) / Math.max(data.length - 1, 1);

  ctx.strokeStyle = 'rgba(148,163,184,0.25)';
  ctx.beginPath();
  ctx.moveTo(left, top);
  ctx.lineTo(left, bottom);
  ctx.lineTo(width - 18, bottom);
  ctx.stroke();

  const series = [
    { key: 'income', color: '#22c55e' },
    { key: 'expense', color: '#ef4444' },
  ];

  series.forEach((line) => {
    ctx.strokeStyle = line.color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    data.forEach((item, index) => {
      const x = left + index * stepX;
      const y = bottom - ((item[line.key] || 0) / max) * (bottom - top - 10);
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    data.forEach((item, index) => {
      const x = left + index * stepX;
      const y = bottom - ((item[line.key] || 0) / max) * (bottom - top - 10);
      ctx.beginPath();
      ctx.fillStyle = line.color;
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();
    });
  });

  ctx.fillStyle = getCanvasMuted();
  ctx.font = '12px sans-serif';
  data.forEach((item, index) => {
    const x = left + index * stepX;
    ctx.fillText(item.label, x - 10, bottom + 18);
  });

  drawLegend(ctx, [
    { color: '#22c55e', label: 'Income' },
    { color: '#ef4444', label: 'Expense' },
  ], width - 180, 26);
}

function drawLegend(ctx, items, x, y) {
  ctx.font = '12px sans-serif';
  items.forEach((item, index) => {
    const currentY = y + index * 18;
    ctx.fillStyle = item.color;
    ctx.fillRect(x, currentY - 10, 12, 12);
    ctx.fillStyle = getCanvasText();
    ctx.fillText(item.label, x + 18, currentY);
  });
}

function drawChartEmptyState(ctx, width, height, text) {
  ctx.fillStyle = getCanvasMuted();
  ctx.font = '600 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, width / 2, height / 2);
  ctx.textAlign = 'left';
}

function getCanvasBg() {
  return document.body.classList.contains('light') ? '#ffffff' : '#0f172a';
}

function getCanvasText() {
  return document.body.classList.contains('light') ? '#14213d' : '#e5eefc';
}

function getCanvasMuted() {
  return document.body.classList.contains('light') ? '#64748b' : '#9fb2d9';
}

function statCard(title, value, note) {
  return `
    <div class="card stat-card">
      <div class="stat-title">${escapeHtml(title)}</div>
      <div class="stat-value">${escapeHtml(value)}</div>
      <div class="stat-note">${escapeHtml(note)}</div>
    </div>
  `;
}

function renderCategoryInline(category) {
  if (!category) return '—';
  return `<span class="badge"><span class="category-dot" style="background:${escapeHtml(category.color || '#64748b')}"></span>${escapeHtml(category.icon || '•')} ${escapeHtml(category.name)}</span>`;
}

function findCategory(id) {
  return state.categories.find((category) => category.id === id);
}

function findAccount(id) {
  return state.accounts.find((account) => account.id === id);
}

function formatCurrency(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: state.settings.currency || 'INR',
    maximumFractionDigits: 2,
  }).format(Number(value || 0));
}

function formatSignedAmount(transaction) {
  const prefix = transaction.type === 'income' ? '+' : transaction.type === 'expense' ? '-' : '↔';
  return `${prefix} ${formatCurrency(transaction.amount)}`;
}

function formatDate(dateString) {
  if (!dateString) return '—';
  const date = parseLocalDate(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  return new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
}

function normalizeImportedDate(value) {
  if (!value) return '';
  if (typeof value === 'number') {
    const excelEpoch = new Date(Math.round((value - 25569) * 86400 * 1000));
    return formatLocalDate(excelEpoch);
  }
  const stringValue = String(value).trim();
  const isoMatch = /^\d{4}-\d{2}-\d{2}$/.test(stringValue);
  if (isoMatch) return stringValue;
  const parsed = new Date(stringValue);
  if (Number.isNaN(parsed.getTime())) return '';
  return formatLocalDate(parsed);
}

function resolveCategoryId(value, type) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  const exact = state.categories.find((category) => category.id === raw || category.name.toLowerCase() === raw.toLowerCase());
  if (exact) return exact.id;
  const fallback = state.categories.find((category) => category.type === type);
  return fallback?.id || '';
}

function resolveAccountId(value) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  const exact = state.accounts.find((account) => account.id === raw || account.name.toLowerCase() === raw.toLowerCase());
  return exact?.id || '';
}

function convertObjectsToCsv(rows) {
  if (!rows.length) return '';
  const headers = Object.keys(rows[0]);
  const escape = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;
  return [headers.join(','), ...rows.map((row) => headers.map((key) => escape(row[key])).join(','))].join('\n');
}

function parseCsv(text) {
  const lines = text.trim().split(/\r?\n/);
  if (lines.length < 2) return [];
  const headers = parseCsvLine(lines[0]);
  return lines.slice(1).filter(Boolean).map((line) => {
    const values = parseCsvLine(line);
    const obj = {};
    headers.forEach((header, index) => {
      obj[header] = values[index] ?? '';
    });
    return obj;
  });
}

function parseCsvLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    const next = line[i + 1];
    if (char === '"') {
      if (inQuotes && next === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current);
  return result;
}

function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<strong>${type === 'error' ? 'Heads up' : 'Done'}</strong><div>${escapeHtml(message)}</div>`;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 2800);
}

function parseLocalDate(dateString) {
  if (!dateString) return new Date();
  const [year, month, day] = String(dateString).split('-').map(Number);
  if (!year || !month || !day) return new Date(dateString);
  return new Date(year, month - 1, day);
}

function formatLocalDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function todayISO() {
  return formatLocalDate(new Date());
}

function addDays(dateString, days) {
  const date = parseLocalDate(dateString);
  date.setDate(date.getDate() + Number(days));
  return formatLocalDate(date);
}

function addMonths(dateString, months) {
  const date = parseLocalDate(dateString);
  date.setMonth(date.getMonth() + Number(months));
  return formatLocalDate(date);
}

function advanceDate(dateString, frequency) {
  switch (frequency) {
    case 'daily': return addDays(dateString, 1);
    case 'weekly': return addDays(dateString, 7);
    case 'quarterly': return addMonths(dateString, 3);
    case 'yearly': return addMonths(dateString, 12);
    default: return addMonths(dateString, 1);
  }
}

function daysBetween(from, to) {
  const start = parseLocalDate(from);
  const end = parseLocalDate(to);
  return Math.ceil((end - start) / (1000 * 60 * 60 * 24));
}

function getLastNMonths(count) {
  const now = new Date();
  const months = [];
  for (let i = 0; i < count; i += 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`);
  }
  return months;
}

function formatAccountType(type) {
  return {
    cash: 'Cash Wallet',
    savings: 'Savings Account',
    current: 'Current Account',
    credit: 'Credit Card',
  }[type] || capitalize(type);
}

function randomColor(seed) {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  const color = (hash & 0x00FFFFFF).toString(16).toUpperCase();
  return `#${'00000'.substring(0, 6 - color.length)}${color}`;
}

function capitalize(value) {
  return String(value || '').charAt(0).toUpperCase() + String(value || '').slice(1);
}

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function uid() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
