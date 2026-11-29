import { LegacyBook } from './LegacyTypes';

/**
 * LegacyBookManager
 * Monolithic book catalog and availability manager.
 * Characterized by internal state exposure and tight direct coupling with lending.
 */
export class LegacyBookManager {
  // Monolithic anti-pattern: Public mutable state exposed directly
  public inventory: Map<string, LegacyBook> = new Map();

  constructor(initialBooks?: LegacyBook[]) {
    if (initialBooks && initialBooks.length > 0) {
      initialBooks.forEach(b => this.inventory.set(b.id, { ...b }));
    }
  }

  public addBook(book: Omit<LegacyBook, 'id'>): LegacyBook {
    const id = `book-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const newBook: LegacyBook = {
      ...book,
      id,
      availableCopies: book.availableCopies ?? book.totalCopies,
    };
    this.inventory.set(id, newBook);
    return newBook;
  }

  public updateBook(id: string, updates: Partial<LegacyBook>): LegacyBook {
    const existing = this.inventory.get(id);
    if (!existing) {
      throw new Error(`LegacyBookManager: Book with ID ${id} not found.`);
    }
    const updated = { ...existing, ...updates };
    this.inventory.set(id, updated);
    return updated;
  }

  public getBook(id: string): LegacyBook | null {
    return this.inventory.get(id) || null;
  }

  public getAllBooks(): LegacyBook[] {
    return Array.from(this.inventory.values());
  }

  public searchBooks(query: string, category?: string): LegacyBook[] {
    const q = query.toLowerCase().trim();
    return this.getAllBooks().filter(b => {
      const matchQuery = !q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q) || b.isbn.includes(q);
      const matchCat = !category || category === 'All' || b.category.toLowerCase() === category.toLowerCase();
      return matchQuery && matchCat;
    });
  }

  // Directly mutated by lending in the monolith
  public checkAvailability(id: string): boolean {
    const book = this.inventory.get(id);
    return !!book && book.availableCopies > 0;
  }
}
