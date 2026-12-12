(function () {
    const paymentOptions = [
        'Cash', 'BKash', 'Nagad', 'Rocket', 'Card',
        'Dutch-Bangla Bank', 'BRAC Bank', 'Islami Bank', 'City Bank', 'Standard Chartered Bank', 'DUE'
    ];

    function ensurePaymentModal() {
        let overlay = document.getElementById('paymentPopupOverlay');
        if (overlay) return overlay;

        const style = document.createElement('style');
        style.id = 'paymentPopupModalStyle';
        style.textContent = `
      #paymentPopupOverlay {
        display: none;
        position: fixed;
        inset: 0;
        background: rgba(11, 56, 97, 0.35);
        z-index: 6500;
        justify-content: center;
        align-items: center;
      }

      #paymentPopupCard {
        background: #f9f9f9;
        color: #2c3e50;
        font-family: 'Times New Roman', Times, serif;
        width: 460px;
        max-width: 92vw;
        padding: 22px 24px;
        border: 1px solid #0B3861;
        border-top: 4px solid #2980b9;
        border-radius: 5px;
        box-shadow: 0 10px 28px rgba(0, 0, 0, 0.25);
        text-align: center;
        box-sizing: border-box;
      }

      #paymentPopupCard h3 {
        font-family: 'Times New Roman', Times, serif;
        font-size: 28px;
        font-weight: 900;
        color: #B22222;
        text-transform: uppercase;
        margin: 0 0 12px 0;
        letter-spacing: 1px;
      }

      #paymentPopupCard p.amount {
        font-size: 20px;
        margin: 0 0 12px 0;
      }

      #paymentPopupCard .label {
        display: block;
        text-align: left;
        width: 100%;
        margin: 10px 0 5px;
        font-weight: bold;
        font-size: 16px;
        font-family: 'Times New Roman', Times, serif;
      }

      #paymentPopupCard .custom-select {
        position: relative;
        width: 100%;
        margin: 0 0 12px;
        user-select: none;
        font-size: 18px;
      }

      #paymentPopupCard .select-trigger {
        background: #fff;
        border: 1px solid #ccc;
        border-radius: 5px;
        padding: 10px 12px;
        text-align: left;
        cursor: pointer;
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-family: 'Times New Roman', Times, serif;
      }

      #paymentPopupCard .select-trigger .placeholder {
        color: #666;
      }

      #paymentPopupCard .select-arrow {
        margin-left: 10px;
        transition: transform .2s ease;
      }

      #paymentPopupCard .custom-select.open .select-arrow {
        transform: rotate(180deg);
      }

      #paymentPopupCard .options {
        position: absolute;
        left: 0;
        right: 0;
        top: calc(100% + 4px);
        background: #fff;
        border: 1px solid #ccc;
        border-radius: 5px;
        max-height: 170px;
        overflow-y: auto;
        box-shadow: 0 6px 18px rgba(0,0,0,0.12);
        z-index: 9999;
      }

      #paymentPopupCard .option {
        padding: 8px 12px;
        cursor: pointer;
        text-align: left;
        font-size: 17px;
      }

      #paymentPopupCard .option:hover {
        background: #f0f0f0;
      }

      #paymentPopupCard input[type="text"],
      #paymentPopupCard input[type="number"] {
        width: 100%;
        padding: 9px 10px;
        font-size: 18px;
        margin-bottom: 10px;
        border: 1px solid #ccc;
        border-radius: 5px;
        font-family: 'Times New Roman', Times, serif;
        box-sizing: border-box;
        background: #fff;
      }

      .payment-btn-row {
        display: flex;
        justify-content: center;
        gap: 12px;
        margin-top: 8px;
      }

      #confirmPayBtn {
        background: #2c3e50;
        color: white;
        padding: 8px 24px;
        border: none;
        border-radius: 4px;
        font-size: 19px;
        cursor: pointer;
        transition: background 0.3s ease;
        font-family: 'Times New Roman', Times, serif;
      }

      #confirmPayBtn:hover {
        background: #34495e;
      }

      #cancelPayBtn {
        background: #e74c3c;
        color: white;
        padding: 8px 20px;
        border: none;
        border-radius: 4px;
        font-size: 19px;
        cursor: pointer;
        transition: background 0.3s ease;
        font-family: 'Times New Roman', Times, serif;
      }

      #cancelPayBtn:hover {
        background: #c0392b;
      }
    `;
        document.head.appendChild(style);

        const optionsHtml = paymentOptions
            .map(opt => `<div class="option" data-value="${opt}">${opt}</div>`)
            .join('');

        overlay = document.createElement('div');
        overlay.id = 'paymentPopupOverlay';
        overlay.innerHTML = `
      <div id="paymentPopupCard">
        <h3>Payment Method</h3>
        <p class="amount"><strong>Quotation Amount:</strong> <span id="paymentPopupAmount">0.00</span>৳</p>

        <label class="label" for="paymentSelectTrigger">Payment Type</label>
        <div class="custom-select" id="paymentCustomSelect">
          <div class="select-trigger" id="paymentSelectTrigger" tabindex="0" aria-haspopup="listbox" aria-expanded="false">
            <span class="placeholder" id="paymentSelectedText">-- Select Payment Method --</span>
            <span class="select-arrow">▾</span>
          </div>
          <div class="options" id="paymentOptionsList" role="listbox" aria-hidden="true" style="display:none;">
            ${optionsHtml}
          </div>
        </div>

        <input type="hidden" id="paymentSelectValue" value="">

        <label class="label" for="paymentCardNumber">Card Number</label>
        <input type="text" id="paymentCardNumber" placeholder="Enter card number" maxlength="20" autocomplete="off" />

        <label class="label" for="paymentManualAmount">Amount</label>
        <input type="number" id="paymentManualAmount" placeholder="Enter amount" min="0" />

        <div class="payment-btn-row">
          <button type="button" id="confirmPayBtn">OK</button>
          <button type="button" id="cancelPayBtn">Cancel</button>
        </div>
      </div>
    `;
        document.body.appendChild(overlay);

        const custom = document.getElementById('paymentCustomSelect');
        const trigger = document.getElementById('paymentSelectTrigger');
        const optionsList = document.getElementById('paymentOptionsList');
        const hidden = document.getElementById('paymentSelectValue');
        const selectedText = document.getElementById('paymentSelectedText');
        const confirmBtn = document.getElementById('confirmPayBtn');
        const cancelBtn = document.getElementById('cancelPayBtn');

        function openSelect() {
            custom.classList.add('open');
            optionsList.style.display = 'block';
            optionsList.setAttribute('aria-hidden', 'false');
            trigger.setAttribute('aria-expanded', 'true');
        }

        function closeSelect() {
            custom.classList.remove('open');
            optionsList.style.display = 'none';
            optionsList.setAttribute('aria-hidden', 'true');
            trigger.setAttribute('aria-expanded', 'false');
        }

        function closeModal() {
            closeSelect();
            overlay.style.display = 'none';
        }

        trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            if (custom.classList.contains('open')) closeSelect();
            else openSelect();
        });

        trigger.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                if (custom.classList.contains('open')) closeSelect();
                else openSelect();
            } else if (e.key === 'Escape') {
                closeSelect();
            }
        });

        optionsList.addEventListener('click', function (e) {
            const opt = e.target.closest('.option');
            if (!opt) return;
            const val = opt.dataset.value;
            hidden.value = val;
            selectedText.textContent = val;
            selectedText.style.color = '#2c3e50';
            closeSelect();
        });

        document.addEventListener('click', function (e) {
            if (!custom.contains(e.target)) {
                closeSelect();
            }
        });

        cancelBtn.addEventListener('click', closeModal);

        overlay.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') {
                closeModal();
            }
        });

        confirmBtn.addEventListener('click', async function () {
            const payment = hidden.value;
            const cardNumber = document.getElementById('paymentCardNumber').value.trim();
            const manualAmount = document.getElementById('paymentManualAmount').value.trim();

            if (!payment) {
                alert('Please select a payment method!');
                return;
            }

            closeModal();

            if (typeof window.saveAndPrintInvoice === 'function') {
                await window.saveAndPrintInvoice(payment, cardNumber, manualAmount);
            } else if (typeof window.printInvoice === 'function') {
                window.printInvoice(payment, cardNumber, manualAmount);
            }
        });

        return overlay;
    }

    window.openPaymentPopup = function () {
        const overlay = ensurePaymentModal();
        const totalAmount = document.getElementById('SubTotal')?.textContent.trim() || '0.00';

        document.getElementById('paymentPopupAmount').textContent = totalAmount;
        document.getElementById('paymentSelectValue').value = '';
        document.getElementById('paymentSelectedText').textContent = '-- Select Payment Method --';
        document.getElementById('paymentSelectedText').style.color = '#666';
        document.getElementById('paymentOptionsList').style.display = 'none';
        document.getElementById('paymentCustomSelect').classList.remove('open');
        document.getElementById('paymentCardNumber').value = '';
        document.getElementById('paymentManualAmount').value = '';

        overlay.style.display = 'flex';
        document.getElementById('paymentSelectTrigger').focus();
    };
})();