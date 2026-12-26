import React, { useMemo, useState } from 'react';
import { formatCurrency, formatDate } from '../utils/helpers';
import { getOutstandingAmount, recordRepayment } from '../utils/lending';
import './LendingLedger.css';

const today = () => new Date().toISOString().split('T')[0];

function LendingLedger({ entries, onEntriesChange, notify, requestConfirmation }) {
  const [filter, setFilter] = useState('open');
  const [showForm, setShowForm] = useState(false);
  const [repaymentEntryId, setRepaymentEntryId] = useState(null);
  const [historyEntryId, setHistoryEntryId] = useState(null);
  const [repayment, setRepayment] = useState({ amount: '', date: today(), note: '' });
  const [formData, setFormData] = useState({
    direction: 'lent',
    person: '',
    amount: '',
    date: today(),
    dueDate: '',
    note: ''
  });

  const outstandingEntries = useMemo(
    () => entries.map(entry => ({ ...entry, outstanding: getOutstandingAmount(entry) })),
    [entries]
  );
  const totals = useMemo(() => outstandingEntries.reduce((result, entry) => {
    if (entry.outstanding > 0) result[entry.direction] += entry.outstanding;
    return result;
  }, { lent: 0, borrowed: 0 }), [outstandingEntries]);

  const visibleEntries = useMemo(() => outstandingEntries
    .filter(entry => {
      if (filter === 'open') return entry.outstanding > 0;
      if (filter === 'settled') return entry.outstanding === 0;
      return entry.direction === filter;
    })
    .sort((a, b) => b.date.localeCompare(a.date)), [filter, outstandingEntries]);

  const handleAddEntry = (event) => {
    event.preventDefault();
    const amount = Number(formData.amount);
    if (!formData.person.trim() || !Number.isFinite(amount) || amount <= 0) {
      notify('Enter a person and an amount greater than zero.', 'error');
      return;
    }

    const entry = {
      ...formData,
      id: Date.now(),
      person: formData.person.trim(),
      amount: Math.round(amount * 100) / 100,
      note: formData.note.trim(),
      payments: []
    };
    onEntriesChange(current => [entry, ...current]);
    setFormData({ direction: 'lent', person: '', amount: '', date: today(), dueDate: '', note: '' });
    setShowForm(false);
    notify(`${entry.direction === 'lent' ? 'Lent to' : 'Borrowed from'} ${entry.person} recorded.`);
  };

  const handleRepayment = (event, entry) => {
    event.preventDefault();
    try {
      const updatedEntry = recordRepayment(entry, repayment.amount, repayment.date, repayment.note);
      onEntriesChange(current => current.map(item => item.id === entry.id ? updatedEntry : item));
      setRepayment({ amount: '', date: today(), note: '' });
      setRepaymentEntryId(null);
      notify('Repayment recorded.');
    } catch (error) {
      notify(error.message, 'error');
    }
  };

  const requestDelete = (entry) => {
    requestConfirmation({
      title: 'Delete this record?',
      message: `The ${formatCurrency(entry.amount)} ${entry.direction} record for ${entry.person} will be permanently removed.`,
      confirmLabel: 'Delete record',
      onConfirm: () => {
        onEntriesChange(current => current.filter(item => item.id !== entry.id));
        notify('Record deleted.');
      }
    });
  };

  const filters = [
    { value: 'open', label: 'Open' },
    { value: 'lent', label: 'You lent' },
    { value: 'borrowed', label: 'You borrowed' },
    { value: 'settled', label: 'Settled' }
  ];

  return (
    <section className="lending-ledger" aria-labelledby="lending-title">
      <header className="ledger-header">
        <div>
          <p className="ledger-eyebrow">PERSONAL LEDGER</p>
          <h2 id="lending-title">Udhar book</h2>
          <p>Keep track of money you lend and borrow. Records stay in this browser.</p>
        </div>
        <button
          className="ledger-add-button"
          type="button"
          onClick={() => setShowForm(value => !value)}
        >
          {showForm ? 'Close form' : '+ Add a record'}
        </button>
      </header>

      <div className="ledger-summary">
        <article className="ledger-summary-card lent-summary">
          <span>You lent</span>
          <strong>{formatCurrency(totals.lent)}</strong>
          <small>Still owed to you</small>
        </article>
        <article className="ledger-summary-card borrowed-summary">
          <span>You borrowed</span>
          <strong>{formatCurrency(totals.borrowed)}</strong>
          <small>You still owe</small>
        </article>
        <article className="ledger-summary-card net-summary">
          <span>Net outstanding</span>
          <strong>{formatCurrency(totals.lent - totals.borrowed)}</strong>
          <small>Lent minus borrowed</small>
        </article>
      </div>

      {showForm && (
        <form className="ledger-form" onSubmit={handleAddEntry}>
          <h3>Add a lending record</h3>
          <fieldset className="ledger-direction">
            <legend>What happened?</legend>
            <button
              type="button"
              className={formData.direction === 'lent' ? 'selected' : ''}
              aria-pressed={formData.direction === 'lent'}
              onClick={() => setFormData(current => ({ ...current, direction: 'lent' }))}
            >
              I lent money
            </button>
            <button
              type="button"
              className={formData.direction === 'borrowed' ? 'selected' : ''}
              aria-pressed={formData.direction === 'borrowed'}
              onClick={() => setFormData(current => ({ ...current, direction: 'borrowed' }))}
            >
              I borrowed money
            </button>
          </fieldset>
          <div className="ledger-form-grid">
            <label>
              Person
              <input
                autoComplete="name"
                value={formData.person}
                onChange={event => setFormData(current => ({ ...current, person: event.target.value }))}
                placeholder="Person's name"
                required
              />
            </label>
            <label>
              Amount ($)
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={formData.amount}
                onChange={event => setFormData(current => ({ ...current, amount: event.target.value }))}
                placeholder="0.00"
                required
              />
            </label>
            <label>
              Date
              <input
                type="date"
                value={formData.date}
                onChange={event => setFormData(current => ({ ...current, date: event.target.value }))}
                required
              />
            </label>
            <label>
              Due date <span className="optional-label">Optional</span>
              <input
                type="date"
                value={formData.dueDate}
                onChange={event => setFormData(current => ({ ...current, dueDate: event.target.value }))}
              />
            </label>
            <label className="ledger-note-field">
              Note <span className="optional-label">Optional</span>
              <input
                value={formData.note}
                onChange={event => setFormData(current => ({ ...current, note: event.target.value }))}
                placeholder="Add a short note"
                maxLength="160"
              />
            </label>
          </div>
          <div className="ledger-form-actions">
            <button type="button" className="ledger-cancel-button" onClick={() => setShowForm(false)}>
              Cancel
            </button>
            <button type="submit" className="ledger-submit-button">Save record</button>
          </div>
        </form>
      )}

      <div className="ledger-list-toolbar">
        <div className="ledger-filters" role="group" aria-label="Filter lending records">
          {filters.map(item => (
            <button
              key={item.value}
              type="button"
              className={filter === item.value ? 'active' : ''}
              aria-pressed={filter === item.value}
              onClick={() => setFilter(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <span>{visibleEntries.length} {visibleEntries.length === 1 ? 'record' : 'records'}</span>
      </div>

      {visibleEntries.length === 0 ? (
        <div className="ledger-empty">
          <div aria-hidden="true">📒</div>
          <h3>{filter === 'settled' ? 'No settled records yet' : 'Your book is clear'}</h3>
          <p>
            {filter === 'settled'
              ? 'Records will show here after they have been fully repaid.'
              : 'Add a record when you lend or borrow money.'}
          </p>
          {filter !== 'settled' && (
            <button type="button" className="ledger-submit-button" onClick={() => setShowForm(true)}>
              Add your first record
            </button>
          )}
        </div>
      ) : (
        <div className="ledger-entry-list">
          {visibleEntries.map(entry => {
            const isSettled = entry.outstanding === 0;
            const overdue = !isSettled && entry.dueDate && entry.dueDate < today();

            return (
              <article key={entry.id} className={`ledger-entry ${entry.direction}`}>
                <div className="entry-main">
                  <div className="entry-person">
                    <span className="entry-avatar" aria-hidden="true">
                      {entry.person.trim().charAt(0).toUpperCase()}
                    </span>
                    <div>
                      <h3>{entry.person}</h3>
                      <span className={`entry-direction ${entry.direction}`}>
                        {entry.direction === 'lent' ? 'You lent' : 'You borrowed'}
                      </span>
                    </div>
                  </div>
                  <div className="entry-balance">
                    <strong>{formatCurrency(entry.outstanding)}</strong>
                    <span>{isSettled ? 'Settled' : 'Outstanding'}</span>
                  </div>
                </div>

                <div className="entry-details">
                  <span>Original: {formatCurrency(entry.amount)}</span>
                  <span>Since {formatDate(entry.date)}</span>
                  {entry.dueDate && <span>Due {formatDate(entry.dueDate)}</span>}
                  {overdue && <span className="entry-overdue">Overdue</span>}
                </div>
                {entry.note && <p className="entry-note">{entry.note}</p>}

                <div className="entry-actions">
                  {!isSettled && (
                    <button
                      type="button"
                      className="entry-payment-button"
                      onClick={() => {
                        setRepaymentEntryId(entry.id === repaymentEntryId ? null : entry.id);
                        setRepayment({ amount: '', date: today(), note: '' });
                      }}
                    >
                      {entry.direction === 'lent' ? 'Record repayment' : 'Make a payment'}
                    </button>
                  )}
                  {(entry.payments || []).length > 0 && (
                    <button
                      type="button"
                      className="entry-history-button"
                      aria-expanded={historyEntryId === entry.id}
                      onClick={() => setHistoryEntryId(historyEntryId === entry.id ? null : entry.id)}
                    >
                      {historyEntryId === entry.id ? 'Hide history' : `Payments (${entry.payments.length})`}
                    </button>
                  )}
                  <button type="button" className="entry-delete-button" onClick={() => requestDelete(entry)}>
                    Delete
                  </button>
                </div>

                {repaymentEntryId === entry.id && (
                  <form className="repayment-form" onSubmit={event => handleRepayment(event, entry)}>
                    <label>
                      Payment amount ($)
                      <input
                        autoFocus
                        type="number"
                        min="0.01"
                        max={entry.outstanding.toFixed(2)}
                        step="0.01"
                        value={repayment.amount}
                        onChange={event => setRepayment(current => ({ ...current, amount: event.target.value }))}
                        placeholder={`Up to ${entry.outstanding.toFixed(2)}`}
                        required
                      />
                    </label>
                    <label>
                      Payment date
                      <input
                        type="date"
                        value={repayment.date}
                        onChange={event => setRepayment(current => ({ ...current, date: event.target.value }))}
                        required
                      />
                    </label>
                    <label>
                      Note <span className="optional-label">Optional</span>
                      <input
                        value={repayment.note}
                        onChange={event => setRepayment(current => ({ ...current, note: event.target.value }))}
                        placeholder="Cash, bank transfer..."
                        maxLength="120"
                      />
                    </label>
                    <div className="repayment-actions">
                      <button type="button" className="ledger-cancel-button" onClick={() => setRepaymentEntryId(null)}>
                        Cancel
                      </button>
                      <button type="submit" className="ledger-submit-button">Save payment</button>
                    </div>
                  </form>
                )}

                {historyEntryId === entry.id && (
                  <ol className="entry-payment-history">
                    {entry.payments.map((payment, index) => (
                      <li key={`${payment.date}-${index}`}>
                        <span>{formatDate(payment.date)}{payment.note ? ` · ${payment.note}` : ''}</span>
                        <strong>{formatCurrency(payment.amount)}</strong>
                      </li>
                    ))}
                  </ol>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default LendingLedger;
