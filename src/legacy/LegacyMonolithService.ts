import { LegacyBookManager } from './LegacyBookManager';
import { LegacyMemberManager } from './LegacyMemberManager';
import { LegacyLendingManager } from './LegacyLendingManager';
import { LegacyBook, LegacyMember, LegacyLoan, MonolithicExecutionReceipt } from './LegacyTypes';

/**
 * LegacyMonolithService
 * Represents the traditional monolithic application backend before modernization.
 * All modules run strictly in the same local Node process with shared mutable state.
 * There is no network boundary, no serialization, and no independent deployability.
 */
export class LegacyMonolithService {
  public bookManager: LegacyBookManager;
  public memberManager: LegacyMemberManager;
  public lendingManager: LegacyLendingManager;

  constructor(
    initialBooks?: LegacyBook[],
    initialMembers?: LegacyMember[],
    initialLoans?: LegacyLoan[]
  ) {
    this.bookManager = new LegacyBookManager(initialBooks);
    this.memberManager = new LegacyMemberManager(initialMembers);
    this.lendingManager = new LegacyLendingManager(
      this.bookManager,
      this.memberManager,
      initialLoans
    );
  }

  // --- Monolithic Book Operations ---
  public addBook(book: Omit<LegacyBook, 'id'>): MonolithicExecutionReceipt {
    const start = performance.now();
    const result = this.bookManager.addBook(book);
    const duration = performance.now() - start;
    return {
      transactionId: `mono-tx-${Date.now()}`,
      executionMode: 'MONOLITH_IN_PROCESS',
      operation: 'LegacyBookManager.addBook',
      durationMs: Number(duration.toFixed(3)),
      timestamp: new Date().toISOString(),
      data: result,
      architecturalCouplingWarning: 'In-process heap allocation. Cannot scale book catalog separately from lending.',
    };
  }

  public getBooks(): LegacyBook[] {
    return this.bookManager.getAllBooks();
  }

  public searchBooks(query: string, category?: string): LegacyBook[] {
    return this.bookManager.searchBooks(query, category);
  }

  public updateBook(id: string, updates: Partial<LegacyBook>): MonolithicExecutionReceipt {
    const start = performance.now();
    const result = this.bookManager.updateBook(id, updates);
    const duration = performance.now() - start;
    return {
      transactionId: `mono-tx-${Date.now()}`,
      executionMode: 'MONOLITH_IN_PROCESS',
      operation: 'LegacyBookManager.updateBook',
      durationMs: Number(duration.toFixed(3)),
      timestamp: new Date().toISOString(),
      data: result,
    };
  }

  // --- Monolithic Member Operations ---
  public registerMember(member: Omit<LegacyMember, 'id' | 'registeredAt'>): MonolithicExecutionReceipt {
    const start = performance.now();
    const result = this.memberManager.registerMember(member);
    const duration = performance.now() - start;
    return {
      transactionId: `mono-tx-${Date.now()}`,
      executionMode: 'MONOLITH_IN_PROCESS',
      operation: 'LegacyMemberManager.registerMember',
      durationMs: Number(duration.toFixed(3)),
      timestamp: new Date().toISOString(),
      data: result,
      architecturalCouplingWarning: 'Member directory locked in monolith heap.',
    };
  }

  public getMembers(): LegacyMember[] {
    return this.memberManager.getAllMembers();
  }

  public searchMembers(query: string): LegacyMember[] {
    return this.memberManager.searchMembers(query);
  }

  public updateMember(id: string, updates: Partial<LegacyMember>): MonolithicExecutionReceipt {
    const start = performance.now();
    const result = this.memberManager.updateMember(id, updates);
    const duration = performance.now() - start;
    return {
      transactionId: `mono-tx-${Date.now()}`,
      executionMode: 'MONOLITH_IN_PROCESS',
      operation: 'LegacyMemberManager.updateMember',
      durationMs: Number(duration.toFixed(3)),
      timestamp: new Date().toISOString(),
      data: result,
    };
  }

  // --- Monolithic Lending Operations (Tightly Coupled) ---
  public issueBook(memberId: string, bookId: string, durationDays: number = 14): MonolithicExecutionReceipt {
    const start = performance.now();
    // Legacy execution: Synchronous in-memory pointer dereference across modules
    const result = this.lendingManager.issueBook(memberId, bookId, durationDays);
    const duration = performance.now() - start;
    return {
      transactionId: `mono-tx-${Date.now()}`,
      executionMode: 'MONOLITH_IN_PROCESS',
      operation: 'LegacyLendingManager.issueBook -> [Direct Mem Mutate Book + Member]',
      durationMs: Number(duration.toFixed(3)),
      timestamp: new Date().toISOString(),
      data: result,
      architecturalCouplingWarning: 'TIGHT COUPLING ANTI-PATTERN: Lending directly mutated BookManager.inventory and dereferenced MemberManager.members in-memory.',
    };
  }

  public returnBook(loanId: string): MonolithicExecutionReceipt {
    const start = performance.now();
    const result = this.lendingManager.returnBook(loanId);
    const duration = performance.now() - start;
    return {
      transactionId: `mono-tx-${Date.now()}`,
      executionMode: 'MONOLITH_IN_PROCESS',
      operation: 'LegacyLendingManager.returnBook',
      durationMs: Number(duration.toFixed(3)),
      timestamp: new Date().toISOString(),
      data: result,
      architecturalCouplingWarning: 'Directly incremented book stock pointer in shared memory.',
    };
  }

  public calculateFine(loanId: string): number {
    const loan = this.lendingManager.loans.get(loanId);
    return loan ? this.lendingManager.calculateFine(loan) : 0;
  }

  public getLoans(): LegacyLoan[] {
    return this.lendingManager.getAllLoans();
  }

  public getActiveLoans(): LegacyLoan[] {
    return this.lendingManager.getActiveLoans();
  }

  public getOverdueLoans(): LegacyLoan[] {
    return this.lendingManager.getOverdueLoans();
  }
}
