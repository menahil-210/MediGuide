import { Award, FileText, Plus, ReceiptText } from 'lucide-react';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { recordTransaction } from '../features/wallet/walletSlice';
import {
  generateInteractionReport,
  generateMedicineReport,
  generateMonthlyExpenseStatement,
  generateSafetyCertificate,
} from '../utils/pdfGenerators';

export default function ReportsFinancePage() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const { cabinet, interactionResult } = useSelector((state) => state.medicines);
  const wallet = useSelector((state) => state.wallet);
  const [form, setForm] = useState({
    type: 'debit',
    description: '',
    amount: '',
  });

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function submitTransaction(event) {
    event.preventDefault();
    dispatch(recordTransaction(form));
    setForm({ type: 'debit', description: '', amount: '' });
  }

  return (
    <div className="space-y-5">
      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <p className="text-sm font-semibold text-primary-700 dark:text-primary-100">
          Reports and finance
        </p>
        <h1 className="mt-1 text-2xl font-bold">PDF Center</h1>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <button
            className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-primary-600 px-4 text-sm font-semibold text-white hover:bg-primary-700"
            onClick={() => generateMedicineReport({ user, cabinet, interactionResult })}
            type="button"
          >
            <FileText size={18} />
            Medicine Report
          </button>
          <button
            className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-primary-600 px-4 text-sm font-semibold text-white hover:bg-primary-700"
            onClick={() => generateMonthlyExpenseStatement({ user, ...wallet })}
            type="button"
          >
            <ReceiptText size={18} />
            Expense Statement
          </button>
          <button
            className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-primary-600 px-4 text-sm font-semibold text-white hover:bg-primary-700"
            onClick={() => generateInteractionReport({ user, interactionResult })}
            type="button"
          >
            <FileText size={18} />
            Interaction Report
          </button>
          <button
            className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950"
            onClick={() => generateSafetyCertificate({ user })}
            type="button"
          >
            <Award size={18} />
            Certificate
          </button>
        </div>
      </section>

      <section className="grid gap-5 lg:grid-cols-[0.8fr_1.2fr]">
        <form
          className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900"
          onSubmit={submitTransaction}
        >
          <h2 className="text-lg font-bold">Log debit / credit</h2>
          <div className="mt-4 space-y-4">
            <label className="block">
              <span className="text-sm font-medium">Type</span>
              <select
                className="mt-1 h-11 w-full rounded-md border border-slate-200 px-3 text-sm outline-none focus:border-primary-500 dark:border-slate-700 dark:bg-slate-800"
                name="type"
                value={form.type}
                onChange={updateField}
              >
                <option value="debit">Debit - medicine purchase</option>
                <option value="credit">Credit - reimbursement</option>
              </select>
            </label>
            <label className="block">
              <span className="text-sm font-medium">Description</span>
              <input
                className="mt-1 h-11 w-full rounded-md border border-slate-200 px-3 text-sm outline-none focus:border-primary-500 dark:border-slate-700 dark:bg-slate-800"
                name="description"
                value={form.description}
                onChange={updateField}
                placeholder="Metformin refill"
                required
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium">Amount</span>
              <input
                className="mt-1 h-11 w-full rounded-md border border-slate-200 px-3 text-sm outline-none focus:border-primary-500 dark:border-slate-700 dark:bg-slate-800"
                min="1"
                name="amount"
                type="number"
                value={form.amount}
                onChange={updateField}
                placeholder="1500"
                required
              />
            </label>
            <button className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-primary-600 px-4 text-sm font-semibold text-white hover:bg-primary-700">
              <Plus size={18} />
              Add transaction
            </button>
          </div>
        </form>

        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg bg-rose-50 p-3 text-rose-700 dark:bg-rose-500/10 dark:text-rose-100">
              <p className="text-xs font-bold uppercase">Debit</p>
              <p className="mt-2 text-xl font-bold">Rs. {wallet.monthlyDebit.toLocaleString()}</p>
            </div>
            <div className="rounded-lg bg-primary-50 p-3 text-primary-700 dark:bg-primary-500/10 dark:text-primary-100">
              <p className="text-xs font-bold uppercase">Credit</p>
              <p className="mt-2 text-xl font-bold">Rs. {wallet.monthlyCredit.toLocaleString()}</p>
            </div>
            <div className="rounded-lg bg-slate-100 p-3 text-slate-700 dark:bg-slate-800 dark:text-slate-100">
              <p className="text-xs font-bold uppercase">Net</p>
              <p className="mt-2 text-xl font-bold">Rs. {wallet.balance.toLocaleString()}</p>
            </div>
          </div>
          <div className="mt-5 overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800">
            {wallet.transactions.length ? (
              wallet.transactions.map((transaction) => (
                <div
                  className="grid gap-2 border-b border-slate-200 p-3 text-sm last:border-b-0 dark:border-slate-800 sm:grid-cols-[1fr_90px_110px]"
                  key={transaction.id}
                >
                  <span className="font-semibold">{transaction.description}</span>
                  <span className="capitalize text-slate-500 dark:text-slate-400">
                    {transaction.type}
                  </span>
                  <span className="font-bold">Rs. {transaction.amount.toLocaleString()}</span>
                </div>
              ))
            ) : (
              <p className="p-3 text-sm text-slate-500 dark:text-slate-400">
                No transactions logged yet.
              </p>
            )}
          </div>
        </section>
      </section>
    </div>
  );
}
