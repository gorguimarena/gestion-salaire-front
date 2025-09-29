export interface Payment {
  id: string;
  payslipId: string;
  employeeId: string;
  companyId: string;
  amount: number;
  mode: 'CASH' | 'BANK_TRANSFER' | 'ORANGE_MONEY' | 'WAVE' | 'OTHER';
  note?: string;
  receiptUrl?: string;
  createdAt: string;
}

export const mockPayments: Payment[] = [
  {
    id: "pay1",
    payslipId: "ps1",
    employeeId: "emp1",
    companyId: "comp1",
    amount: 200000,
    mode: "BANK_TRANSFER",
    note: "Salaire Septembre - Virement bancaire",
    createdAt: "2025-09-29"
  },
  {
    id: "pay2",
    payslipId: "ps3",
    employeeId: "emp4",
    companyId: "comp1",
    amount: 240000,
    mode: "BANK_TRANSFER",
    note: "Salaire Septembre",
    createdAt: "2025-09-29"
  },
  {
    id: "pay3",
    payslipId: "ps2",
    employeeId: "emp2",
    companyId: "comp1",
    amount: 100000,
    mode: "ORANGE_MONEY",
    note: "Acompte Septembre",
    createdAt: "2025-09-28"
  }
];
