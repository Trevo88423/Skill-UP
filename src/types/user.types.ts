// User role in the learning journey
export type UserRole =
  | 'business_owner'    // Learning to do their own books
  | 'bookkeeper'        // Professional upskilling
  | 'employee'          // Managing finances for employer
  | 'student';          // Learning accounting theory

// Business structure types (Australian)
export type BusinessStructure =
  | 'sole_trader'
  | 'company'
  | 'partnership'
  | 'trust';

// Industry categories
export type Industry =
  | 'trades_construction'
  | 'professional_services'
  | 'retail'
  | 'hospitality'
  | 'ecommerce'
  | 'healthcare'
  | 'manufacturing'
  | 'other';

// Industry display names
export const INDUSTRY_LABELS: Record<Industry, string> = {
  trades_construction: 'Trades & Construction',
  professional_services: 'Professional Services',
  retail: 'Retail',
  hospitality: 'Hospitality',
  ecommerce: 'E-commerce',
  healthcare: 'Healthcare',
  manufacturing: 'Manufacturing',
  other: 'Other'
};

// Role display names and descriptions
export const ROLE_INFO: Record<UserRole, { label: string; description: string }> = {
  business_owner: {
    label: 'Business Owner',
    description: 'Learning to manage my own books and finances'
  },
  bookkeeper: {
    label: 'Bookkeeper / Accountant',
    description: 'Upskilling or refreshing my professional knowledge'
  },
  employee: {
    label: 'Employee',
    description: 'Managing finances or accounts for my employer'
  },
  student: {
    label: 'Student',
    description: 'Learning accounting concepts and theory'
  }
};

// Business context - optional details about user's business
export interface BusinessContext {
  name: string;
  industry: Industry;
  industryOther?: string;  // If industry is 'other'
  structure: BusinessStructure;
  registeredForGST: boolean | null;  // null = not sure
  employeeCount?: number;
  description?: string;  // Free text: "We install kitchens and bathrooms"
  typicalTransactions?: string[];  // Common transaction types
}

// Accounting software connection status
export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error';

// Xero connection details
export interface XeroConnection {
  status: ConnectionStatus;
  tenantId?: string;
  tenantName?: string;
  connectedAt?: string;
  expiresAt?: string;
  scopes?: string[];
  error?: string;
}

// Privacy settings for data sharing with AI
export interface PrivacySettings {
  shareBusinessName: boolean;
  shareTransactionAmounts: boolean;
  shareContactNames: boolean;  // If false, anonymize to "Supplier A"
  shareInvoiceDetails: boolean;
}

// Complete user context
export interface UserContext {
  // Basic info
  displayName: string;
  role: UserRole;

  // Business context (optional)
  hasBusiness: boolean;
  business?: BusinessContext;

  // Accounting software connections (optional)
  xeroConnection?: XeroConnection;

  // Privacy preferences
  privacySettings: PrivacySettings;

  // Onboarding status
  onboardingCompleted: boolean;
  onboardingCompletedAt?: string;
}

// Default privacy settings
export const DEFAULT_PRIVACY_SETTINGS: PrivacySettings = {
  shareBusinessName: true,
  shareTransactionAmounts: true,
  shareContactNames: false,  // Anonymize by default
  shareInvoiceDetails: false
};

// Default user context (pre-onboarding)
export const DEFAULT_USER_CONTEXT: Partial<UserContext> = {
  hasBusiness: false,
  privacySettings: DEFAULT_PRIVACY_SETTINGS,
  onboardingCompleted: false
};
