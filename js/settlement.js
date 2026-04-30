// settlement.js

document.addEventListener("DOMContentLoaded", async function () {
    const urlParams = new URLSearchParams(window.location.search);
    const eventId = parseInt(urlParams.get('id'));
    const userId = sessionStorage.getItem("userId") || "1";

    if (!eventId) {
        alert("No Event ID specified.");
        window.location.href = "pastevents.html";
        return;
    }

    try {
        let res = await fetch(`http://127.0.0.1:8080/api/events/${eventId}`, {
            headers: { "Authorization": userId }
        });
        if (!res.ok) throw new Error("Event not found");
        let p = await res.json();

        if (p.status.includes('SETTLEMENT') && !p.status.includes('MODIFICATION_REQUIRED')) {
            alert("Settlement already submitted for this event.");
            window.location.href = "pastevents.html";
            return;
        }

        document.getElementById("eventId").value = eventId;
        document.getElementById("eventTitle").innerText = "Bill Settlement: " + p.title;

        // Pre-fill expenses from the approved budget items
        let expContainer = document.getElementById("expensesContainer");
        if (p.budgetItems && p.budgetItems.length > 0) {
            expContainer.innerHTML = ""; // Clear default empty row
            p.budgetItems.forEach(item => {
                const newRow = document.createElement("div");
                newRow.className = "dynamic-row exp-row";
                newRow.innerHTML = `
                    <div>
                        <label style="font-size:12px; color:var(--text-muted); margin-bottom:4px; display:block;">Category</label>
                        <input type="text" class="exp-category" placeholder="Category" value="Event Expense" required>
                    </div>
                    <div>
                        <label style="font-size:12px; color:var(--text-muted); margin-bottom:4px; display:block;">Item Name</label>
                        <input type="text" class="exp-name" value="${item.itemName || ''}" required>
                    </div>
                    <div>
                        <label style="font-size:12px; color:var(--text-muted); margin-bottom:4px; display:block;">Amount (₹)</label>
                        <input type="number" class="exp-amount" value="${item.amount || 0}" required oninput="calculateBalance()">
                    </div>
                    <div>
                        <label style="font-size:12px; color:var(--text-muted); margin-bottom:4px; display:block;">Vendor / Bill No</label>
                        <input type="text" class="exp-vendor" placeholder="Vendor / Bill No">
                    </div>
                    <div>
                        <label style="font-size:12px; color:var(--text-muted); margin-bottom:4px; display:block;">Status</label>
                        <select class="exp-payment-status" required>
                            <option value="YET_TO_BE_PAID">Yet to be Paid</option>
                            <option value="ALREADY_PAID">Already Paid</option>
                            <option value="REIMBURSE_TO_STUDENT">Reimburse to Student</option>
                        </select>
                    </div>
                    <div>
                        <select class="exp-proof-form" required>
                            <option value="BILL">Bill / Receipt Attached</option>
                            <option value="SELF_DECLARATION">Self-Declaration</option>
                            <option value="NONE">No Proof</option>
                        </select>
                    </div>
                    <div>
                        <label style="font-size:12px; color:var(--text-muted); margin-bottom:4px; display:block;">Receipt Image/Link</label>
                        <input type="url" class="exp-receipt-url" placeholder="Drive / Imgur Link" required>
                    </div>
                    <div class="btn-remove-wrapper">
                        <button type="button" class="btn-action btn-remove" onclick="removeRow(this, 'exp')">✕</button>
                    </div>
                `;
                expContainer.appendChild(newRow);
            });
            calculateBalance();
        }

    } catch (e) {
        console.error(e);
        alert("Error loading event: " + e.message);
        window.location.href = "pastevents.html";
    }
});

function addFundRow() {
    const container = document.getElementById("fundsContainer");
    const newRow = document.createElement("div");
    newRow.className = "dynamic-row fund-row";
    newRow.innerHTML = `
        <input type="text" class="fund-source" placeholder="Source (e.g. Sponsor, Institute)" required>
        <input type="number" class="fund-amount" placeholder="Amount (₹)" required oninput="calculateBalance()">
        <div class="btn-remove-wrapper" style="flex: 0 0 auto;">
            <button type="button" class="btn-action btn-remove" onclick="removeRow(this, 'fund')">✕</button>
        </div>
    `;
    container.appendChild(newRow);
}

function addExpenseRow() {
    const container = document.getElementById("expensesContainer");
    const newRow = document.createElement("div");
    newRow.className = "dynamic-row exp-row";
    newRow.innerHTML = `
        <div>
            <label style="font-size:12px; color:var(--text-muted); margin-bottom:4px; display:block;">Category</label>
            <input type="text" class="exp-category" placeholder="Category" required>
        </div>
        <div>
            <label style="font-size:12px; color:var(--text-muted); margin-bottom:4px; display:block;">Item Name</label>
            <input type="text" class="exp-name" placeholder="Item Name" required>
        </div>
        <div>
            <label style="font-size:12px; color:var(--text-muted); margin-bottom:4px; display:block;">Amount (₹)</label>
            <input type="number" class="exp-amount" placeholder="Amount (₹)" required oninput="calculateBalance()">
        </div>
        <div>
            <label style="font-size:12px; color:var(--text-muted); margin-bottom:4px; display:block;">Vendor / Bill No</label>
            <input type="text" class="exp-vendor" placeholder="Vendor / Bill No">
        </div>
        <div>
            <label style="font-size:12px; color:var(--text-muted); margin-bottom:4px; display:block;">Status</label>
            <select class="exp-payment-status" required>
                <option value="YET_TO_BE_PAID">Yet to be Paid</option>
                <option value="ALREADY_PAID">Already Paid</option>
                <option value="REIMBURSE_TO_STUDENT">Reimburse to Student</option>
            </select>
        </div>
        <div>
            <label style="font-size:12px; color:var(--text-muted); margin-bottom:4px; display:block;">Proof</label>
            <select class="exp-proof-form" required>
                <option value="BILL">Bill / Receipt Attached</option>
                <option value="SELF_DECLARATION">Self-Declaration</option>
                <option value="NONE">No Proof</option>
            </select>
        </div>
        <div>
            <label style="font-size:12px; color:var(--text-muted); margin-bottom:4px; display:block;">Receipt Image/Link</label>
            <input type="url" class="exp-receipt-url" placeholder="Drive / Imgur Link" required>
        </div>
        <div class="btn-remove-wrapper">
            <button type="button" class="btn-action btn-remove" onclick="removeRow(this, 'exp')">✕</button>
        </div>
    `;
    container.appendChild(newRow);
}

function removeRow(btn, type) {
    btn.closest('.dynamic-row').remove();
    calculateBalance();
}

function calculateBalance() {
    let totalFunds = 0;
    document.querySelectorAll(".fund-amount").forEach(input => {
        let val = parseFloat(input.value) || 0;
        totalFunds += val;
    });

    let totalExp = 0;
    document.querySelectorAll(".exp-amount").forEach(input => {
        let val = parseFloat(input.value) || 0;
        totalExp += val;
    });

    let balance = totalFunds - totalExp;

    document.getElementById("totalFunds").innerText = totalFunds.toFixed(2);
    document.getElementById("totalExpenses").innerText = totalExp.toFixed(2);

    let balDisplay = document.getElementById("balanceDisplay");
    balDisplay.innerText = "₹" + balance.toFixed(2);

    if (balance < 0) {
        balDisplay.style.color = "red";
        balDisplay.innerHTML += " (Deficit - Claim Reimbursement)";
    } else if (balance > 0) {
        balDisplay.style.color = "green";
        balDisplay.innerHTML += " (Surplus - Return to Institute)";
    } else {
        balDisplay.style.color = "blue";
        balDisplay.innerHTML += " (Balanced)";
    }
}

async function submitSettlement() {
    let id = document.getElementById("eventId").value;
    let docsLink = document.getElementById("docsLink").value;
    const userId = sessionStorage.getItem("userId") || "1";

    if (!id || !docsLink) {
        alert("Please provide the General Documents link.");
        return;
    }

    let funds = [];
    document.querySelectorAll(".fund-row").forEach(row => {
        let source = row.querySelector(".fund-source").value;
        let amt = parseFloat(row.querySelector(".fund-amount").value) || 0;
        if (amt > 0) funds.push({ source: source, amount: amt });
    });

    let expenses = [];
    document.querySelectorAll(".exp-row").forEach(row => {
        let cat = row.querySelector(".exp-category").value;
        let name = row.querySelector(".exp-name").value;
        let amt = parseFloat(row.querySelector(".exp-amount").value) || 0;
        let vendor = row.querySelector(".exp-vendor").value;
        let paymentStatus = row.querySelector(".exp-payment-status").value;
        let proofType = row.querySelector(".exp-proof-form").value;
        let receiptUrl = row.querySelector(".exp-receipt-url") ? row.querySelector(".exp-receipt-url").value : null;
        if (name && amt > 0) expenses.push({ category: cat, itemName: name, amount: amt, vendorInfo: vendor, paymentStatus: paymentStatus, proofType: proofType, receiptUrl: receiptUrl });
    });

    if (funds.length === 0 && expenses.length === 0) {
        alert("Please add at least one fund or expenditure item.");
        return;
    }

    let payload = {
        funds: funds,
        expenses: expenses,
        documentsLink: docsLink
    };

    try {
        let res = await fetch(`http://127.0.0.1:8080/api/events/${id}/settlements`, {
            method: "POST",
            headers: { "Content-Type": "application/json", "Authorization": userId },
            body: JSON.stringify(payload)
        });

        if (!res.ok) throw new Error(await res.text());
        alert("Bill Settlement submitted successfully! It will now go through Faculty → SA Office → ADSA → SA Office → Finance Office for approval.");
        window.location.href = "pastevents.html";
    } catch (e) {
        alert("Error submitting settlement: " + e.message);
    }
}
