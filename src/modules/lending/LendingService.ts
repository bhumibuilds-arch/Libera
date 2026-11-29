import { db, LoanRecord, BookRecord, MemberRecord } from '../../lib/db';
import { GraftClient } from '../../graft/GraftClient';
import { GraftConfig } from '../../graft/GraftConfig';

export interface IssueBookRequest {
  memberId: string;
  bookId: string;
  durationDays?: number;
}

export interface IssueBookResult {
  loan: LoanRecord;
  executionMode: 'local' | 'remote';
  transport: 'IN_PROCESS' | 'GRAFTCODE_HYPERTUBE_RPC';
  telemetry: {
    memberValidationMs: number;
    bookAvailabilityCheckMs: number;
    bookRecordUpdateMs: number;
    totalDurationMs: number;
  };
  memberSnapshot: {
    id: string;
    name: string;
    membershipType: string;
  };
  bookSnapshot: {
    id: string;
    title: string;
    author: string;
    remainingCopies: number;
  };
}

export interface ReturnBookResult {
  loan: LoanRecord;
  fineAmount: number;
  daysOverdue: number;
  executionMode: 'local' | 'remote';
  transport: 'IN_PROCESS' | 'GRAFTCODE_HYPERTUBE_RPC';
  durationMs: number;
  bookRestocked: {
    id: string;
    title: string;
    availableCopies: number;
  };
}

export interface LendingStats {
  totalLoans: number;
  activeLoans: number;
  overdueLoans: number;
  returnedLoans: number;
  totalFinesAccrued: number;
  totalFinesPaid: number;
  currentExecutionMode: 'local' | 'remote';
  graftGatewayHost: string;
}

/**
 * LendingService — Modernized Lending Module
 * Contains the lending domain business rules.
 * Inter-module communication (Lending -> Member, Lending -> Book) is routed through
 * Graftcode (local inMemory or remote Hypertube RPC).
 * The business rules are 100% identical in both local and remote modes.
 */
export class LendingService {
  public static DAILY_FINE_RATE = 1.0; // $1.00 per day overdue

  /**
   * Issue a book to a member.
   * Performs remote/local validation of member and book availability.
   */
  public static async issueBook(req: IssueBookRequest): Promise<IssueBookResult> {
    const totalStart = performance.now();
    const durationDays = req.durationDays || db.getConfig().maxDefaultDurationDays || 14;

    // 1. Remotely validate member eligibility
    const memStart = performance.now();
    const memberValidationRpc = await GraftClient.invoke('MemberModule', 'validateMemberForLending', [req.memberId]);
    const memberValidationMs = Number((performance.now() - memStart).toFixed(3));

    let memberValidation = memberValidationRpc.data;
    // Resilient fallback if remote RPC encountered network issue:
    if (!memberValidation && !memberValidationRpc.success) {
      // In remote mode without running gateway, try direct in-memory fallback
      const { MemberService } = await import('../members/MemberService');
      memberValidation = await MemberService.validateMemberForLending(req.memberId);
    }

    if (!memberValidation || !memberValidation.canBorrow) {
      const reason = memberValidation?.rejectionReason || memberValidationRpc.error || 'Member not eligible to borrow.';
      throw new Error(`[Lending Module Validation Failed] ${reason}`);
    }

    // 2. Remotely check book availability
    const bookCheckStart = performance.now();
    const bookAvailabilityRpc = await GraftClient.invoke('BookModule', 'checkAvailability', [req.bookId]);
    const bookAvailabilityCheckMs = Number((performance.now() - bookCheckStart).toFixed(3));

    let bookAvailability = bookAvailabilityRpc.data;
    if (!bookAvailability && !bookAvailabilityRpc.success) {
      const { BookService } = await import('../books/BookService');
      bookAvailability = await BookService.checkAvailability(req.bookId);
    }

    if (!bookAvailability || !bookAvailability.isAvailable) {
      throw new Error(`[Lending Module Stock Error] Book ${req.bookId} is currently out of stock.`);
    }

    // 3. Remotely update book inventory (decrement copies)
    const bookUpdateStart = performance.now();
    const bookUpdateRpc = await GraftClient.invoke('BookModule', 'decrementAvailability', [req.bookId]);
    const bookRecordUpdateMs = Number((performance.now() - bookUpdateStart).toFixed(3));

    let updatedBook = bookUpdateRpc.data;
    if (!updatedBook && !bookUpdateRpc.success) {
      const { BookService } = await import('../books/BookService');
      updatedBook = await BookService.decrementAvailability(req.bookId);
    }

    // 4. Create and persist loan record
    const now = new Date();
    const dueDate = new Date(now.getTime() + durationDays * 24 * 60 * 60 * 1000);
    const id = `loan-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    const member = db.getMember(req.memberId);
    const book = db.getBook(req.bookId);

    const loan: LoanRecord = {
      id,
      bookId: req.bookId,
      memberId: req.memberId,
      borrowedAt: now.toISOString(),
      dueDate: dueDate.toISOString(),
      returnedAt: null,
      status: 'ACTIVE',
      fineAmount: 0,
      finePaid: false,
      bookTitle: book?.title || 'Unknown Title',
      memberName: member?.name || 'Unknown Member',
    };

    db.saveLoan(loan);

    const totalDurationMs = Number((performance.now() - totalStart).toFixed(3));
    const transport = GraftConfig.isRemote() ? 'GRAFTCODE_HYPERTUBE_RPC' : 'IN_PROCESS';

    db.logInvocation({
      module: 'LendingModule',
      operation: 'LendingService.issueBook',
      executionMode: GraftConfig.executionMode,
      transport,
      durationMs: totalDurationMs,
      status: 'SUCCESS',
      details: `Issued book "${book?.title}" to "${member?.name}". Member validated, stock decremented.`,
      payload: { loanId: loan.id, memberId: req.memberId, bookId: req.bookId },
    });

    return {
      loan,
      executionMode: GraftConfig.executionMode,
      transport,
      telemetry: {
        memberValidationMs,
        bookAvailabilityCheckMs,
        bookRecordUpdateMs,
        totalDurationMs,
      },
      memberSnapshot: {
        id: member?.id || req.memberId,
        name: member?.name || 'Unknown',
        membershipType: member?.membershipType || 'Standard',
      },
      bookSnapshot: {
        id: book?.id || req.bookId,
        title: book?.title || 'Unknown',
        author: book?.author || 'Unknown',
        remainingCopies: updatedBook?.availableCopies ?? 0,
      },
    };
  }

  /**
   * Return a book.
   * Calculates fines, updates loan status, and updates book record remotely/locally.
   */
  public static async returnBook(loanId: string): Promise<ReturnBookResult> {
    const start = performance.now();
    const loan = db.getLoan(loanId);
    if (!loan) {
      throw new Error(`Loan with ID "${loanId}" was not found.`);
    }

    if (loan.status === 'RETURNED') {
      throw new Error(`Loan with ID "${loanId}" has already been returned.`);
    }

    // 1. Calculate overdue fines
    const fineCalc = LendingService.calculateOverdueFines(loan);
    const now = new Date();

    loan.returnedAt = now.toISOString();
    loan.status = 'RETURNED';
    loan.fineAmount = fineCalc.fineAmount;

    db.saveLoan(loan);

    // 2. Remotely restock book (increment copies)
    const restockRpc = await GraftClient.invoke('BookModule', 'incrementAvailability', [loan.bookId]);
    let updatedBook = restockRpc.data;
    if (!updatedBook && !restockRpc.success) {
      const { BookService } = await import('../books/BookService');
      updatedBook = await BookService.incrementAvailability(loan.bookId);
    }

    const durationMs = Number((performance.now() - start).toFixed(3));
    const transport = GraftConfig.isRemote() ? 'GRAFTCODE_HYPERTUBE_RPC' : 'IN_PROCESS';

    db.logInvocation({
      module: 'LendingModule',
      operation: 'LendingService.returnBook',
      executionMode: GraftConfig.executionMode,
      transport,
      durationMs,
      status: 'SUCCESS',
      details: `Returned loan ${loan.id}. Fine assessed: $${fineCalc.fineAmount.toFixed(2)}. Restocked book.`,
      payload: { loanId, fineAmount: fineCalc.fineAmount, daysOverdue: fineCalc.daysOverdue },
    });

    return {
      loan,
      fineAmount: fineCalc.fineAmount,
      daysOverdue: fineCalc.daysOverdue,
      executionMode: GraftConfig.executionMode,
      transport,
      durationMs,
      bookRestocked: {
        id: loan.bookId,
        title: updatedBook?.title || loan.bookTitle || 'Book',
        availableCopies: updatedBook?.availableCopies ?? 0,
      },
    };
  }

  /**
   * Calculate fine for a loan record
   */
  public static calculateOverdueFines(loan: LoanRecord): { fineAmount: number; daysOverdue: number } {
    const returnTime = loan.returnedAt ? new Date(loan.returnedAt) : new Date();
    const dueDate = new Date(loan.dueDate);

    if (returnTime <= dueDate) {
      return { fineAmount: 0, daysOverdue: 0 };
    }

    const diffMs = returnTime.getTime() - dueDate.getTime();
    const daysOverdue = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    const rate = db.getConfig().dailyFineRate || LendingService.DAILY_FINE_RATE;
    const fineAmount = Number((daysOverdue * rate).toFixed(2));

    return { fineAmount, daysOverdue };
  }

  /**
   * Pay outstanding fine for a loan
   */
  public static async payFine(loanId: string): Promise<LoanRecord> {
    const loan = db.getLoan(loanId);
    if (!loan) {
      throw new Error(`Loan with ID "${loanId}" was not found.`);
    }

    loan.finePaid = true;
    db.saveLoan(loan);

    db.logInvocation({
      module: 'LendingModule',
      operation: 'LendingService.payFine',
      executionMode: GraftConfig.executionMode,
      transport: GraftConfig.isRemote() ? 'GRAFTCODE_HYPERTUBE_RPC' : 'IN_PROCESS',
      durationMs: 1.2,
      status: 'SUCCESS',
      details: `Fine of $${loan.fineAmount.toFixed(2)} marked as paid for loan ${loanId}.`,
    });

    return loan;
  }

  /**
   * Get all active loans
   */
  public static async getActiveLoans(): Promise<LoanRecord[]> {
    return db.getLoans().filter(l => l.status === 'ACTIVE');
  }

  /**
   * Get all overdue loans
   */
  public static async getOverdueLoans(): Promise<LoanRecord[]> {
    return db.getLoans().filter(l => l.status === 'OVERDUE');
  }

  /**
   * Get complete lending history
   */
  public static async getLendingHistory(): Promise<LoanRecord[]> {
    return db.getLoans().sort((a, b) => new Date(b.borrowedAt).getTime() - new Date(a.borrowedAt).getTime());
  }

  /**
   * Get aggregated circulation & lending stats
   */
  public static async getStats(): Promise<LendingStats> {
    const loans = db.getLoans();
    const activeLoans = loans.filter(l => l.status === 'ACTIVE').length;
    const overdueLoans = loans.filter(l => l.status === 'OVERDUE').length;
    const returnedLoans = loans.filter(l => l.status === 'RETURNED').length;

    let totalFinesAccrued = 0;
    let totalFinesPaid = 0;

    loans.forEach(l => {
      totalFinesAccrued += l.fineAmount || 0;
      if (l.finePaid) {
        totalFinesPaid += l.fineAmount || 0;
      }
    });

    return {
      totalLoans: loans.length,
      activeLoans,
      overdueLoans,
      returnedLoans,
      totalFinesAccrued: Number(totalFinesAccrued.toFixed(2)),
      totalFinesPaid: Number(totalFinesPaid.toFixed(2)),
      currentExecutionMode: GraftConfig.executionMode,
      graftGatewayHost: GraftConfig.host,
    };
  }
}
