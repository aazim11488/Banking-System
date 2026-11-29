const money = n => new Intl.NumberFormat("en-IN", {style:"currency", currency:"INR"}).format(Number(n)||0);
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
async function api(url, options={}) {
  const response = await fetch(url, {
    headers: {"Content-Type":"application/json"},
    ...options
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Request failed");
  return data;
}
function toast(message) {
  const node = document.getElementById("toast");
  if (node) {
    node.textContent = message; node.classList.add("show");
    setTimeout(() => node.classList.remove("show"), 2800);
  } else alert(message);
}
async function render() {
  try {
    const [accounts, transactions, summary] = await Promise.all([
      api("/api/accounts"), api("/api/transactions"), api("/api/summary")
    ]);
    const accountMarkup = accounts.length ? `<table><thead><tr><th>Account</th><th>Customer</th><th>Balance</th></tr></thead><tbody>${
      accounts.map(a=>`<tr><td>${a.account_number}</td><td>${esc(a.customer_name)}</td><td>${money(a.balance)}</td></tr>`).join("")
    }</tbody></table>` : "<p>No accounts created yet.</p>";
    const transactionMarkup = transactions.length ? `<table><thead><tr><th>Account</th><th>Customer</th><th>Type</th><th>Amount</th><th>Date</th></tr></thead><tbody>${
      transactions.map(t=>`<tr><td>${t.account_number}</td><td>${esc(t.customer)}</td><td>${t.type}</td><td>${money(t.amount)}</td><td>${esc(t.date)}</td></tr>`).join("")
    }</tbody></table>` : "<p>No transactions yet.</p>";

    const accountsNode = document.getElementById("accounts-table") || document.getElementById("accounts");
    if (accountsNode) accountsNode.innerHTML = accountMarkup;
    const transactionNode = document.getElementById("transactions-table") || document.getElementById("transactions");
    if (transactionNode) transactionNode.innerHTML = transactionMarkup;

    const recent = document.getElementById("recent-transactions");
    if (recent) recent.innerHTML = transactionMarkup;
    const summaryNode = document.getElementById("summary");
    if (summaryNode) summaryNode.textContent = JSON.stringify(summary, null, 2);

    const set = (id, value) => { const el=document.getElementById(id); if(el) el.textContent=value; };
    set("stat-customers", summary.account_count);
    set("stat-deposits", money(summary.deposits));
    set("stat-withdrawals", money(summary.withdrawals));
    set("stat-balance", money(summary.combined_balance));
    set("sum-accounts", summary.account_count);
    set("sum-count", summary.transaction_count);
    set("sum-deposits", money(summary.deposits));
    set("sum-withdrawals", money(summary.withdrawals));
    set("sum-balance", money(summary.combined_balance));
    const summaryAccounts = document.getElementById("summary-accounts");
    if (summaryAccounts) summaryAccounts.innerHTML = accountMarkup;
  } catch (err) { toast(err.message); }
}
function openAccount() {
  const dialog = document.getElementById("account-dialog");
  if (dialog) dialog.showModal();
  else document.getElementById("name")?.focus();
}
function openMoney(type) {
  const select = document.getElementById("money-account");
  if (!select) {
    document.getElementById("number")?.focus();
    const typeSelect = document.getElementById("type");
    if (typeSelect) typeSelect.value = type === "deposit" ? "Deposit" : "Withdrawal";
    return;
  }
  api("/api/accounts").then(accounts => {
    if (!accounts.length) return toast("Create an account first.");
    select.innerHTML = accounts.map(a=>`<option value="${a.account_number}">${a.account_number} — ${esc(a.customer_name)} (${money(a.balance)})</option>`).join("");
    document.getElementById("money-title").textContent = type === "deposit" ? "Deposit money" : "Withdraw money";
    document.getElementById("money-submit").textContent = type === "deposit" ? "Confirm deposit" : "Confirm withdrawal";
    document.getElementById("money-dialog").dataset.type = type === "deposit" ? "Deposit" : "Withdrawal";
    document.getElementById("money-dialog").showModal();
  }).catch(err=>toast(err.message));
}
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".nav-item").forEach(button => button.addEventListener("click", () => {
    document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id===`${button.dataset.view}-view`));
    document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b===button));
    const titles={dashboard:"Dashboard",accounts:"Customers",transactions:"Transactions",summary:"Reports & Summary"};
    const title=document.getElementById("page-title"); if(title) title.textContent=titles[button.dataset.view];
    render();
  }));
  document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>document.querySelector(`[data-view="${b.dataset.go}"]`)?.click()));
  document.getElementById("quick-create")?.addEventListener("click",openAccount);
  document.getElementById("new-account-btn")?.addEventListener("click",openAccount);
  document.querySelectorAll("[data-action]").forEach(b=>b.addEventListener("click",()=>{
    const action=b.dataset.action;
    if(action==="create") openAccount(); else openMoney(action);
  }));
  document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",()=>b.closest("dialog").close()));

  document.getElementById("account-form")?.addEventListener("submit",async e=>{
    e.preventDefault();
    try {
      const name=document.getElementById("customer-name").value.trim();
      const result=await api("/api/accounts",{method:"POST",body:JSON.stringify({name})});
      document.getElementById("account-dialog").close(); e.target.reset();
      toast(`Account created. Number: ${result.account.account_number}`); render();
    } catch(err){toast(err.message);}
  });
  const moneyForm=document.getElementById("money-form");
  moneyForm?.addEventListener("submit",async e=>{
    e.preventDefault();
    try {
      await api("/api/transactions",{method:"POST",body:JSON.stringify({
        account_number:document.getElementById("money-account").value,
        amount:document.getElementById("money-amount").value,
        type:document.getElementById("money-dialog").dataset.type
      })});
      document.getElementById("money-dialog").close(); e.target.reset();
      toast("Transaction completed successfully."); render();
    } catch(err){toast(err.message);}
  });
  // Simple-form fallback for the compact interface.
  document.getElementById("create")?.addEventListener("submit",async e=>{
    e.preventDefault();
    try {const result=await api("/api/accounts",{method:"POST",body:JSON.stringify({name:document.getElementById("name").value})});toast(`Account created: ${result.account.account_number}`);e.target.reset();render();}
    catch(err){toast(err.message);}
  });
  document.getElementById("transaction")?.addEventListener("submit",async e=>{
    e.preventDefault();
    try {await api("/api/transactions",{method:"POST",body:JSON.stringify({account_number:document.getElementById("number").value,type:document.getElementById("type").value,amount:document.getElementById("amount").value})});toast("Transaction successful.");e.target.reset();render();}
    catch(err){toast(err.message);}
  });
  document.getElementById("account-search")?.addEventListener("input", async e=>{
    const accounts=await api("/api/accounts");
    const q=e.target.value.toLowerCase();
    const filtered=accounts.filter(a=>String(a.account_number).includes(q)||a.customer_name.toLowerCase().includes(q));
    const node=document.getElementById("accounts-table");
    node.innerHTML=`<table><thead><tr><th>ACCOUNT</th><th>CUSTOMER</th><th>BALANCE</th></tr></thead><tbody>${filtered.map(a=>`<tr><td>${a.account_number}</td><td>${esc(a.customer_name)}</td><td>${money(a.balance)}</td></tr>`).join("")}</tbody></table>`;
  });
  document.getElementById("transaction-search")?.addEventListener("input", async e=>{
    const tx=await api("/api/transactions"), q=e.target.value.toLowerCase();
    const filtered=tx.filter(t=>`${t.customer} ${t.account_number} ${t.type}`.toLowerCase().includes(q));
    const node=document.getElementById("transactions-table");
    node.innerHTML=`<table><thead><tr><th>ACCOUNT</th><th>CUSTOMER</th><th>TYPE</th><th>AMOUNT</th><th>DATE</th></tr></thead><tbody>${filtered.map(t=>`<tr><td>${t.account_number}</td><td>${esc(t.customer)}</td><td>${t.type}</td><td>${money(t.amount)}</td><td>${esc(t.date)}</td></tr>`).join("")}</tbody></table>`;
  });
  document.getElementById("export-csv")?.addEventListener("click",async()=>{
    try {
      const tx=await api("/api/transactions");
      const rows=[["Account Number","Customer","Type","Amount","Date"],...tx.map(t=>[t.account_number,t.customer,t.type,t.amount,t.date])];
      const csv=rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(",")).join("\n");
      const url=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));
      const a=document.createElement("a");a.href=url;a.download="banking_transactions.csv";a.click();URL.revokeObjectURL(url);
    } catch(err){toast(err.message);}
  });
  render();
});
