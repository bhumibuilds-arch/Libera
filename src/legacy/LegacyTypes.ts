/**
 * Libera - Legacy Monolithic Data Types
 * Reflects traditional monolithic architecture prior to Graftcode modernization
 */

export interface LegacyBook {
  id: string;
  isbn: string;
  title: string;
  author: string;
  category: string;
  totalCopies: number;
  availableCopies: number;
  publishedYear: number;
  shelfLocation: string;
}

export interface LegacyMember {
  id: string;
  name: string;
  email: string;
  phone: string;
  membershipType: 'Student' | 'Faculty' | 'Standard' | 'Premium';
  status: 'Active' | 'Suspended' | 'Expired';
  registeredAt: string;
  maxBooksAllowed: number;
}

export interface LegacyLoan {
  id: string;
  bookId: string;
  memberId: string;
  borrowedAt: string;
  dueDate: string;
  returnedAt?: string | null;
  status: 'ACTIVE' | 'RETURNED' | 'OVERDUE';
  fineAmount: number;
  finePaid: boolean;
}

export interface MonolithicExecutionReceipt {
  transactionId: string;
  executionMode: 'MONOLITH_IN_PROCESS';
  operation: string;
  durationMs: number;
  timestamp: string;
  data: any;
  architecturalCouplingWarning?: string;
}
