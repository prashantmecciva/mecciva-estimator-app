export type Role = 'ADMIN' | 'ESTIMATOR' | 'END_USER' | 'CLIENT';
export type Status = 'DRAFT' | 'SENT' | 'ACCEPTED' | 'REJECTED';
export type TierBadge = 'STARTER' | 'PRO' | 'ELITE';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  createdAt: string;
}

export interface CatalogItem {
  id: string;
  itemNumber: string;
  description: string;
  unit: string;
  listPrice: number;
  category: string;
  isActive: boolean;
}

export interface LineItem {
  id?: string;
  lineNumber: number;
  itemNumber: string;
  description: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  totalPrice: number;
  sortOrder: number;
  catalogItemId?: string;
}

export interface Estimate {
  id: string;
  mcqReference: string;
  projectName: string;
  clientName?: string;
  clientEmail?: string;
  status: Status;
  discountPct: number;
  taxRate: number;
  subtotal: number;
  discount: number;
  netAmount: number;
  taxAmount: number;
  total: number;
  shareToken: string;
  validUntil: string;
  notes?: string;
  wizardData?: any;
  xpEarned: number;
  tierBadge?: TierBadge;
  lineItems: LineItem[];
  createdAt: string;
  updatedAt: string;
}

export interface WizardData {
  projectName: string;
  contactName: string;
  contactEmail: string;
  systemTypes: string[];
  finishType: string;
  customColor: string;
  thermalBreak: boolean;
  quantities: Record<string, number>;
  accessories: Record<string, number>;
  notes: string;
  glassByOthers: boolean;
  shopDrawings: boolean;
  specialFinishNotes: string;
}

export interface Analytics {
  totalQuotes: number;
  pipelineValue: number;
  avgQuote: number;
  winRate: number;
  statusCounts: Record<Status, number>;
}

export interface PriceHistory {
  id: string;
  catalogItemId: string;
  oldPrice: number;
  newPrice: number;
  changedBy: string | null;
  source: string;
  createdAt: string;
}

export interface ActivityLogEntry {
  id: string;
  userId: string | null;
  user?: { name: string; email: string; role: string };
  action: string;
  entityType: string | null;
  entityId: string | null;
  details: any;
  createdAt: string;
}

export interface EstimateVersion {
  id: string;
  estimateId: string;
  version: number;
  data: any;
  changedBy: string | null;
  changeNotes: string | null;
  createdAt: string;
}

export interface ValidationResult {
  completeness: { score: number; missing: string[]; suggestions: string[] };
  quantityRatios: { status: string; checks: { label: string; value: string; status: string }[] };
  priceAlerts: { status: string; alerts: string[] };
  specCompliance: { status: string; checks: { label: string; passed: boolean }[] };
}

export interface ImportValidationResult {
  validItems: number;
  duplicates: {
    itemNumber: string;
    existingPrice: number;
    newPrice: number;
    existingDescription: string;
    newDescription: string;
    hasChanges: boolean;
  }[];
  errors: { row: number; itemNumber: string; errors: string[] }[];
  newItems: any[];
  summary: { total: number; valid: number; duplicates: number; errors: number };
}

export interface MonthlyData {
  month: string;
  count: number;
  value: number;
}

export interface TopItem {
  itemNumber: string;
  timesQuoted: number;
  totalQuantity: number;
  totalValue: number;
}

export interface EstimatorPerformance {
  name: string;
  role: string;
  quotesCreated: number;
  totalValue: number;
  winRate: number;
  avgSize: number;
}
