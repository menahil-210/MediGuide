import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const brandColor = [25, 169, 130];
const darkText = [19, 32, 28];

function addHeader(doc, title, subtitle) {
  doc.setFillColor(...brandColor);
  doc.rect(0, 0, 210, 26, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(title, 14, 15);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(subtitle, 14, 22);
  doc.setTextColor(...darkText);
}

function saveDoc(doc, filename) {
  doc.save(`${filename}-${new Date().toISOString().slice(0, 10)}.pdf`);
}

export function generateMedicineReport({ user, cabinet, interactionResult }) {
  const doc = new jsPDF();
  addHeader(doc, 'MediGuide Medicine Report', 'Patient medicine summary for clinical review');

  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Patient', 14, 40);
  doc.setFont('helvetica', 'normal');
  doc.text(user?.name || 'Not provided', 45, 40);
  doc.text(user?.email || 'Email not provided', 45, 47);

  autoTable(doc, {
    startY: 58,
    head: [['Medicine', 'Generic Name', 'Type / Dosage']],
    body: cabinet.length
      ? cabinet.map((medicine) => [
          medicine.name,
          medicine.genericName || 'Not listed',
          medicine.dosage || medicine.rxOtc || 'Not listed',
        ])
      : [['No saved medicines', '-', '-']],
    headStyles: { fillColor: brandColor },
  });

  const finalY = doc.lastAutoTable.finalY + 12;
  doc.setFont('helvetica', 'bold');
  doc.text('Last Interaction Check', 14, finalY);
  doc.setFont('helvetica', 'normal');
  doc.text(`Severity: ${interactionResult?.severity || 'Not checked'}`, 14, finalY + 8);
  doc.text(interactionResult?.explanation || 'No interaction check has been run yet.', 14, finalY + 16, {
    maxWidth: 180,
  });

  saveDoc(doc, 'medicine-report');
}

export function generateMonthlyExpenseStatement({ user, transactions, monthlyDebit, monthlyCredit }) {
  const doc = new jsPDF();
  addHeader(doc, 'Monthly Expense Statement', 'Medicine purchases and reimbursements');

  doc.setFontSize(11);
  doc.text(`Patient: ${user?.name || 'Not provided'}`, 14, 40);
  doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 47);

  autoTable(doc, {
    startY: 58,
    head: [['Date', 'Description', 'Type', 'Amount']],
    body: transactions.length
      ? transactions.map((transaction) => [
          new Date(transaction.date).toLocaleDateString(),
          transaction.description || 'Medicine expense',
          transaction.type,
          `Rs. ${Number(transaction.amount).toLocaleString()}`,
        ])
      : [['-', 'No transactions logged', '-', 'Rs. 0']],
    headStyles: { fillColor: brandColor },
  });

  const net = monthlyCredit - monthlyDebit;
  autoTable(doc, {
    startY: doc.lastAutoTable.finalY + 10,
    body: [
      ['Total Debit', `Rs. ${monthlyDebit.toLocaleString()}`],
      ['Total Credit', `Rs. ${monthlyCredit.toLocaleString()}`],
      ['Net Total', `Rs. ${net.toLocaleString()}`],
    ],
    theme: 'grid',
    styles: { fontStyle: 'bold' },
  });

  saveDoc(doc, 'monthly-expense-statement');
}

export function generateInteractionReport({ user, interactionResult }) {
  const doc = new jsPDF();
  addHeader(doc, 'Drug Interaction Report', 'Medicine safety interaction summary');

  doc.setFontSize(11);
  doc.text(`Patient: ${user?.name || 'Not provided'}`, 14, 40);
  doc.text(`Overall Severity: ${interactionResult?.severity || 'Not checked'}`, 14, 48);

  autoTable(doc, {
    startY: 60,
    head: [['Medicines Checked', 'Severity', 'Explanation']],
    body: interactionResult?.interactions?.length
      ? interactionResult.interactions.map((item) => [
          item.drugs.join(' + '),
          item.severity,
          item.explanation,
        ])
      : [['No interaction pairs checked', interactionResult?.severity || '-', interactionResult?.explanation || '-']],
    headStyles: { fillColor: brandColor },
    columnStyles: { 2: { cellWidth: 100 } },
  });

  saveDoc(doc, 'interaction-report');
}

export function generateSafetyCertificate({ user }) {
  const canvas = document.createElement('canvas');
  canvas.width = 1600;
  canvas.height = 1100;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#f8fbfa';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = '#19a982';
  ctx.lineWidth = 26;
  ctx.strokeRect(60, 60, canvas.width - 120, canvas.height - 120);
  ctx.strokeStyle = '#13201c';
  ctx.lineWidth = 4;
  ctx.strokeRect(100, 100, canvas.width - 200, canvas.height - 200);

  ctx.fillStyle = '#19a982';
  ctx.font = 'bold 74px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('MediGuide', canvas.width / 2, 240);

  ctx.fillStyle = '#13201c';
  ctx.font = 'bold 58px Arial';
  ctx.fillText('Medicine Safety Awareness Certificate', canvas.width / 2, 365);

  ctx.font = '30px Arial';
  ctx.fillText('This certificate is proudly awarded to', canvas.width / 2, 470);

  ctx.font = 'bold 64px Arial';
  ctx.fillText(user?.name || 'MediGuide Learner', canvas.width / 2, 565);

  ctx.font = '30px Arial';
  ctx.fillText('for completing the MediGuide medicine safety awareness activity.', canvas.width / 2, 650);
  ctx.fillText(`Issued on ${new Date().toLocaleDateString()}`, canvas.width / 2, 730);

  ctx.fillStyle = '#e8f7f2';
  ctx.fillRect(670, 790, 260, 120);
  ctx.fillStyle = '#13201c';
  ctx.font = 'bold 24px Arial';
  ctx.fillText('QR READY', canvas.width / 2, 858);

  const doc = new jsPDF({ orientation: 'landscape', unit: 'px', format: [1600, 1100] });
  doc.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, 1600, 1100);
  saveDoc(doc, 'medicine-safety-certificate');
}
