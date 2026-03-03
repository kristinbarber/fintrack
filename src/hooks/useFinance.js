import { useLocalStorage } from './useLocalStorage'

export const EXPENSE_CATEGORIES = [
  'Housing', 'Food', 'Transport', 'Entertainment',
  'Health', 'Education', 'Shopping', 'Utilities', 'Other',
]

export const INCOME_CATEGORIES = [
  'Salary', 'Freelance', 'Investment Returns', 'Business', 'Gift', 'Other',
]

export const INVESTMENT_TYPES = ['Stock', 'Crypto', 'ETF', 'Bonds', 'Savings', 'Real Estate', 'Other']

export function useFinance() {
  const [transactions, setTransactions] = useLocalStorage('fin_transactions', [])
  const [investments, setInvestments] = useLocalStorage('fin_investments', [])

  // --- Transactions ---
  const addTransaction = (tx) => {
    const entry = { ...tx, id: crypto.randomUUID(), date: tx.date || new Date().toISOString().split('T')[0] }
    setTransactions((prev) => [entry, ...prev])
  }

  const deleteTransaction = (id) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id))
  }

  // --- Investments ---
  const addInvestment = (inv) => {
    const entry = { ...inv, id: crypto.randomUUID(), addedDate: new Date().toISOString().split('T')[0] }
    setInvestments((prev) => [entry, ...prev])
  }

  const updateInvestment = (id, updates) => {
    setInvestments((prev) => prev.map((i) => (i.id === id ? { ...i, ...updates } : i)))
  }

  const deleteInvestment = (id) => {
    setInvestments((prev) => prev.filter((i) => i.id !== id))
  }

  // --- Derived stats ---
  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + Number(t.amount), 0)

  const totalExpenses = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount), 0)

  const totalInvested = investments
    .reduce((sum, i) => sum + Number(i.currentValue), 0)

  const netWorth = totalIncome - totalExpenses + totalInvested

  const loadSampleData = (sampleTx, sampleInv) => {
    setTransactions(sampleTx)
    setInvestments(sampleInv)
  }

  return {
    transactions,
    investments,
    addTransaction,
    deleteTransaction,
    addInvestment,
    updateInvestment,
    deleteInvestment,
    loadSampleData,
    totalIncome,
    totalExpenses,
    totalInvested,
    netWorth,
  }
}
