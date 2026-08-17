const baseOrder = {
  entity_id: 10001,
  increment_id: '000010001',
  status: 'complete',
  created_at: '2024-01-01 10:00:00',
  updated_at: '2024-01-02 10:00:00',
  customer_id: 12345,
  customer_email: 'customer@example.com',
  customer_firstname: 'John',
  customer_lastname: 'Sample',
  grand_total: 99.99,
  billing_address: {
    firstname: 'John', lastname: 'Sample', telephone: '+441234567890', street: ['1 Test Street'], postcode: 'AB12CD', email: 'customer@example.com'
  },
  items: [{ sku: 'SKU-001', name: 'Sample Product', qty_ordered: 1, row_total: 99.99 }]
}

export function mockRecords(entity: string): Record<string, any>[] {
  if (entity === 'orders') return [baseOrder]
  if (entity === 'shipments') return [{ entity_id: 20001, order_id: 10001, increment_id: 'SHP-0001', created_at: '2024-01-02 10:00:00' }]
  if (entity === 'invoices') return [{ entity_id: 30001, order_id: 10001, increment_id: 'INV-0001', grand_total: 99.99, created_at: '2024-01-02 10:00:00' }]
  if (entity === 'creditmemos') return [{ entity_id: 40001, order_id: 10001, increment_id: 'CM-0001', grand_total: 0, created_at: '2024-01-03 10:00:00' }]
  return []
}

export function mockCustomTable(customTable: { name: string }, parentIds: unknown[]): Record<string, any>[] {
  return parentIds.map((id) => ({ id: `${customTable.name}-${id}`, order_id: id, source: 'mock', value: 'sample' }))
}
