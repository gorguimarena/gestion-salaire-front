import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useCompanyStore } from './companyStore.js';

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      selectedCompany: null,
      login: (user, token) => set({ user, token, isAuthenticated: true }),
      logout: () => {
        set({ user: null, token: null, isAuthenticated: false, selectedCompany: null });
        useCompanyStore.getState().setSelectedCompany(null);
      },
      setSelectedCompany: (company) => set({ selectedCompany: company }),
      getEffectiveCompanyId: () => {
        const { user, selectedCompany } = get();
        return selectedCompany?.id || user?.companyId;
      },
    }),
    {
      name: 'auth-storage',
    }
  )
);

export { useAuthStore };