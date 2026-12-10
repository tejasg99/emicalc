# Loan EMI Calculator

React + Vite. Inputs for loan amount, interest rate and tenure (years/months) with live validation; outputs monthly EMI, total interest and total payable.

```
npm install
npm run dev      # start dev server
npm test         # unit tests for EMI maths + validation
npm run build    # production build
```

- `src/utils/emi.js` – pure EMI formula, parsing, validation (`EMI = P·r·(1+r)^n / ((1+r)^n − 1)`, r = rate/12/100; 0% handled separately)
- `src/components/EmiCalculator.jsx` – the reusable component (`defaultAmount`, `defaultRate`, `defaultTenure` props)
- Validation: amount ₹10,000–₹10 crore, rate 1–40%, tenure 1–30 yrs / 1–360 months (whole numbers). Errors show after a field is blurred; results hide while input is invalid.
