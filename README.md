# MoneyMap

A privacy-first personal finance dashboard built with React. Track income and expenses, explore spending charts, and keep your financial data in your browser without creating an account or connecting a bank.

![React](https://img.shields.io/badge/React-18.2.0-blue)

---

## Features

### Transactions
- **Income & Expense Tracking**: Add, edit, and delete transactions with ease
- **Rich Transaction Details**: Amount, category, date, notes, and recurring flag
- **Smart Filtering**: Filter by month, category, or transaction type
- **Persistent Storage**: All data stored in browser localStorage (no backend needed)
- **Udhar Book**: Track money lent or borrowed, due dates, partial repayments, and outstanding balances

### Insights and data
- **Interactive Charts**: 
  - Pie charts showing category distribution
  - Bar charts for monthly income vs expenses comparison
  - Responsive and interactive visualizations
  
- **Financial Insights**:
  - Real-time savings rate calculation
  - Month-over-month comparison
  - Average daily spending
  - Recurring transaction tracking
  
- **Data Management**:
  - Export data to CSV format
  - Import and export a JSON backup of transactions and lending records
  - Delete transactions with a confirmation prompt
  
- **Professional UI**:
  - Clean, responsive dashboard with dark mode
  - Responsive mobile-first layout
  - Smooth animations and transitions
  - Color-coded transaction types

---

## Run locally

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/farman20ali/moneymap.git
cd moneymap
```

2. **Install dependencies**
```bash
npm install
```

3. **Start the development server**
```bash
npm start
```

Open `http://localhost:3000` in your browser.

Create a production build with `npm run build`.

---

## 📦 Project Structure

```
src/
├── components/
│   ├── AddTransactionForm.jsx
│   ├── ConfirmDialog.jsx
│   ├── Dashboard.jsx
│   ├── Filters.jsx
│   ├── LendingLedger.jsx
│   ├── Toast.jsx
│   ├── TransactionList.jsx
│   └── chart components
├── hooks/
│   └── useLocalStorage.js
├── utils/
│   ├── categories.js
│   ├── helpers.js
│   └── lending.js
├── App.jsx                        # Main app component
├── App.css
├── index.js
└── index.css
```

---

## 🎨 Categories

### Expense Categories
- 🍔 Food & Dining
- 🚗 Transportation
- 🛍️ Shopping
- 🎬 Entertainment
- 💡 Bills & Utilities
- ⚕️ Healthcare
- 📚 Education
- ✈️ Travel
- 📈 Investment
- 📦 Other

### Income Categories
- 💼 Salary
- 💻 Freelance
- 📊 Investment Returns
- 🏢 Business
- 💰 Other Income

---

## Deployment to GitHub Pages

The repository's `homepage` is configured for GitHub Pages. To publish manually:

```bash
npm run deploy
```

In repository **Settings → Pages**, select the `gh-pages` branch as the publishing source. Pull requests and pushes to `main` run the build check in GitHub Actions.

---

## 💾 Data Storage

### Browser storage
Transactions, lending records, repayment history, and the selected theme are stored in this browser's localStorage. This means:
- ✅ No backend or database needed
- ✅ Complete privacy - data never leaves your device
- ✅ Works offline
- ⚠️ Data is browser-specific (not synced across devices)
- ⚠️ Clearing browser data will delete transactions

### Backup Your Data
Use **Backup JSON** to download transactions and lending records together, then import that backup in another browser with **Import JSON**. Older JSON transaction-list exports are also supported. Import merges records into the current browser; it does not replace existing data.

---

There is no account or cloud sync in the current version. Use **Backup JSON** to move your data between browsers or devices. Do not enter bank credentials or sensitive account details in transaction notes.

---

## 🛠️ Technologies Used

- **React 18**: Modern React with hooks
- **Recharts**: Powerful charting library
- **LocalStorage API**: Client-side data persistence
- **CSS3**: Modern styling with gradients and animations
- **gh-pages**: GitHub Pages deployment

---

## 📱 Responsive Design

The dashboard is fully responsive and works great on:
- 💻 Desktop (1400px+)
- 📱 Tablets (768px - 1024px)
- 📱 Mobile phones (< 768px)

---

## 🎯 Recommended Features Included

Based on market research of popular finance apps:

1. ✅ **Budget Tracking** - View total spending and income
2. ✅ **Visual Analytics** - Interactive charts and graphs
3. ✅ **Category Management** - Predefined categories with icons
4. ✅ **Recurring Transactions** - Track subscriptions and regular income
5. ✅ **Data Export** - CSV export for Excel/Google Sheets
6. ✅ **Month-over-Month Comparison** - Track financial trends
7. ✅ **Savings Rate Calculator** - Automatic savings percentage
8. ✅ **Transaction Search/Filter** - Find transactions quickly
9. ✅ **Edit/Delete Transactions** - Full CRUD operations
10. ✅ **Financial Insights** - Smart recommendations

---

## 🤝 Contributing

Contributions are welcome via pull requests.

---

## 📄 License

There is currently no `LICENSE` file in this repository.

---

## 💡 Tips

1. **Regular Backups**: Export your data regularly using the Export JSON feature
2. **Browser Compatibility**: Works best in modern browsers (Chrome, Firefox, Safari, Edge)
3. **Privacy**: All data stays in your browser - no tracking or data collection
4. **Performance**: Can handle thousands of transactions efficiently

---

## 🐛 Troubleshooting

### Data Not Persisting?
- Check if localStorage is enabled in your browser
- Some browsers in private/incognito mode may not persist data

### Charts Not Showing?
- Ensure you have transactions added
- Try refreshing the page

### Deployment Issues?
- Make sure `homepage` in package.json matches your GitHub repo
- Check that GitHub Pages is enabled in repository settings

---

## 📞 Support

For issues or questions:
1. Check the troubleshooting section above
2. Review the code comments for implementation details
3. Create an issue in the repository

---

**Built with React and Recharts**

*Start tracking your finances today! 💰📊*
