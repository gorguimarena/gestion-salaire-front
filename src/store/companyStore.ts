import { create } from 'zustand';

interface Company {
  id: string;
  name: string;
  primaryColor: string;
  secondaryColor: string;
  logo?: string;
}

interface CompanyState {
  selectedCompany: Company | null;
  companies: Company[];
  setSelectedCompany: (company: Company) => void;
  setCompanies: (companies: Company[]) => void;
}

export const useCompanyStore = create<CompanyState>((set) => ({
  selectedCompany: null,
  companies: [],
  setSelectedCompany: (company) => set({ selectedCompany: company }),
  setCompanies: (companies) => set({ companies }),
}));
