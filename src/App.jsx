import EmiCalculator from './components/EmiCalculator.jsx'

export default function App() {
  return (
    <main className="page">
      <header>
        <p className="brand">Demo component for CreditSamadhaan</p>
        <h1>Loan EMI Calculator</h1>
        <p className="sub">Plan your monthly repayments before you borrow.</p>
      </header>
      <EmiCalculator />
      <p className="note">
        Estimates use the reducing-balance method with monthly compounding. Actual EMI may vary by lender, fees and rounding.
      </p>
    </main>
  )
}
