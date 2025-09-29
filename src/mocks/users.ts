export interface User {
  id: string;
  fullName: string;
  email: string;
  password: string;
  role: 'SUPER_ADMIN' | 'ADMIN' | 'CASHIER';
  companyId?: string;
}

export const mockUsers: User[] = [
  {
    id: "super1",
    fullName: "Super Admin",
    email: "super@system.com",
    password: "123456",
    role: "SUPER_ADMIN"
  },
  {
    id: "admin1",
    fullName: "Admin Entreprise A",
    email: "admin@entreprise-a.com",
    password: "123456",
    role: "ADMIN",
    companyId: "comp1"
  },
  {
    id: "admin2",
    fullName: "Admin Entreprise B",
    email: "admin@entreprise-b.com",
    password: "123456",
    role: "ADMIN",
    companyId: "comp2"
  },
  {
    id: "cashier1",
    fullName: "Caissier Entreprise A",
    email: "cashier@entreprise-a.com",
    password: "123456",
    role: "CASHIER",
    companyId: "comp1"
  },
  {
    id: "cashier2",
    fullName: "Caissier Entreprise B",
    email: "cashier@entreprise-b.com",
    password: "123456",
    role: "CASHIER",
    companyId: "comp2"
  }
];
