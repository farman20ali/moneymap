import React, { useCallback, useState } from 'react';
import useLocalStorage from './hooks/useLocalStorage';
import Dashboard from './components/Dashboard';
import AddTransactionForm from './components/AddTransactionForm';
import LendingLedger from './components/LendingLedger';
import Filters from './components/Filters';
import TransactionList from './components/TransactionList';
import PieChartView from './components/PieChartView';
import BarChartView from './components/BarChartView';
import Toast from './components/Toast';
import ConfirmDialog from './components/ConfirmDialog';
import { filterByMonth, filterByCategory, exportToCSV } from './utils/helpers';
import './App.css';

function App() {
  const [transactions, setTransactions] = useLocalStorage('transactions', []);
  const [lendingEntries, setLendingEntries] = useLocalStorage('moneyMapLendingEntries', []);
  const [selectedMonth, setSelectedMonth] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [darkMode, setDarkMode] = useLocalStorage('darkMode', false);
  const [activeView, setActiveView] = useState('transactions');
  const [toast, setToast] = useState(null);
  const [confirmation, setConfirmation] = useState(null);

  const notify = useCallback((message, variant = 'success') => {
    setToast({ id: Date.now(), message, variant });
  }, []);

  const dismissToast = useCallback((id) => {
    setToast(current => current?.id === id ? null : current);
  }, []);

  const handleAddTransaction = (transaction) => {
    setTransactions(current => [transaction, ...current]);
    setShowForm(false);
    notify('Transaction added.');
  };

  const handleDeleteTransaction = (id) => {
    setTransactions(current => current.filter(t => t.id !== id));
    notify('Transaction deleted.');
  };

  const handleEditTransaction = (id, updatedData) => {
    setTransactions(current => current.map(t =>
      t.id === id ? { ...t, ...updatedData } : t
    ));
    notify('Transaction updated.');
  };

  const requestTransactionDelete = (id) => {
    setConfirmation({
      title: 'Delete this transaction?',
      message: 'This transaction will be permanently removed.',
      confirmLabel: 'Delete transaction',
      onConfirm: () => handleDeleteTransaction(id)
    });
  };

  const handleExport = () => {
    const dataToExport = filteredTransactions.map(t => ({
      Date: t.date,
      Type: t.type,
      Category: t.category,
      Amount: t.amount,
      Note: t.note || '',
      Recurring: t.recurring ? 'Yes' : 'No'
    }));

    if (dataToExport.length === 0) {
      notify('No transactions match the current filters.', 'error');
      return;
    }

    const timestamp = new Date().toISOString().split('T')[0];
    exportToCSV(dataToExport, `finance-export-${timestamp}.csv`);
    notify('CSV export downloaded.');
  };

  const handleExportJSON = () => {
    const timestamp = new Date().toISOString().split('T')[0];
    const backup = {
      version: 1,
      exportedAt: new Date().toISOString(),
      transactions,
      lendingEntries
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `moneymap-backup-${timestamp}.json`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify('JSON backup downloaded.');
  };

  const handleDeleteAll = () => {
    setConfirmation({
      title: 'Delete all transactions?',
      message: `This permanently removes all ${transactions.length} transaction(s). Your lending records are not affected.`,
      confirmLabel: 'Delete everything',
      onConfirm: () => {
        setTransactions([]);
        notify('All transactions deleted.');
      }
    });
  };

  const handleClearFilters = () => {
    setSelectedMonth('all');
    setSelectedCategory('all');
    setSelectedType('all');
  };

  const handleImport = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const imported = JSON.parse(e.target.result);
        const importedTransactions = Array.isArray(imported)
          ? imported
          : imported && Array.isArray(imported.transactions) ? imported.transactions : null;
        const importedLending = !Array.isArray(imported) && Array.isArray(imported?.lendingEntries)
          ? imported.lendingEntries
          : [];

        if (!importedTransactions) {
          notify('Choose a MoneyMap backup or a JSON transaction list.', 'error');
          return;
        }

        setTransactions(current => [...importedTransactions, ...current]);
        if (importedLending.length > 0) {
          setLendingEntries(current => [...importedLending, ...current]);
        }
        notify(`Imported ${importedTransactions.length} transaction(s) and ${importedLending.length} lending record(s).`);
      } catch {
        notify('Could not import this file. Choose a valid JSON backup.', 'error');
      }
    };
    reader.onerror = () => notify('Could not read the selected file.', 'error');
    reader.readAsText(file);
    event.target.value = ''; // Reset input
  };

  const handleStatSelect = ({ month, type }) => {
    setActiveView('transactions');
    setSelectedMonth(month);
    setSelectedType(type);
    setSelectedCategory('all');
  };

  // Apply filters
  let filteredTransactions = [...transactions];
  
  // Filter by type first
  if (selectedType !== 'all') {
    filteredTransactions = filteredTransactions.filter(t => t.type === selectedType);
  }
  
  // Then filter by month and category
  filteredTransactions = filterByMonth(filteredTransactions, selectedMonth);
  filteredTransactions = filterByCategory(filteredTransactions, selectedCategory);

  // Sort by date (newest first)
  filteredTransactions.sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <div className={`app ${darkMode ? 'dark-mode' : 'light-mode'}`}>
      <Dashboard transactions={transactions} onStatSelect={handleStatSelect} />

      <div className="section-toolbar">
        <nav className="view-tabs" aria-label="MoneyMap sections">
          <button
            type="button"
            className={activeView === 'transactions' ? 'active' : ''}
            aria-current={activeView === 'transactions' ? 'page' : undefined}
            onClick={() => setActiveView('transactions')}
          >
            Transactions
            <span>{transactions.length}</span>
          </button>
          <button
            type="button"
            className={activeView === 'lending' ? 'active' : ''}
            aria-current={activeView === 'lending' ? 'page' : undefined}
            onClick={() => setActiveView('lending')}
          >
            Udhar book
          </button>
        </nav>
        <button
          className="toolbar-btn theme-toggle"
          type="button"
          onClick={() => setDarkMode(!darkMode)}
          title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {darkMode ? '☀️ Light' : '🌙 Dark'}
        </button>
      </div>

      {activeView === 'transactions' && (
        <>
          <div className="toolbar">
            <div className="toolbar-left">
              <button
                className="toolbar-btn primary"
                onClick={() => setShowForm(value => !value)}
              >
                {showForm ? '✕ Close Form' : '+ Add Transaction'}
              </button>
            </div>
            <div className="toolbar-actions">
              <button
                className="toolbar-btn secondary"
                onClick={handleClearFilters}
                disabled={selectedMonth === 'all' && selectedCategory === 'all' && selectedType === 'all'}
              >
                🔄 Clear Filters
              </button>
              <button
                className="toolbar-btn secondary"
                onClick={handleExport}
                disabled={transactions.length === 0}
              >
                📥 Export CSV
              </button>
              <button
                className="toolbar-btn secondary"
                onClick={handleExportJSON}
                disabled={transactions.length === 0 && lendingEntries.length === 0}
              >
                💾 Backup JSON
              </button>
              <label className="toolbar-btn secondary import-btn">
                📤 Import JSON
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImport}
                  style={{ display: 'none' }}
                />
              </label>
              <button
                className="toolbar-btn danger"
                onClick={handleDeleteAll}
                disabled={transactions.length === 0}
              >
                🗑️ Delete Transactions
              </button>
            </div>
          </div>

          {showForm && (
            <div className="form-container">
              <AddTransactionForm onAdd={handleAddTransaction} onNotify={notify} />
            </div>
          )}

          <Filters
            transactions={transactions}
            selectedMonth={selectedMonth}
            selectedCategory={selectedCategory}
            selectedType={selectedType}
            onMonthChange={setSelectedMonth}
            onCategoryChange={setSelectedCategory}
            onTypeChange={(type) => {
              setSelectedType(type);
              setSelectedCategory('all');
            }}
          />

          {transactions.length > 0 && (
            <div className="charts-section">
              <div className="charts-grid">
                <BarChartView transactions={filteredTransactions} />
                <div className="pie-charts">
                  <PieChartView
                    transactions={filteredTransactions}
                    type={selectedType === 'all' ? 'expense' : selectedType}
                  />
                  {selectedType === 'all' && (
                    <PieChartView transactions={filteredTransactions} type="income" />
                  )}
                </div>
              </div>
            </div>
          )}

          <TransactionList
            transactions={filteredTransactions}
            onDelete={requestTransactionDelete}
            onEdit={handleEditTransaction}
          />
        </>
      )}

      {activeView === 'lending' && (
        <LendingLedger
          entries={lendingEntries}
          onEntriesChange={setLendingEntries}
          notify={notify}
          requestConfirmation={setConfirmation}
        />
      )}

      <footer className="app-footer">
        <p>MoneyMap | Data stored locally in your browser</p>
        <p className="footer-note">
          💡 Export your JSON backup regularly to keep a copy of your data.
        </p>
      </footer>

      <Toast toast={toast} onDismiss={dismissToast} />
      <ConfirmDialog confirmation={confirmation} onClose={() => setConfirmation(null)} />
    </div>
  );
}

export default App;
