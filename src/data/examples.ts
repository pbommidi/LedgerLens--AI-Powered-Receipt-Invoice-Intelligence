import { ExampleInvoice } from '../types';

export const EXAMPLE_INVOICES: ExampleInvoice[] = [
  {
    id: 'aws',
    label: 'AWS Cloud Services (€248.50)',
    text: `AWS EMEA SARL
Invoice Date: 15 August 2026
Cloud Services
Subtotal: €220.00
VAT: €28.50
Total: €248.50`,
  },
  {
    id: 'google-workspace',
    label: 'Google Workspace (€72.00)',
    text: `Google Workspace
Invoice: GW-2026-0815
Date: 15/08/2026
Total: €72.00
Business Productivity Software`,
  },
  {
    id: 'office-depot',
    label: 'Office Depot (€135.40)',
    text: `Office Depot
Receipt Date: 12 August 2026
Office Supplies
Total Paid: €135.40`,
  },
];
