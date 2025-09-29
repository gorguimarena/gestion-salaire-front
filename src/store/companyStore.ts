import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Company, mockCompanies } from '@/mocks/companies';

interface CompanyState {
  companies: Company[];
  selectedCompany: Company | null;
  setSelectedCompany: (company: Company | null) => void;
  getCompanyById: (id: string) => Company | undefined;
}

export const useCompanyStore = create<CompanyState>()(
  persist(
    (set, get) => ({
      companies: mockCompanies,
      selectedCompany: null,
      setSelectedCompany: (company) => set({ selectedCompany: company }),
      getCompanyById: (id: string) => get().companies.find(c => c.id === id),
    }),
    {
      name: 'company-storage',
    }
  )
);
