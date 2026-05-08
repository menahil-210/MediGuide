import { createSlice } from '@reduxjs/toolkit';

const storedTransactions = localStorage.getItem('mediguide-wallet-transactions');
const transactions = storedTransactions ? JSON.parse(storedTransactions) : [];
const monthlyDebit = transactions
  .filter((transaction) => transaction.type === 'debit')
  .reduce((total, transaction) => total + Number(transaction.amount), 0);
const monthlyCredit = transactions
  .filter((transaction) => transaction.type === 'credit')
  .reduce((total, transaction) => total + Number(transaction.amount), 0);

const initialState = {
  balance: monthlyCredit - monthlyDebit,
  monthlyDebit,
  monthlyCredit,
  transactions,
};

const walletSlice = createSlice({
  name: 'wallet',
  initialState,
  reducers: {
    recordTransaction(state, action) {
      const transaction = {
        id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        date: new Date().toISOString(),
        description: '',
        ...action.payload,
        amount: Number(action.payload.amount),
      };
      state.transactions.unshift(transaction);
      if (transaction.type === 'credit') {
        state.monthlyCredit += transaction.amount;
        state.balance += transaction.amount;
      } else {
        state.monthlyDebit += transaction.amount;
        state.balance -= transaction.amount;
      }
      localStorage.setItem('mediguide-wallet-transactions', JSON.stringify(state.transactions));
    },
  },
});

export const { recordTransaction } = walletSlice.actions;
export default walletSlice.reducer;
