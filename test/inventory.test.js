var test = require('node:test');
var assert = require('node:assert');
var inventory = require('../lib/inventory');
var orders = require('../lib/orders');

test('inventory.check allows a quantity equal to sellable stock', function () {
  var products = [{ id: 1, name: 'Widget', stock: 1, reserved: 0 }];
  var result = inventory.check(products, [{ id: 1, qty: 1 }]);

  assert.deepStrictEqual(result, { ok: true });
});

test('inventory.check rejects quantities above stock and accepts zero quantity', function () {
  var products = [{ id: 1, name: 'Widget', stock: 1, reserved: 0 }];

  assert.strictEqual(inventory.check(products, [{ id: 1, qty: 2 }]).ok, false);
  assert.deepStrictEqual(inventory.check(products, [{ id: 1, qty: 0 }]), { ok: true });
});

test('inventory.check allows buying all remaining sellable units when stock is partly reserved', function () {
  var products = [{ id: 1, name: 'Widget', stock: 4, reserved: 3 }];

  assert.deepStrictEqual(inventory.check(products, [{ id: 1, qty: 1 }]), { ok: true });
});

test('cancelling a pending order restores stock and leaves reserved units unchanged', function () {
  var product = { id: 7, sku: 'SKU-7', name: 'Widget', hsn: '1234', price: 12, stock: 5, reserved: 1 };
  var db = {
    products: [product],
    orders: [],
    nextOrderId: 1001,
    customers: [],
    auditLog: []
  };
  var items = [{ id: product.id, sku: product.sku, name: product.name, hsn: product.hsn, price: product.price, qty: 2 }];
  var before = { stock: product.stock, reserved: product.reserved };

  inventory.reserve(db.products, items);
  var afterReserve = { stock: product.stock, reserved: product.reserved };
  var order = orders.add(db, { status: 'pending', items: items, paymentMode: 'cash', total: 24 });

  assert.strictEqual(orders.cancel(db, order.id, 'test cancellation').ok, true);
  var afterCancel = { stock: product.stock, reserved: product.reserved };

  assert.deepStrictEqual(before, { stock: 5, reserved: 1 });
  assert.deepStrictEqual(afterReserve, { stock: 3, reserved: 1 });
  assert.deepStrictEqual(afterCancel, { stock: 5, reserved: 1 });
});

test('inventory allows exactly the remaining sellable quantity and rejects more', function () {
  var products = [{ id: 1, name: 'Widget', stock: 4, reserved: 3 }];

  assert.deepStrictEqual(inventory.check(products, [{ id: 1, qty: 1 }]), { ok: true });
  assert.strictEqual(inventory.check(products, [{ id: 1, qty: 2 }]).ok, false);
});

test('cancelling a pending order returns its items to stock exactly once', function () {
  var product = { id: 7, sku: 'SKU-7', name: 'Widget', hsn: '1234', price: 12, stock: 5, reserved: 1 };
  var db = { products: [product], orders: [], nextOrderId: 1001, customers: [], auditLog: [] };
  var items = [{ id: product.id, sku: product.sku, name: product.name, hsn: product.hsn, price: product.price, qty: 2 }];
  var before = { stock: product.stock, reserved: product.reserved };

  inventory.reserve(db.products, items);
  var afterReserve = { stock: product.stock, reserved: product.reserved };
  var order = orders.add(db, { status: 'pending', items: items, paymentMode: 'cash', total: 24 });

  assert.strictEqual(orders.cancel(db, order.id, 'test cancellation').ok, true);
  var afterCancel = { stock: product.stock, reserved: product.reserved };
  assert.strictEqual(orders.cancel(db, order.id, 'repeat cancellation').ok, false);
  var afterSecondCancel = { stock: product.stock, reserved: product.reserved };

  assert.deepStrictEqual(before, { stock: 5, reserved: 1 });
  assert.deepStrictEqual(afterReserve, { stock: 3, reserved: 1 });
  assert.deepStrictEqual(afterCancel, { stock: 5, reserved: 1 });
  assert.deepStrictEqual(afterSecondCancel, afterCancel);
});

