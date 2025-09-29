export interface Company {
  id: string;
  name: string;
  logoUrl: string;
  address: string;
  currency: string;
  primaryColor: string;
  secondaryColor: string;
  active: boolean;
}

export const mockCompanies: Company[] = [
  {
    id: "comp1",
    name: "Entreprise A",
    logoUrl: "/logos/a.png",
    address: "Dakar, Sénégal",
    currency: "FCFA",
    primaryColor: "#1E40AF",
    secondaryColor: "#2563EB",
    active: true
  },
  {
    id: "comp2",
    name: "Entreprise B",
    logoUrl: "/logos/b.png",
    address: "Paris, France",
    currency: "EUR",
    primaryColor: "#047857",
    secondaryColor: "#10B981",
    active: true
  }
];
