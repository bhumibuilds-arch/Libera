import { db, MemberRecord } from '../../lib/db';

export interface RegisterMemberDTO {
  name: string;
  email: string;
  phone: string;
  membershipType: 'Student' | 'Faculty' | 'Standard' | 'Premium';
  department?: string;
  maxBooksAllowed?: number;
}

export interface MemberValidationDTO {
  memberId: string;
  isValid: boolean;
  canBorrow: boolean;
  status: string;
  name: string;
  activeBorrowedCount: number;
  maxBooksAllowed: number;
  rejectionReason?: string;
}

/**
 * MemberService — Modernized Member Module
 * Exposes plain stateless static methods conforming to Graftcode architecture.
 * Public methods ARE the contract.
 */
export class MemberService {
  /**
   * Register a new library member
   */
  public static async registerMember(dto: RegisterMemberDTO): Promise<MemberRecord> {
    const id = `mem-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    const maxLimits: Record<string, number> = {
      Student: 4,
      Faculty: 10,
      Premium: 8,
      Standard: 3,
    };

    const newMember: MemberRecord = {
      id,
      name: dto.name.trim(),
      email: dto.email.trim(),
      phone: dto.phone.trim(),
      membershipType: dto.membershipType || 'Standard',
      status: 'Active',
      registeredAt: new Date().toISOString(),
      maxBooksAllowed: dto.maxBooksAllowed || maxLimits[dto.membershipType] || 4,
      department: dto.department?.trim() || 'General Library',
    };

    db.saveMember(newMember);
    return newMember;
  }

  /**
   * Update member details
   */
  public static async updateMember(id: string, updates: Partial<MemberRecord>): Promise<MemberRecord> {
    const existing = db.getMember(id);
    if (!existing) {
      throw new Error(`Member with ID "${id}" was not found.`);
    }

    const updated: MemberRecord = {
      ...existing,
      ...updates,
      id: existing.id, // Immutable ID
    };

    db.saveMember(updated);
    return updated;
  }

  /**
   * Retrieve member by ID
   */
  public static async getMember(id: string): Promise<MemberRecord | null> {
    return db.getMember(id);
  }

  /**
   * Retrieve all members
   */
  public static async getAllMembers(): Promise<MemberRecord[]> {
    return db.getMembers();
  }

  /**
   * Search members by name, email, or ID
   */
  public static async searchMembers(query: string = ''): Promise<MemberRecord[]> {
    const q = query.toLowerCase().trim();
    const members = db.getMembers();

    return members.filter(m => {
      return !q ||
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.id.toLowerCase().includes(q) ||
        (m.department && m.department.toLowerCase().includes(q));
    });
  }

  /**
   * Validate a member's eligibility for borrowing books
   * (Invoked remotely by Lending Module over Graftcode Gateway in remote mode)
   */
  public static async validateMemberForLending(memberId: string): Promise<MemberValidationDTO> {
    const member = db.getMember(memberId);
    if (!member) {
      return {
        memberId,
        isValid: false,
        canBorrow: false,
        status: 'Not Found',
        name: 'Unknown',
        activeBorrowedCount: 0,
        maxBooksAllowed: 0,
        rejectionReason: `Member ID "${memberId}" does not exist in the library registry.`
      };
    }

    if (member.status !== 'Active') {
      return {
        memberId: member.id,
        isValid: true,
        canBorrow: false,
        status: member.status,
        name: member.name,
        activeBorrowedCount: 0,
        maxBooksAllowed: member.maxBooksAllowed,
        rejectionReason: `Member account is ${member.status}. Borrowing privileges are temporarily suspended.`
      };
    }

    // Count currently active or overdue loans for this member
    const activeLoans = db.getLoans().filter(
      l => l.memberId === memberId && (l.status === 'ACTIVE' || l.status === 'OVERDUE')
    );

    const hasOverdueLoans = activeLoans.some(l => l.status === 'OVERDUE');
    if (hasOverdueLoans) {
      return {
        memberId: member.id,
        isValid: true,
        canBorrow: false,
        status: member.status,
        name: member.name,
        activeBorrowedCount: activeLoans.length,
        maxBooksAllowed: member.maxBooksAllowed,
        rejectionReason: `Member has overdue loans with outstanding fines. Please settle overdue items before new loans.`
      };
    }

    if (activeLoans.length >= member.maxBooksAllowed) {
      return {
        memberId: member.id,
        isValid: true,
        canBorrow: false,
        status: member.status,
        name: member.name,
        activeBorrowedCount: activeLoans.length,
        maxBooksAllowed: member.maxBooksAllowed,
        rejectionReason: `Member has reached maximum borrowing limit (${member.maxBooksAllowed} books).`
      };
    }

    return {
      memberId: member.id,
      isValid: true,
      canBorrow: true,
      status: member.status,
      name: member.name,
      activeBorrowedCount: activeLoans.length,
      maxBooksAllowed: member.maxBooksAllowed,
    };
  }
}
