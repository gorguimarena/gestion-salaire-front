import { z } from 'zod';

// Schémas frontend qui correspondent aux schémas backend

// Company schemas
export const createCompanySchema = z.object({
  name: z.string().min(3, "Le nom de l'entreprise est requis"),
  logoUrl: z.string().nullable().optional(),
  address: z.string().nullable().optional(),
  currency: z.string().default("Fcfa"),
  primaryColor: z.string().default("#1E40AF"),
  secondaryColor: z.string().default("#2563EB"),
  adminEmail: z.string().email("Email de l'admin requis"),
  adminPassword: z.string().min(8, "Mot de passe admin doit contenir au moins 8 caractères"),
  adminFullName: z.string().min(2, "Nom complet de l'admin requis"),
});

// Employee schemas
export const contractTypeEnum = z.enum(["DAILY", "FIXED", "FEE", "HOURLY"]);

export const createEmployeeSchema = z.object({
  fullName: z.string().min(2, "Le nom complet est requis"),
  position: z.string().nullable().optional(),
  contractType: contractTypeEnum,
  salaryOrRate: z.number().positive("Le salaire doit être positif"),
  bankDetails: z.string().nullable().optional(),
  email: z.string().email("Email invalide").optional().or(z.literal("")),
  phone: z.string().optional(),
  hireDate: z.string().optional(),
});

// User schemas
export const registerSchema = z.object({
  email: z.string().email("Format d'email invalide"),
  password: z
    .string()
    .min(8, "Le mot de passe doit contenir au moins 8 caractères")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      "Le mot de passe doit contenir au moins une lettre minuscule, une majuscule et un chiffre",
    ),
  fullName: z.string().min(5, "Le nom est requis"),
  companyId: z.string(),
  roleId: z.string(),
});

export const updateUserSchema = z.object({
  fullName: z.string().min(5, "Le nom est requis").optional(),
  companyId: z.string().optional(),
  roleId: z.string().optional(),
  email: z.string().email("Format d'email invalide").optional(),
});

// Payrun schemas
export const payRunTypeEnum = z.enum(["DAILY", "WEEKLY", "MONTHLY"]);

export const createPayRunSchema = z.object({
  periodStart: z.string().refine(val => !isNaN(Date.parse(val)), "Date invalide"),
  periodEnd: z.string().refine(val => !isNaN(Date.parse(val)), "Date invalide"),
  type: payRunTypeEnum,
  companyId: z.string(),
});

// Payment schemas (à définir selon les besoins)
export const createPaymentSchema = z.object({
  payslipId: z.string(),
  employeeId: z.string(),
  amount: z.number().positive("Le montant doit être positif"),
  mode: z.enum(["CASH", "BANK_TRANSFER", "ORANGE_MONEY", "WAVE", "OTHER"]),
  note: z.string().optional(),
  receiptUrl: z.string().optional(),
});