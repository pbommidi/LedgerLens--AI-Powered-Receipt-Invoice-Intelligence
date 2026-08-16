// Generates a crisp realistic receipt PNG image data URL for instant live demonstration
export function getSampleStarbucksReceiptDataUrl(): string {
  if (typeof document === 'undefined') return '';
  const canvas = document.createElement('canvas');
  canvas.width = 440;
  canvas.height = 580;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Background - off-white thermal paper
  ctx.fillStyle = '#fbfaf8';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle border / shadow edge
  ctx.strokeStyle = '#e2dfd9';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, canvas.width - 2, canvas.height - 2);

  // Header
  ctx.fillStyle = '#1c1917';
  ctx.textAlign = 'center';
  
  ctx.font = 'bold 22px monospace';
  ctx.fillText('★ STARBUCKS COFFEE ★', 220, 50);

  ctx.font = '13px monospace';
  ctx.fillStyle = '#44403c';
  ctx.fillText('Store #4821 - Dublin Central', 220, 75);
  ctx.fillText('Tax Invoice / Official Receipt', 220, 95);

  // Divider
  ctx.strokeStyle = '#a8a29e';
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(30, 115);
  ctx.lineTo(410, 115);
  ctx.stroke();
  ctx.setLineDash([]);

  // Date & Order details
  ctx.textAlign = 'left';
  ctx.font = '14px monospace';
  ctx.fillStyle = '#1c1917';
  ctx.fillText('Date: 16 Aug 2026', 35, 145);
  ctx.fillText('Time: 09:42 AM', 35, 168);
  ctx.fillText('Order: #SB-94812', 260, 145);
  ctx.fillText('Cashier: Alex M.', 260, 168);

  // Divider
  ctx.strokeStyle = '#d6d3d1';
  ctx.beginPath();
  ctx.moveTo(30, 190);
  ctx.lineTo(410, 190);
  ctx.stroke();

  // Line items
  ctx.font = 'bold 14px monospace';
  ctx.fillText('QTY  ITEM                         PRICE', 35, 215);

  ctx.font = '14px monospace';
  ctx.fillText(' 1   Grande Caffe Latte            €4.65', 35, 250);
  ctx.fillText(' 1   Butter Croissant              €3.85', 35, 280);

  // Divider
  ctx.strokeStyle = '#a8a29e';
  ctx.beginPath();
  ctx.moveTo(30, 320);
  ctx.lineTo(410, 320);
  ctx.stroke();

  // Financial summary
  ctx.fillText('Subtotal:                         €7.14', 35, 355);
  ctx.fillText('VAT (19%):                        €1.36', 35, 385);

  // TOTAL
  ctx.font = 'bold 20px monospace';
  ctx.fillText('TOTAL DUE:                €8.50', 35, 435);

  // Payment Method
  ctx.font = '13px monospace';
  ctx.fillStyle = '#44403c';
  ctx.fillText('Payment: Contactless VISA •••• 4019', 35, 480);
  ctx.fillText('Auth Code: 049182 | Approved', 35, 502);

  // Footer message
  ctx.textAlign = 'center';
  ctx.font = 'italic 12px monospace';
  ctx.fillStyle = '#78716c';
  ctx.fillText('Thank you for visiting Starbucks!', 220, 545);

  return canvas.toDataURL('image/png');
}
