import { LegacyBookManager } from './LegacyBookManager';
import { LegacyMemberManager } from './LegacyMemberManager';
import { LegacyLoan } from './LegacyTypes';

/**
 * LegacyLendingManager
 * Tightly coupled monolithic coordinator.
 * Violates separation of concerns by directly manipulating internal state of
 * LegacyBookManager and LegacyMemberManager without network boundaries or interfaces.
 */
export class LegacyLendingManager {
  public loans: Map<string, LegacyLoan> = new Map();
  private bookManager: LegacyBookManager;
  private memberManager: LegacyMemberManager;
  public static DAILY_FINE_RATE = 1.0; // $1.00 per day overdue

  constructor(bookManager: LegacyBookManager, memberManager: LegacyMemberManager, initialLoans?: LegacyLoan[]) {
    this.bookManager = bookManager;
    this.memberManager = memberManager;
    if (initialLoans && initialLoans.length > 0) {
      initialLoans.forEach(l => this.loans.set(l.id, { ...l }));
    }
  }

  /**
   * Monolithic issue operation:
   * Reaches directly into bookManager.inventory and memberManager.members
   */
  public issueBook(memberId: string, bookId: string, durationDays: number = 14): LegacyLoan {
    // 1. Direct synchronous coupling to member store
    const member = this.memberManager.members.get(memberId);
    if (!member) {
      throw new Error(`[Monolith Coupling Error] Member ${memberId} not found.`);
    }
    if (member.status !== 'Active') {
      throw new Error(`[Monolith Coupling Error] Member ${member.name} is ${member.status}. Cannot borrow.`);
    }

    // Check existing active loans for member
    const activeMemberLoans = Array.from(this.loans.values()).filter(
      l => l.memberId === memberId && (l.status === 'ACTIVE' || l.status === 'OVERDUE')
    );
    if (activeMemberLoans.length >= member.maxBooksAllowed) {
      throw new Error(`[Monolith Coupling Error] Member has reached maximum allowed books (${member.maxBooksAllowed}).`);
    }

    // 2. Direct synchronous coupling to book inventory
    const book = this.bookManager.inventory.get(bookId);
    if (!book) {
      throw new Error(`[Monolith Coupling Error] Book ${bookId} not found.`);
    }
    if (book.availableCopies <= 0) {
      throw new Error(`[Monolith Coupling Error] Book "${book.title}" is out of stock (available: ${book.availableCopies}).`);
    }

    // 3. Monolithic in-memory direct mutation of another module's internal state
    book.availableCopies -= 1;

    // 4. Record loan
    const now = new Date();
    const dueDate = new Date(now.getTime() + durationDays * 24 * 60 * 60 * 1000);
    const id = `loan-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    const loan: LegacyLoan = {
      id,
      bookId,
      memberId,
      borrowedAt: now.toISOString(),
      dueDate: dueDate.toISOString(),
      returnedAt: null,
      status: 'ACTIVE',
      fineAmount: 0,
      finePaid: false,
    };

    this.loans.set(id, loan);
    return loan;
  }

  /**
   * Monolithic return operation
   */
  public returnBook(loanId: string): { loan: LegacyLoan; fineAmount: number } {
    const loan = this.loans.get(loanId);
    if (!loan) {
      throw new Error(`[Monolith Coupling Error] Loan ${loanId} not found.`);
    }
    if (loan.status === 'RETURNED') {
      throw new Error(`[Monolith Coupling Error] Loan ${loanId} has already been returned.`);
    }

    // 1. Calculate fine
    const fine = this.calculateFine(loan);
    loan.fineAmount = fine;
    loan.status = 'RETURNED';
    loan.returnedAt = new Date().toISOString();

    // 2. Direct mutation of foreign module's internal state
    const book = this.bookManager.inventory.get(loan.bookId);
    if (book) {
      book.availableCopies = Math.min(book.totalCopies, book.availableCopies + 1);
    }

    return { loan, fineAmount: fine };
  }

  public calculateFine(loan: LegacyLoan): number {
    const now = new Date();
    const due = new Date(loan.dueDate);
    if (now <= due) return 0;

    const diffMs = now.getTime() - due.getTime();
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    return Math.max(0, diffDays * LegacyLendingManager.DAILY_FINE_RATE);
  }

  public getAllLoans(): LegacyLoan[] {
    // Refresh overdue status and fine calculation dynamically
    const loans = Array.from(this.loans.values());
    loans.forEach(l => {
      if (l.status === 'ACTIVE') {
        const fine = this.calculateFine(l);
        if (fine > 0) {
          l.status = 'OVERDUE';
          l.fineAmount = fine;
        }
      }
    });
    return loans;
  }

  public getActiveLoans(): LegacyLoan[] {
    return this.getAllLoans().filter(l => l.status === 'ACTIVE');
  }

  public getOverdueLoans(): LegacyLoan[] {
    return this.getAllLoans().filter(l => l.status === 'OVERDUE');
  }
}
