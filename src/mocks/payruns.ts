export interface PayRun {
  id: string;
  companyId: string;
  periodStart: string;
  periodEnd: string;
  type: 'MONTHLY' | 'WEEKLY' | 'DAILY';
  status: 'DRAFT' | 'APPROVED' | 'CLOSED';
  createdAt: string;
}

export interface Payslip {
  id: string;
  employeeId: string;
  payRunId: string;
  companyId: string;
  gross: number;
  deductions: number;
  netPay: number;
  status: 'DRAFT' | 'APPROVED' | 'PAID' | 'PARTIAL' | 'PENDING';
  createdAt: string;
}

export const mockPayRuns: PayRun[] = [
  {
    id: "pr1",
    companyId: "comp1",
    periodStart: "2025-09-01",
    periodEnd: "2025-09-30",
    type: "MONTHLY",
    status: "APPROVED",
    createdAt: "2025-09-25"
  },
  {
    id: "pr2",
    companyId: "comp2",
    periodStart: "2025-09-01",
    periodEnd: "2025-09-30",
    type: "MONTHLY",
    status: "DRAFT",
    createdAt: "2025-09-26"
  },
  {
    id: "pr3",
    companyId: "comp1",
    periodStart: "2025-08-01",
    periodEnd: "2025-08-31",
    type: "MONTHLY",
    status: "CLOSED",
    createdAt: "2025-08-25"
  }
];

export const mockPayslips: Payslip[] = [
  {
    id: "ps1",
    employeeId: "emp1",
    payRunId: "pr1",
    companyId: "comp1",
    gross: 250000,
    deductions: 50000,
    netPay: 200000,
    status: "APPROVED",
    createdAt: "2025-09-25"
  },
  {
    id: "ps2",
    employeeId: "emp2",
    payRunId: "pr1",
    companyId: "comp1",
    gross: 220000,
    deductions: 44000,
    netPay: 176000,
    status: "PENDING",
    createdAt: "2025-09-25"
  },
  {
    id: "ps3",
    employeeId: "emp4",
    payRunId: "pr1",
    companyId: "comp1",
    gross: 300000,
    deductions: 60000,
    netPay: 240000,
    status: "APPROVED",
    createdAt: "2025-09-25"
  },
  {
    id: "ps4",
    employeeId: "emp5",
    payRunId: "pr2",
    companyId: "comp2",
    gross: 3500,
    deductions: 700,
    netPay: 2800,
    status: "DRAFT",
    createdAt: "2025-09-26"
  },
  {
    id: "ps5",
    employeeId: "emp6",
    payRunId: "pr2",
    companyId: "comp2",
    gross: 2800,
    deductions: 560,
    netPay: 2240,
    status: "DRAFT",
    createdAt: "2025-09-26"
  }
];
