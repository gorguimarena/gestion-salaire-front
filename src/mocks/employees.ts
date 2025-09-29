export interface Employee {
  id: string;
  companyId: string;
  fullName: string;
  position: string;
  contractType: 'FIXED' | 'DAILY' | 'HOURLY';
  salaryOrRate: number;
  active: boolean;
  email?: string;
  phone?: string;
  hireDate?: string;
}

export const mockEmployees: Employee[] = [
  {
    id: "emp1",
    companyId: "comp1",
    fullName: "Aliou Diop",
    position: "Développeur",
    contractType: "FIXED",
    salaryOrRate: 250000,
    active: true,
    email: "aliou.diop@entreprise-a.com",
    phone: "+221 77 123 45 67",
    hireDate: "2024-01-15"
  },
  {
    id: "emp2",
    companyId: "comp1",
    fullName: "Mariam Ba",
    position: "Comptable",
    contractType: "DAILY",
    salaryOrRate: 10000,
    active: true,
    email: "mariam.ba@entreprise-a.com",
    phone: "+221 77 234 56 78",
    hireDate: "2024-03-10"
  },
  {
    id: "emp3",
    companyId: "comp1",
    fullName: "Ibrahima Sow",
    position: "Agent de caisse",
    contractType: "HOURLY",
    salaryOrRate: 2000,
    active: false,
    email: "ibrahima.sow@entreprise-a.com",
    phone: "+221 77 345 67 89",
    hireDate: "2023-11-20"
  },
  {
    id: "emp4",
    companyId: "comp1",
    fullName: "Fatou Ndiaye",
    position: "Responsable RH",
    contractType: "FIXED",
    salaryOrRate: 300000,
    active: true,
    email: "fatou.ndiaye@entreprise-a.com",
    phone: "+221 77 456 78 90",
    hireDate: "2023-06-01"
  },
  {
    id: "emp5",
    companyId: "comp2",
    fullName: "Jean Dupont",
    position: "Chef de projet",
    contractType: "FIXED",
    salaryOrRate: 3500,
    active: true,
    email: "jean.dupont@entreprise-b.com",
    phone: "+33 6 12 34 56 78",
    hireDate: "2023-09-01"
  },
  {
    id: "emp6",
    companyId: "comp2",
    fullName: "Marie Martin",
    position: "Designer",
    contractType: "FIXED",
    salaryOrRate: 2800,
    active: true,
    email: "marie.martin@entreprise-b.com",
    phone: "+33 6 23 45 67 89",
    hireDate: "2024-02-15"
  }
];
