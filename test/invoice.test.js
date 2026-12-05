var test = require('node:test');
var assert = require('node:assert/strict');
var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

var orders = [
  {
    id: 1001,
    coupon: '',
    items: [
      { name: 'Rice', price: 100, qty: 2, hsn: '1006', gstRate: 5 },
      { name: 'Ghee', price: 100, qty: 1, hsn: '0405', gstRate: 12 }
    ],
    invoice: { subtotal: 300, discount: 0, tax: 22, cgst: 11, sgst: 11, total: 322, gst: [5, 12] },
    checkout: { subtotal: 300, discount: 0, tax: 22, total: 322 }
  },
  {
    id: 1002,
    coupon: 'SAVE10',
    items: [
      { name: 'Rice', price: 100, qty: 6, hsn: '1006', gstRate: 5 },
      { name: 'Tea', price: 100, qty: 2, hsn: '0902', gstRate: 18 }
    ],
    invoice: { subtotal: 800, discount: 80, tax: 59.4, cgst: 29.7, sgst: 29.7, total: 779.4, gst: [5, 18] },
    checkout: { subtotal: 800, discount: 80, tax: 59.4, total: 779.4 }
  },
  {
    id: 1004,
    coupon: 'SAVE10',
    items: [
      { name: 'Rice', price: 1000, qty: 1, hsn: '1006', gstRate: 5 },
      { name: 'Ghee', price: 1000, qty: 1, hsn: '0405', gstRate: 12 },
      { name: 'Tea', price: 240, qty: 1, hsn: '0902', gstRate: 18 }
    ],
    invoice: { subtotal: 2240, discount: 150, tax: 198.92, cgst: 99.46, sgst: 99.46, total: 2288.92, gst: [5, 12, 18] },
    checkout: { subtotal: 2240, discount: 150, tax: 198.92, total: 2288.92 }
  },
  {
    id: 1008,
    coupon: '',
    items: [
      { name: 'Tea', price: 100, qty: 10, hsn: '0902', gstRate: 18 }
    ],
    invoice: { subtotal: 1000, discount: 0, tax: 180, cgst: 90, sgst: 90, total: 1180, gst: [18] },
    checkout: { subtotal: 1000, discount: 0, tax: 180, total: 1180 }
  }
];

orders.forEach(function (order) {
  test('CURRENT BEHAVIOUR: invoice figures for order #' + order.id, function () {
    var figures = invoice.computeInvoiceFigures(order);
    var totals = pricing.computeTotals(order.items, order.coupon);

    assert.deepEqual({
      subtotal: figures.subtotal,
      discount: figures.discount,
      tax: figures.tax,
      cgst: figures.cgst,
      sgst: figures.sgst,
      total: figures.total,
      gst: figures.rows.map(function (row) { return row.gstPercent; })
    }, order.invoice);
    assert.deepEqual({
      subtotal: totals.subtotal,
      discount: totals.discount,
      tax: totals.tax,
      total: totals.total
    }, order.checkout);
  });

  test('invoice matches checkout figures for order #' + order.id, function () {
    var figures = invoice.computeInvoiceFigures(order);
    var totals = pricing.computeTotals(order.items, order.coupon);

    assert.equal(figures.subtotal, totals.subtotal);
    assert.equal(figures.discount, totals.discount);
    assert.equal(figures.tax, totals.tax);
    assert.equal(figures.cgst, totals.cgst);
    assert.equal(figures.sgst, totals.sgst);
    assert.equal(figures.total, totals.total);
    assert.deepEqual(figures.rows.map(function (row) {
      return { hsn: row.hsn, gstPercent: row.gstPercent, line: row.line, lineTax: row.lineTax };
    }), totals.lines.map(function (line) {
      return { hsn: line.hsn, gstPercent: line.gstPercent, line: line.gross, lineTax: line.tax };
    }));
  });
});

test('invoice uses HSN slabs when saved gstRate conflicts for orders #1001, #1002, and #1004', function () {
  var savedOrders = [
    {
      id: 1001,
      coupon: '',
      items: [
        { name: 'Tea', price: 140, qty: 2, hsn: '0902', gstRate: 18 },
        { name: 'Pulses', price: 165, qty: 2, hsn: '0713', gstRate: 18 }
      ],
      expected: { subtotal: 610, discount: 0, tax: 66.9, cgst: 33.45, sgst: 33.45, total: 676.9, gst: [18, 5] }
    },
    {
      id: 1002,
      coupon: 'SAVE10',
      items: [
        { name: 'Rice', price: 640, qty: 1, hsn: '1006', gstRate: 18 },
        { name: 'Oil', price: 190, qty: 2, hsn: '1512', gstRate: 18 }
      ],
      expected: { subtotal: 1020, discount: 102, tax: 45.9, cgst: 22.95, sgst: 22.95, total: 963.9, gst: [5, 5] }
    },
    {
      id: 1004,
      coupon: 'SAVE10',
      items: [
        { name: 'Groundnut Oil', price: 1120, qty: 2, hsn: '1508', gstRate: 18 }
      ],
      expected: { subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5, gst: [5] }
    }
  ];

  savedOrders.forEach(function (order) {
    var figures = invoice.computeInvoiceFigures(order);
    assert.deepEqual({
      subtotal: figures.subtotal,
      discount: figures.discount,
      tax: figures.tax,
      cgst: figures.cgst,
      sgst: figures.sgst,
      total: figures.total,
      gst: figures.rows.map(function (row) { return row.gstPercent; })
    }, order.expected, 'order #' + order.id);
  });
});

