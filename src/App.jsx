import { useState } from 'react'
import Layout from './components/Layout'
import Dashboard from './components/Dashboard'
import Transactions from './components/Transactions'
import Investments from './components/Investments'
import Insights from './components/Insights'
import { useFinance } from './hooks/useFinance'
import { sampleTransactions, sampleInvestments } from './data/sampleData'

export default function App() {
  const [page, setPage] = useState('dashboard')
  const finance = useFinance()

  const handleLoadSample = () => {
    if (
      finance.transactions.length > 0 || finance.investments.length > 0
        ? window.confirm('This will replace all existing data with sample data. Continue?')
        : true
    ) {
      finance.loadSampleData(sampleTransactions, sampleInvestments)
    }
  }

  const renderPage = () => {
    switch (page) {
      case 'dashboard':
        return <Dashboard {...finance} />
      case 'transactions':
        return (
          <Transactions
            transactions={finance.transactions}
            onAdd={finance.addTransaction}
            onDelete={finance.deleteTransaction}
          />
        )
      case 'investments':
        return (
          <Investments
            investments={finance.investments}
            onAdd={finance.addInvestment}
            onUpdate={finance.updateInvestment}
            onDelete={finance.deleteInvestment}
          />
        )
      case 'insights':
        return <Insights transactions={finance.transactions} investments={finance.investments} />
      default:
        return null
    }
  }

  return (
    <Layout page={page} onNavigate={setPage} onLoadSample={handleLoadSample}>
      {renderPage()}
    </Layout>
  )
}
