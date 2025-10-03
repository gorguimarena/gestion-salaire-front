import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { companiesApi } from '../api/companies.js';

const useCompanyStore = create(
  persist(
    (set, get) => ({
      companies: [],
      selectedCompany: null,
      loading: false,
      error: null,
      setSelectedCompany: (company) => set({ selectedCompany: company }),
      getCompanyById: (id) => get().companies.find(c => c.id === id),

      fetchCompanies: async () => {
        set({ loading: true, error: null });
        try {
          const companies = await companiesApi.getAll();
          set({ companies, loading: false });
        } catch (error) {
          set({ error: error.message || 'Failed to fetch companies', loading: false });
        }
      },

      createCompany: async (companyData) => {
        set({ loading: true, error: null });
        try {
          const newCompany = await companiesApi.create(companyData);
          set((state) => ({
            companies: [...state.companies, newCompany],
            loading: false
          }));
        } catch (error) {
          set({ error: error.message || 'Failed to create company', loading: false });
        }
      },

      updateCompany: async (id, companyData) => {
        set({ loading: true, error: null });
        try {
          const updatedCompany = await companiesApi.update(id, companyData);
          set((state) => ({
            companies: state.companies.map(c => c.id === id ? updatedCompany : c),
            selectedCompany: state.selectedCompany?.id === id ? updatedCompany : state.selectedCompany,
            loading: false
          }));
        } catch (error) {
          set({ error: error.message || 'Failed to update company', loading: false });
        }
      },

      deleteCompany: async (id) => {
        set({ loading: true, error: null });
        try {
          await companiesApi.delete(id);
          set((state) => ({
            companies: state.companies.filter(c => c.id !== id),
            selectedCompany: state.selectedCompany?.id === id ? null : state.selectedCompany,
            loading: false
          }));
        } catch (error) {
          set({ error: error.message || 'Failed to delete company', loading: false });
        }
      },
    }),
    {
      name: 'company-storage',
      partialize: (state) => ({
        companies: state.companies,
        selectedCompany: state.selectedCompany,
      }),
    }
  )
);

export { useCompanyStore };