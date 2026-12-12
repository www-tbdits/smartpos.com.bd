function collectInvoicePayload(paymentMethod, cardNumber, manualAmount) {
    const now = new Date();
    const dateStr = now.toLocaleDateString('en-GB');
    const timeStr = now.toLocaleTimeString('en-GB', { hour12: false });
    const invoiceDateCombined = `${dateStr} ${timeStr}`;

    const invoiceNumber = document.getElementById('invoiceNumber').value.trim() || 'N/A';
    const customerId = document.getElementById('customerId').value.trim() || '';
    const customerName = document.getElementById('customerName').value.trim() || '';
    const customerMobile = document.getElementById('customerMobile').value.trim() || '';
    const customerAddress = document.getElementById('customerAddress').value.trim() || '';
    const remarks = document.getElementById('remarks')?.value.trim() || '';
    const inStock = Boolean(document.getElementById('InStock')?.checked);

    const rowsData = [];
    const items = [];
    const tableRows = document.querySelectorAll('#productTable tbody tr');

    tableRows.forEach((row, index) => {
        const description = row.querySelector('.description').textContent;
        const qty = row.querySelector('.qty').textContent;
        const rate = row.querySelector('.rate').textContent;
        const amount = row.querySelector('.amount').textContent;

        rowsData.push({ description, qty, rate, amount });
        items.push({
            slNo: index + 1,
            description: description.trim(),
            qty: parseInt(qty, 10) || 0,
            rate: parseFloat(rate) || 0,
            amount: parseFloat(amount) || 0
        });
    });

    const totalQty = document.getElementById('totalQty').textContent;
    const totalAmount = document.getElementById('totalAmount').textContent;
    const vatPercent = document.getElementById('vatInput').value || 0;
    const vatAmount = document.getElementById('vatAmount').textContent;
    const discountPercent = document.getElementById('discountPercent').value || 0;
    const discountAmount = document.getElementById('discountAmount').textContent;
    const subTotal = document.getElementById('SubTotal').textContent;

    const baseDoc = {
        customerId,
        customerName,
        customerMobile,
        customerAddress,
        date: dateStr,
        time: timeStr,
        totalQty: parseInt(totalQty, 10) || 0,
        totalAmount: parseFloat(totalAmount) || 0,
        vatPercent: parseFloat(vatPercent) || 0,
        vatAmount: parseFloat(vatAmount) || 0,
        discountPercent: parseFloat(discountPercent) || 0,
        discountAmount: parseFloat(discountAmount) || 0,
        subTotal: parseFloat(subTotal) || 0,
        paymentSelectValue: paymentMethod || '',
        cardNumber: cardNumber || '',
        manualAmount: manualAmount !== '' ? (parseFloat(manualAmount) || 0) : (parseFloat(subTotal) || 0),
        remarks,
        inStock,
        items,
        createdAtMs: Date.now()
    };

    const firestoreDoc = {
        ...baseDoc,
        invoiceNumber,
        invoiceDate: invoiceDateCombined
    };

    const quotationDoc = {
        ...baseDoc,
        docType: 'quotation',
        quotationNumber: invoiceNumber,
        quotationDate: invoiceDateCombined
    };

    const viewData = {
        invoiceNumber,
        invoiceDate: invoiceDateCombined,
        customerName,
        customerMobile,
        customerAddress,
        paymentMethod,
        cardNumber,
        manualAmount,
        remarks,
        rowsData,
        totalQty,
        totalAmount,
        vatPercent,
        vatAmount,
        discountPercent,
        discountAmount,
        subTotal
    };

    return { firestoreDoc, quotationDoc, viewData };
}

function renderInvoiceHtml(view) {
    const rowsHTML = (view.rowsData || []).map((r, index) => `
    <tr>
      <td>${index + 1}</td>
      <td>${r.description}</td>
      <td>${r.qty}</td>
      <td>${r.rate}</td>
      <td>${r.amount}</td>
    </tr>
  `).join('');

    const paymentMethod = view.paymentMethod || '';
    const cardNumber = view.cardNumber || '';
    const manualAmount = view.manualAmount || '';
    const remarksText = view.remarks || '';
    const invoiceDateText = view.invoiceDate || `${new Date().toLocaleDateString('en-GB')} ${new Date().toLocaleTimeString('en-GB', { hour12: false })}`;

    return `
    <html>
      <head>
        <title>Quotation</title>
        <style>
body {
  font-family: 'Times New Roman', Times, serif;
  padding: 20px;
  margin: 0;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.header img {
  height: 100px;
}

table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 0px;
}

table, th, td {
  border: 1px solid #333;
}

th, td {
  padding: 6px;
  text-align: center;
  font-size: 14px;
}

.summary {
  text-align: right;
  margin-top: 0px;
  font-size: 14px;
}
.summary p {
  margin: 3px 0;
}

.customer-info {
  margin-top: 10px;
  font-size: 14px;
}

@media print {
  @page {
    size: auto;
    margin: 5mm;
  }
@media print and (max-width: 80mm) {
  .header-80mm {
    display: block !important;
  }
  .header-a4 {
    display: none !important;
  }
}

  html, body {
    width: auto;
    height: auto;
    margin: 0;
    padding: 0;
  }

  table {
    table-layout: auto;
    width: 100%;
    page-break-inside: avoid;
  }

  tr, td, th {
    page-break-inside: avoid;
    page-break-after: auto;
    white-space: normal;
    word-break: none;
  }

  table, th, td {
    font-size: 10px;
    padding: 0px;
  }

  .header img {
    height: 100px;
  }

  .customer-info, .payment-info, .summary {
    font-size: 12px;
  }
}

@media print and (min-width: 500px) {
  @page {
    size: A4;
    margin: 15mm;
  }

  html, body {
    width: auto;
    height: auto;
    margin: 0;
    padding: 0;
  }

  body {
    display: flex;
    flex-direction: column;
    min-height: 100vh;
  }

  table {
    table-layout: auto;
    width: 100%;
    page-break-inside: avoid;
  }

  tr, td, th {
    page-break-inside: avoid;
    page-break-after: auto;
    white-space: normal;
    word-break: break-word;
  }

  .summary {
    margin-top: auto;
  }

  .footer {
    margin-top: auto;
    border-top: 1px solid #000;
    font-size: 14px;
    text-align: center;
  }
}

@media print and (max-width: 500px) {
  body {
    display: block;
    min-height: auto;
  }

  .summary {
    margin-top: 0;
  }

  .footer {
    margin-top: 8px;
    font-size: 12px;
    border-top: 1px solid #000;
  }

  table {
    table-layout: auto;
    width: 100%;
  }
}

  .invoice-info p {
    margin: 0;
    font-family: 'Times New Roman', Times, serif;
    font-size: 14px;
    font-weight: bold;
  }

  @media print and (max-width: 80mm) {
    .invoice-info {
      display: flex;
      justify-content: space-between;
      align-items: center;
      width: 100%;
    }
    .invoice-info p {
      display: inline-block;
      margin: 0;
    }
  }

.invoice-info {
  display: flex;
  justify-content: space-between;
  flex-wrap: nowrap;
  margin-top: 0px;
}

.customer-info, .payment-info {
  flex: 1;
  min-width: 0;
}

.payment-info {
  text-align: right;
}

@media print and (min-width: 500px) {
  .invoice-info {
    flex-direction: row;
  }
  .payment-info {
    font-size: 14px;
  }
}

@media print and (max-width: 500px) {
  .invoice-info {
    flex-direction: row;
  }
  .customer-info {
    width: 60%;
  }
  .payment-info {
    width: 40%;
    text-align: right;
    font-size: 10px;
  }
}

  @media print and (max-width: 80mm) {
    .signature-block {
      display: none !important;
    }
    .thank-signature-line {
      justify-content: center !important;
    }
  }
</style>
      </head>
      <body>

<div class="header-a4" style="
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 2px solid #000;
  padding-bottom: 10px;
  margin-bottom: 15px;
">
  <div style="flex: 1;">
    <h2 style="margin: 0; font-size: 22px; font-weight: 800; color: #000;">
      TECH BD IT SOLUTIONS
    </h2>
    <p style="margin: 2px 0; font-size: 14px;">Elephant Road, Dhaka, Bangladesh</p>
    <p style="margin: 2px 0; font-size: 14px;">
     Call:  09638665205 | +8801516-573873 | +8801323056735
    </p>
    <p style="margin: 2px 0; font-size: 14px;">
      Web: www-tbdits.github.io/techbditsolutions.com
    </p>
    <p style="margin: 2px 0; font-size: 14px;">
      Email: info.techbditsolutions@gmail.com
    </p>
  </div>
  <div style="text-align: right;">
    <img src="images/PosLogo.png" alt="Company Logo" style="height: 100px;">
  </div>
</div>

<div class="header-80mm" style="
  text-align: center;
  font-family: 'Times New Roman', serif;
  margin-bottom: 8px;
  border-bottom: 1px solid #000;
  padding-bottom: 4px;
  display: none;
">
  <div style="margin-bottom: 4px;">
    <img src="images/PosLogo.png" alt="Logo" style="height: 60px;">
  </div>
  <div style="font-size: 12px; line-height: 1.2;">
    <strong style="font-size: 14px;">TECH BD IT SOLUTIONS</strong><br>
    Elephant Road, Dhaka, Bangladesh<br>
    Call: 09638665205, +8801516-573873 +8801323056735<br>
      Web: www-tbdits.github.io/techbditsolutions.com Email: info.techbditsolutions@gmail.com<br>
  </div>
</div>

<div class="invoice-info">
  <p class="invoice-number">
    <strong>Quotation No:</strong> ${view.invoiceNumber || 'N/A'}
  </p>
  <p class="invoice-date">
    <strong>Quotation Date:</strong> ${invoiceDateText}
  </p>
</div>

<div class="invoice-info">
  <div class="customer-info">
    <h3>QUOTATION TO:</h3>
    <p><strong>Name:</strong> ${view.customerName || ''}</p>
    <p><strong>Mobile:</strong> ${view.customerMobile || ''}</p>
    <p><strong>Address:</strong> ${view.customerAddress || ''}</p>
  </div>

  <div class="payment-info">
    <h3>PAYMENT INFORMATION</h3>
    <p>Mohammad Jems Ahmed </p>
    <p>Tech BD IT Solutions</p>
    <p><strong>Account:</strong> ${paymentMethod}</p>
  </div>
</div>

<table>
  <thead>
    <tr>
      <th>Sl.No</th>
      <th>Description</th>
      <th>Qnt</th>
      <th>Rate</th>
      <th>Amount</th>
    </tr>
  </thead>
  <tbody>
    ${rowsHTML}
  </tbody>
</table>

<div class="summary">
  <p><strong>Total Qty:</strong> ${view.totalQty}</p>
  <p><strong>Total:</strong> ${view.totalAmount}৳</p>
  <p><strong>VAT (%):</strong> ${view.vatPercent}%</p>
  <p><strong>VAT Amount:</strong> ${view.vatAmount}৳</p>
  <p><strong>Discount (%):</strong> ${view.discountPercent}%</p>
  <p><strong>Discount Amount:</strong> ${view.discountAmount}৳</p>
  <hr>
  <p style="font-size: 16px;"><strong>Sub Total:</strong> ${view.subTotal}৳</p>
</div>

<div style="margin-top: 0px; font-size: 14px; padding: 0px; border: 0px solid; border-radius: 8px;">
  ${remarksText
            ? `<p style="font-weight: bold; color: #000;">Remarks: ${remarksText}</p>`
            : ''
        }
  ${paymentMethod || cardNumber || manualAmount
            ? `<p><strong>Payment Info:</strong> ${paymentMethod || ''}</p>
         ${cardNumber ? `<p><strong>Card No:</strong> ${cardNumber}</p>` : ''}
         ${manualAmount ? `<p><strong>Amount Paid:</strong> ৳${manualAmount}</p>` : ''}
         <p style="color: red; font-weight: bold; margin-top: 5px;">
           50% advance payment is required to process this order.
         </p>

         <div class="thank-signature-line" style="display: flex; justify-content: space-between; align-items: center; margin-top: 8px;">
            <p style="color: black; font-weight: bold; margin: 0;">
              Thank you For Service with Tech bd it Solutions.
            </p>
            <div class="signature-block" style="text-align: center; width: 180px; margin-left: 10px;">
              <div style="border-top: 1px solid #000; width: 100%; margin-bottom: 5px;"></div>
              <p style="margin: 0; font-weight: bold; font-size: 13px;">Authorized Signature</p>
            </div>
         </div>`
            : `<p style="color: #000;"><strong>No Payment Info Provided</strong></p>`
        }
</div>
<div style="margin-top: 12px; padding-top: 10px; border-top: 1.5px solid #000; font-size: 12.5px; line-height: 1.55; text-align: center; color: #111111; font-family: 'Times New Roman', Times, serif;">
  <p style="margin: 0; white-space: nowrap;">
    <strong>System By:</strong> Tech BD IT Solutions &nbsp;|&nbsp; <strong>Phone:</strong> 09638665205, +8801516-573873, +8801323056735
  </p>
  <p style="margin: 2px 0 0 0; white-space: nowrap;">
    <strong>Email:</strong> info.techbditsolutions@gmail.com &nbsp;|&nbsp; <strong>Web:</strong> www-tbdits.github.io/techbditsolutions.com &nbsp;|&nbsp; Elephant Road, Dhaka, Bangladesh
  </p>
</div>

      </body>
    </html>
  `;
}

function openPrintPopup(invoiceContent, shouldReload = false) {
    const width = 600;
    const height = 700;
    const left = (screen.width / 2) - (width / 2);
    const top = (screen.height / 2) - (height / 2);
    const options = `width=${width},height=${height},top=${top},left=${left},resizable=yes,scrollbars=yes`;

    const printWindow = window.open('', '', options);
    if (printWindow) {
        printWindow.document.open();
        printWindow.document.write(invoiceContent);
        printWindow.document.close();
        printWindow.focus();

        let printConfirmed = false;

        printWindow.onafterprint = function () {
            if (printConfirmed) {
                printWindow.close();
                if (shouldReload) {
                    window.location.reload();
                }
            } else {
                printWindow.close();
            }
        };

        printWindow.onload = function () {
            setTimeout(() => {
                printConfirmed = true;
                printWindow.print();
            }, 300);
        };

    } else {
        alert('Popup blocked! Please allow popups for this site.');
    }
}

function printInvoice(paymentMethod, cardNumber, manualAmount) {
    const { viewData } = collectInvoicePayload(paymentMethod, cardNumber, manualAmount);
    const invoiceContent = renderInvoiceHtml(viewData);
    openPrintPopup(invoiceContent, true);
}
