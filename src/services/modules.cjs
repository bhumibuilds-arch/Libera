const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'libera-store.json');

function getDb() {
  try {
    if (fs.existsSync(DB_FILE)) {
      return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
    }
  } catch (e) {
    console.error('Error reading DB:', e);
  }
  return { books: [], members: [], loans: [], logs: [], config: {} };
}

function saveDb(data) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (e) {
    console.error('Error saving DB:', e);
  }
}

/**
 * BookService — Hosted on Graftcode Gateway
 */
class BookService {
  static getAllBooks() {
    return getDb().books || [];
  }

  static getBook(id) {
    return (getDb().books || []).find(b => b.id === id) || null;
  }

  static checkAvailability(bookId) {
    const book = BookService.getBook(bookId);
    return {
      bookId,
      isAvailable: !!book && book.availableCopies > 0,
      availableCopies: book ? book.availableCopies : 0,
      totalCopies: book ? book.totalCopies : 0
    };
  }

  static decrementAvailability(bookId) {
    const db = getDb();
    const book = (db.books || []).find(b => b.id === bookId);
    if (!book) throw new Error("Book not found: " + bookId);
    if (book.availableCopies <= 0) throw new Error("No available copies for book: " + book.title);
    book.availableCopies -= 1;
    saveDb(db);
    return book;
  }

  static incrementAvailability(bookId) {
    const db = getDb();
    const book = (db.books || []).find(b => b.id === bookId);
    if (!book) throw new Error("Book not found: " + bookId);
    book.availableCopies = Math.min(book.totalCopies, book.availableCopies + 1);
    saveDb(db);
    return book;
  }

  static addBook(bookData) {
    const db = getDb();
    const id = "book-" + Date.now() + "-" + Math.floor(Math.random() * 1000);
    const newBook = Object.assign({}, bookData, {
      id,
      availableCopies: bookData.availableCopies !== undefined ? bookData.availableCopies : bookData.totalCopies
    });
    db.books.push(newBook);
    saveDb(db);
    return newBook;
  }

  static searchBooks(query, category) {
    const q = (query || "").toLowerCase();
    return (getDb().books || []).filter(b => {
      const matchQ = !q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q) || b.isbn.includes(q);
      const matchC = !category || category === "All" || b.category.toLowerCase() === category.toLowerCase();
      return matchQ && matchC;
    });
  }
}

/**
 * MemberService — Hosted on Graftcode Gateway
 */
class MemberService {
  static getAllMembers() {
    return getDb().members || [];
  }

  static getMember(id) {
    return (getDb().members || []).find(m => m.id === id) || null;
  }

  static validateMemberForLending(memberId) {
    const db = getDb();
    const member = (db.members || []).find(m => m.id === memberId);
    if (!member) {
      return { memberId, isValid: false, canBorrow: false, status: 'Not Found', rejectionReason: 'Member not found' };
    }
    if (member.status !== 'Active') {
      return { memberId, isValid: true, canBorrow: false, status: member.status, rejectionReason: 'Member status is ' + member.status };
    }
    const loans = (db.loans || []).filter(l => l.memberId === memberId && (l.status === 'ACTIVE' || l.status === 'OVERDUE'));
    if (loans.some(l => l.status === 'OVERDUE')) {
      return { memberId, isValid: true, canBorrow: false, status: member.status, rejectionReason: 'Member has overdue loans with outstanding fines' };
    }
    if (loans.length >= member.maxBooksAllowed) {
      return { memberId, isValid: true, canBorrow: false, status: member.status, rejectionReason: 'Max borrowing limit reached (' + member.maxBooksAllowed + ')' };
    }
    return {
      memberId,
      isValid: true,
      canBorrow: true,
      status: member.status,
      name: member.name,
      activeBorrowedCount: loans.length,
      maxBooksAllowed: member.maxBooksAllowed
    };
  }

  static registerMember(memberData) {
    const db = getDb();
    const id = "mem-" + Date.now() + "-" + Math.floor(Math.random() * 1000);
    const newMember = Object.assign({}, memberData, {
      id,
      registeredAt: new Date().toISOString(),
      status: 'Active',
      maxBooksAllowed: memberData.maxBooksAllowed || 4
    });
    db.members.push(newMember);
    saveDb(db);
    return newMember;
  }
}

/**
 * LendingService — Hosted on Graftcode Gateway
 */
class LendingService {
  static getActiveLoans() {
    return (getDb().loans || []).filter(l => l.status === 'ACTIVE');
  }

  static getOverdueLoans() {
    return (getDb().loans || []).filter(l => l.status === 'OVERDUE');
  }
}

module.exports = {
  BookService,
  MemberService,
  LendingService
};
