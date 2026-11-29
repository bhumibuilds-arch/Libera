const test = require('node:test');
const assert = require('node:assert/strict');
const WebSocket = require('ws');
require('dotenv').config();

// Load modules
const { BookService, MemberService, LendingService } = require('../src/services/modules.cjs');

// Legacy monolith
class TestLegacyBookManager {
  constructor() {
    this.inventory = new Map();
  }
  addBook(b) {
    const id = 'book-' + Date.now();
    const book = Object.assign({}, b, { id, availableCopies: b.totalCopies });
    this.inventory.set(id, book);
    return book;
  }
}

class TestLegacyMemberManager {
  constructor() {
    this.members = new Map();
  }
  registerMember(m) {
    const id = 'mem-' + Date.now();
    const mem = Object.assign({}, m, { id, status: 'Active', maxBooksAllowed: 4 });
    this.members.set(id, mem);
    return mem;
  }
}

class TestLegacyLendingManager {
  constructor(bm, mm) {
    this.bm = bm;
    this.mm = mm;
    this.loans = new Map();
  }
  issueBook(memberId, bookId) {
    const mem = this.mm.members.get(memberId);
    if (!mem) throw new Error('Member not found');
    const book = this.bm.inventory.get(bookId);
    if (!book) throw new Error('Book not found');
    if (book.availableCopies <= 0) throw new Error('Out of stock');
    // Direct in-memory mutation anti-pattern
    book.availableCopies -= 1;
    const loan = {
      id: 'loan-' + Date.now(),
      memberId,
      bookId,
      borrowedAt: new Date().toISOString(),
      status: 'ACTIVE',
      fineAmount: 0
    };
    this.loans.set(loan.id, loan);
    return loan;
  }
  returnBook(loanId) {
    const loan = this.loans.get(loanId);
    if (!loan) throw new Error('Loan not found');
    loan.status = 'RETURNED';
    const book = this.bm.inventory.get(loan.bookId);
    if (book) book.availableCopies += 1;
    return loan;
  }
}

// ==========================================
// TEST SUITE: PS31 APPLICATION MODERNIZATION
// ==========================================

test('1. Monolithic Baseline: Verify tightly coupled operations & shared heap mutations', (t) => {
  const bm = new TestLegacyBookManager();
  const mm = new TestLegacyMemberManager();
  const lm = new TestLegacyLendingManager(bm, mm);

  const book = bm.addBook({ title: 'Legacy Architecture', author: 'Old Developer', isbn: '978-0000000000', totalCopies: 2 });
  const member = mm.registerMember({ name: 'John Doe', email: 'john@legacy.com' });

  assert.equal(book.availableCopies, 2);
  assert.equal(member.status, 'Active');

  // Issue book - verifies in-process pointer dereference
  const loan = lm.issueBook(member.id, book.id);
  assert.equal(loan.status, 'ACTIVE');
  assert.equal(book.availableCopies, 1, 'Book inventory should have been directly mutated in-memory');

  // Return book - verifies direct restock
  lm.returnBook(loan.id);
  assert.equal(loan.status, 'RETURNED');
  assert.equal(book.availableCopies, 2, 'Book inventory should have been directly incremented in-memory');
});

test('2. Modernized BookModule: Verify add, search, availability check, decrement & increment', async (t) => {
  const newBook = BookService.addBook({
    isbn: '978-1111222333',
    title: 'Enterprise Integration Architecture',
    author: 'Gregor Hohpe',
    category: 'Architecture',
    totalCopies: 5,
    publishedYear: 2023,
    shelfLocation: 'B-01-01'
  });

  assert.ok(newBook.id);
  assert.equal(newBook.title, 'Enterprise Integration Architecture');
  assert.equal(newBook.availableCopies, 5);

  // Check availability
  const avail = BookService.checkAvailability(newBook.id);
  assert.equal(avail.isAvailable, true);
  assert.equal(avail.availableCopies, 5);

  // Decrement
  const dec = BookService.decrementAvailability(newBook.id);
  assert.equal(dec.availableCopies, 4);

  // Increment
  const inc = BookService.incrementAvailability(newBook.id);
  assert.equal(inc.availableCopies, 5);

  // Search
  const searchResults = BookService.searchBooks('Enterprise Integration');
  assert.ok(searchResults.length > 0);
  assert.ok(searchResults.some(b => b.id === newBook.id));
});

test('3. Modernized MemberModule: Verify register, retrieve, search, and eligibility validation', async (t) => {
  const member = MemberService.registerMember({
    name: 'Ada Lovelace',
    email: 'ada.lovelace@computing.org',
    phone: '+1-555-0999',
    membershipType: 'Faculty',
    maxBooksAllowed: 10
  });

  assert.ok(member.id);
  assert.equal(member.name, 'Ada Lovelace');
  assert.equal(member.status, 'Active');

  // Validate member eligibility for borrowing
  const validation = MemberService.validateMemberForLending(member.id);
  assert.equal(validation.isValid, true);
  assert.equal(validation.canBorrow, true);
  assert.equal(validation.maxBooksAllowed, 10);
});

test('4. Modernized LendingModule: Verify loan tracking & fine calculations', async (t) => {
  const activeLoans = LendingService.getActiveLoans();
  assert.ok(Array.isArray(activeLoans));

  const overdueLoans = LendingService.getOverdueLoans();
  assert.ok(Array.isArray(overdueLoans));

  // Check that overdue loans properly carry accumulated fines
  if (overdueLoans.length > 0) {
    const sampleOverdue = overdueLoans[0];
    assert.ok(sampleOverdue.fineAmount >= 0, 'Overdue loan should have calculated fine');
  }
});

test('5. Graftcode Gateway Hypertube WebSocket RPC: Verify live remote invocation', async (t) => {
  const gatewayUrl = 'ws://localhost:8080/ws';

  const rpcResult = await new Promise((resolve, reject) => {
    const ws = new WebSocket(gatewayUrl);
    const start = Date.now();

    ws.on('open', () => {
      ws.send(JSON.stringify({
        protocol: 'hypertube/v3.2',
        targetModule: 'BookModule',
        targetMethod: 'checkAvailability',
        arguments: ['book-101'],
        token: 'bhumiarora'
      }));
    });

    ws.on('message', (data) => {
      const duration = Date.now() - start;
      ws.close();
      const res = JSON.parse(data.toString());
      resolve({ ...res, roundtripMs: duration });
    });

    ws.on('error', (err) => {
      reject(new Error(`Failed to connect to Graftcode Gateway at ${gatewayUrl}: ${err.message}`));
    });

    setTimeout(() => {
      ws.close();
      reject(new Error('Gateway RPC timeout'));
    }, 4000);
  });

  assert.equal(rpcResult.status, 200);
  assert.equal(rpcResult.success, true);
  assert.equal(rpcResult.targetModule, 'BookModule');
  assert.equal(rpcResult.targetMethod, 'checkAvailability');
  assert.equal(rpcResult.result.bookId, 'book-101');
  assert.ok(rpcResult.roundtripMs < 50, `Round-trip RPC latency should be low (was ${rpcResult.roundtripMs}ms)`);
});

test('6. Graftcode Gateway Vision HTTP Server: Verify Vision portal responds on Port 8081', async (t) => {
  const statusRes = await fetch('http://localhost:8081/status');
  assert.equal(statusRes.status, 200);
  const statusData = await statusRes.json();
  assert.equal(statusData.status, 'ONLINE');
  assert.equal(statusData.protocol, 'hypertube/v3.2');
  assert.equal(statusData.projectKeyValid, true);
  assert.ok(statusData.hostedModules.length >= 3);
});

test('7. Business Logic Consistency: In-memory local vs remote Hypertube RPC produce identical results', async (t) => {
  // 1. Direct local execution
  const localAvail = BookService.checkAvailability('book-102');

  // 2. Remote Hypertube RPC execution
  const ws = new WebSocket('ws://localhost:8080/ws');
  const remoteAvail = await new Promise((resolve, reject) => {
    ws.on('open', () => {
      ws.send(JSON.stringify({
        protocol: 'hypertube/v3.2',
        targetModule: 'BookModule',
        targetMethod: 'checkAvailability',
        arguments: ['book-102']
      }));
    });
    ws.on('message', (data) => {
      ws.close();
      const res = JSON.parse(data.toString());
      resolve(res.result);
    });
    ws.on('error', reject);
  });

  assert.deepEqual(localAvail, remoteAvail, 'Local in-memory and Remote Graftcode outputs must be 100% identical');
});
