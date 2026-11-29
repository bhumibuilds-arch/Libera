import { LegacyMember } from './LegacyTypes';

/**
 * LegacyMemberManager
 * Monolithic member registry.
 * Direct in-memory table with no API abstraction.
 */
export class LegacyMemberManager {
  // Monolithic anti-pattern: Public internal state exposed
  public members: Map<string, LegacyMember> = new Map();

  constructor(initialMembers?: LegacyMember[]) {
    if (initialMembers && initialMembers.length > 0) {
      initialMembers.forEach(m => this.members.set(m.id, { ...m }));
    }
  }

  public registerMember(member: Omit<LegacyMember, 'id' | 'registeredAt'>): LegacyMember {
    const id = `mem-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const newMember: LegacyMember = {
      ...member,
      id,
      registeredAt: new Date().toISOString(),
      status: member.status || 'Active',
      maxBooksAllowed: member.maxBooksAllowed || 5,
    };
    this.members.set(id, newMember);
    return newMember;
  }

  public updateMember(id: string, updates: Partial<LegacyMember>): LegacyMember {
    const existing = this.members.get(id);
    if (!existing) {
      throw new Error(`LegacyMemberManager: Member with ID ${id} not found.`);
    }
    const updated = { ...existing, ...updates };
    this.members.set(id, updated);
    return updated;
  }

  public getMember(id: string): LegacyMember | null {
    return this.members.get(id) || null;
  }

  public getAllMembers(): LegacyMember[] {
    return Array.from(this.members.values());
  }

  public searchMembers(query: string): LegacyMember[] {
    const q = query.toLowerCase().trim();
    return this.getAllMembers().filter(m => {
      return !q || m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q) || m.id.toLowerCase().includes(q);
    });
  }
}
