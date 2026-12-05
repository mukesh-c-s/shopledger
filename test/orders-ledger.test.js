var test = require('node:test');
var assert = require('node:assert/strict');
var orders = require('../lib/orders');
var dates = require('../lib/dates');
var ledger = require('../lib/ledger');

function orderDb() {
  return {
    orders: [
      { id: 1, date: '15/03/2022' },
      { id: 2, date: '30/01/2022' },
      { id: 3, date: '28/12/2021' }
    ]
  };
}

function customerDb() {
  return {
    customers: [{ id: 7, name: 'Meera', openingBalance: 0, totalBilled: 2432.01, totalSettled: 1200 }],
    settlements: [],
    nextSettlementId: 501
  };
}

test('CURRENT BEHAVIOUR: orders.list sorts DD/MM/YYYY dates newest first', function () {
  assert.deepEqual(orders.list(orderDb()).map(function (order) { return order.id; }), [1, 2, 3]);
});

test('CURRENT BEHAVIOUR: orders.list applies YYYY-MM-DD filters to DD/MM/YYYY dates', function () {
  var db = orderDb();
  assert.deepEqual(orders.list(db, { from: '2022-01-01' }).map(function (order) { return order.id; }), [1, 2]);
  assert.deepEqual(orders.list(db, { to: '2022-03-15' }).map(function (order) { return order.id; }), [1, 2, 3]);
  assert.deepEqual(orders.list(db, { from: '2022-01-01', to: '2022-03-15' }).map(function (order) { return order.id; }), [1, 2]);
});

test('CURRENT BEHAVIOUR: dates.normalizeDateKey returns sortable YYYY-MM-DD keys', function () {
  assert.equal(dates.normalizeDateKey('2022-03-15'), '2022-03-15');
  assert.equal(dates.normalizeDateKey(' 15/03/2022 '), '2022-03-15');
  assert.equal(dates.normalizeDateKey(''), '');
});

test('CURRENT BEHAVIOUR: numeric settlement subtracts from Meera balance', function () {
  var db = customerDb();
  var result = ledger.recordSettlement(db, 7, 500, 'cash');
  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);
});

test('CURRENT BEHAVIOUR: string settlement is converted to a number', function () {
  var db = customerDb();
  var result = ledger.recordSettlement(db, 7, '500', 'cash');
  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);
});

test('CURRENT BEHAVIOUR: zero, negative, and non-numeric settlements are rejected', function () {
  var zeroDb = customerDb();
  var negativeDb = customerDb();
  var invalidDb = customerDb();
  assert.deepEqual(ledger.recordSettlement(zeroDb, 7, 0), { ok: false, error: 'Settlement amount must be greater than zero' });
  assert.deepEqual(ledger.recordSettlement(negativeDb, 7, -1), { ok: false, error: 'Settlement amount must be greater than zero' });

  var result = ledger.recordSettlement(invalidDb, 7, 'not-a-number');
  assert.equal(result.ok, false);
  assert.equal(result.error, 'Settlement amount must be greater than zero');
});

test('orders sort newest first and filter DD/MM/YYYY dates using YYYY-MM-DD boundaries', function () {
  var db = orderDb();
  assert.deepEqual(orders.list(db).map(function (order) { return order.id; }), [1, 2, 3]);
  assert.deepEqual(orders.list(db, { from: '2022-01-01', to: '2022-03-15' }).map(function (order) { return order.id; }), [1, 2]);
});

test('string settlement is numeric and invalid settlement amounts are rejected', function () {
  var db = customerDb();
  var result = ledger.recordSettlement(db, 7, '500', 'cash');
  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);
  assert.equal(ledger.recordSettlement(db, 7, 'not-a-number').ok, false);
  assert.equal(ledger.recordSettlement(db, 7, true).ok, false);
  assert.equal(ledger.recordSettlement(db, 7, 0).ok, false);
  assert.equal(ledger.recordSettlement(db, 7, -1).ok, false);
});

