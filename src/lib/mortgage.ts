/** Published figures behind the calculator. Sources and dates are shown on the page. */
export const RATES = { fixed: 3.99, fixedYears: 3, after: 5.97, defaultYears: 25, defaultDown: 20, maxYears: 25 };

/** Monthly payment on a repayment loan. */
export function monthly(loan: number, rate: number, years: number) {
  const n = years * 12, r = rate / 1200;
  if (loan <= 0 || n <= 0) return 0;
  return r === 0 ? loan / n : (loan * r) / (1 - (1 + r) ** -n);
}

export interface Year { year: number; principal: number; interest: number; balance: number }

export function schedule(loan: number, rate: number, years: number): Year[] {
  const pay = monthly(loan, rate, years), r = rate / 1200;
  let balance = loan;
  return Array.from({ length: years }, (_, i) => {
    let principal = 0, interest = 0;
    for (let m = 0; m < 12; m++) {
      const due = balance * r;
      interest += due;
      principal += pay - due;
      balance -= pay - due;
    }
    return { year: i + 1, principal, interest, balance: Math.max(0, balance) };
  });
}

/** Smallest down payment, in percent, the Central Bank allows on a first home (Circular 31/2013). */
export const minDown = (price: number) => (price > 5_000_000 ? { expat: 30, national: 25 } : { expat: 20, national: 15 });

/** Cash needed at transfer for a ready home on the Abu Dhabi mainland. */
export function dayOne(price: number, down: number) {
  const loan = price - down, vat = 1.05;
  const rows = {
    deposit: down,
    registration: price * 0.02,
    mortgage: loan > 0 ? Math.max(1000, loan * 0.001) * vat : 0,
    dari: 473,
    agency: price * 0.02 * vat,
    valuation: loan > 0 ? 2625 : 0,
  };
  return { ...rows, total: Object.values(rows).reduce((a, b) => a + b, 0) };
}
