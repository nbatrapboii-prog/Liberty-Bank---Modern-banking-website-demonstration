const nav = document.querySelector(".nav");
const menuButton = document.querySelector(".menu-button");
const marketingView = document.querySelector(".marketing-view");
const customerApp = document.querySelector("#customer-app");
const toast = document.querySelector(".portal-toast");
const registrationForm = document.querySelector("#registration-form");
const loginForm = document.querySelector("#login-form");
const depositForm = document.querySelector("#deposit-form");
const transferForm = document.querySelector("#transfer-form");

const initialBalance = 12480;
const sampleTransactions = [
  { title: "Monthly salary · sample", detail: "Today · Demo transaction", amount: 4800 },
  { title: "Groceries · demo market", detail: "Yesterday · Demo transaction", amount: -86.42 },
  { title: "Coffee shop · sample", detail: "Dec 16 · Demo transaction", amount: -6.5 },
];

let customerName = "Alex Morgan";
let balance = initialBalance;
let transactions = [...sampleTransactions];
let signedIn = false;
let nextView = "overview";
let toastTimer;

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);

function showMessage(form, message, isSuccess = false) {
  const output = form.querySelector(".form-message");
  output.textContent = message;
  output.classList.toggle("success", isSuccess);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 3200);
}

function renderTransactions() {
  document.querySelectorAll("[data-transaction-list]").forEach((list) => {
    list.replaceChildren();
    transactions.forEach((transaction) => {
      const row = document.createElement("article");
      row.className = "bank-transaction";

      const icon = document.createElement("span");
      icon.className = `transaction-icon${transaction.amount < 0 ? " outgoing" : ""}`;
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = transaction.amount < 0 ? "−" : "+";

      const description = document.createElement("span");
      description.className = "transaction-description";
      const title = document.createElement("strong");
      title.textContent = transaction.title;
      const detail = document.createElement("small");
      detail.textContent = transaction.detail;
      description.append(title, detail);

      const amount = document.createElement("strong");
      amount.className = `transaction-amount ${transaction.amount < 0 ? "negative" : "positive"}`;
      amount.textContent = `${transaction.amount < 0 ? "−" : "+"}${formatCurrency(Math.abs(transaction.amount))}`;
      row.append(icon, description, amount);
      list.append(row);
    });
  });
}

function updateDashboard() {
  document.querySelectorAll("[data-customer-name]").forEach((element) => {
    element.textContent = `${customerName}.`;
  });
  document.querySelectorAll("[data-customer-profile]").forEach((element) => {
    element.textContent = customerName;
  });
  const initials = customerName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
  document.querySelector("[data-customer-initials]").textContent = initials || "LB";
  document.querySelector("[data-balance]").textContent = formatCurrency(balance);
  renderTransactions();
}

function selectDashboardView(view) {
  const allowedViews = ["overview", "deposits", "transfers", "transactions", "profile"];
  const activeView = allowedViews.includes(view) ? view : "overview";
  document.querySelectorAll("[data-panel]").forEach((panel) => {
    panel.hidden = panel.dataset.panel !== activeView;
  });
  document.querySelectorAll(".dashboard-nav [data-app-view]").forEach((button) => {
    if (button.dataset.appView === activeView) {
      button.setAttribute("aria-current", "page");
    } else {
      button.removeAttribute("aria-current");
    }
  });
}

function showPortalScreen(screen, view = "overview") {
  marketingView.hidden = true;
  customerApp.hidden = false;
  document.querySelectorAll(".portal-screen").forEach((section) => {
    section.hidden = section.dataset.screen !== screen;
  });
  if (screen === "dashboard") {
    updateDashboard();
    selectDashboardView(view);
  }
  nav.classList.remove("open");
  menuButton.setAttribute("aria-expanded", "false");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function openPortal(screen, requestedView = "overview") {
  nextView = requestedView;
  if (screen === "dashboard") {
    if (signedIn) {
      showPortalScreen("dashboard", requestedView);
    } else {
      showPortalScreen("login");
    }
    return;
  }
  if (screen === "register") {
    registrationForm.reset();
    showMessage(registrationForm, "");
  }
  if (screen === "login") {
    loginForm.reset();
    showMessage(loginForm, "");
  }
  showPortalScreen(screen);
}

function signInAsSample() {
  loginForm.reset();
  customerName = "Alex Morgan";
  balance = initialBalance;
  transactions = [...sampleTransactions];
  signedIn = true;
  showPortalScreen("dashboard", nextView);
}

function logOut() {
  signedIn = false;
  customerName = "Alex Morgan";
  balance = initialBalance;
  transactions = [...sampleTransactions];
  registrationForm.reset();
  loginForm.reset();
  depositForm.reset();
  transferForm.reset();
  nextView = "overview";
  updateDashboard();
  showPortalScreen("login");
  showToast("You have logged out. Demo account changes were cleared.");
}

menuButton.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
});

document.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;

  const routeLink = target.closest("[data-route]");
  if (routeLink) {
    event.preventDefault();
    if (routeLink.closest(".nav")) {
      nav.classList.remove("open");
      menuButton.setAttribute("aria-expanded", "false");
    }
    openPortal(routeLink.dataset.route, routeLink.dataset.appView || "overview");
    return;
  }

  const action = target.closest("[data-action]");
  if (action) {
    switch (action.dataset.action) {
      case "home":
        customerApp.hidden = true;
        marketingView.hidden = false;
        window.scrollTo({ top: 0, behavior: "smooth" });
        break;
      case "sample-login":
        signInAsSample();
        break;
      case "logout":
        logOut();
        break;
      default:
        break;
    }
    return;
  }

  const appViewButton = target.closest("[data-app-view]");
  if (appViewButton) {
    if (signedIn) {
      showPortalScreen("dashboard", appViewButton.dataset.appView);
    } else {
      openPortal("login", appViewButton.dataset.appView);
    }
    return;
  }

  const marketingAnchor = target.closest(".nav-links a[href^='#'], .brand[href^='#']");
  if (marketingAnchor && marketingView.hidden) {
    customerApp.hidden = true;
    marketingView.hidden = false;
  }
  if (target.closest(".nav-links a")) {
    nav.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
  }
});

document.querySelector("#register-name").addEventListener("input", (event) => {
  event.currentTarget.setCustomValidity(
    event.currentTarget.value.trim().length < 2 ? "Enter a fictional display name with at least two characters." : "",
  );
});

const registrationPassword = document.querySelector("#register-password");
const registrationConfirmation = document.querySelector("#register-confirm");
function validatePasswordConfirmation() {
  registrationConfirmation.setCustomValidity(
    registrationConfirmation.value && registrationConfirmation.value !== registrationPassword.value
      ? "The demo passwords do not match."
      : "",
  );
}
registrationPassword.addEventListener("input", validatePasswordConfirmation);
registrationConfirmation.addEventListener("input", validatePasswordConfirmation);
registrationForm.addEventListener("reset", () => {
  document.querySelector("#register-name").setCustomValidity("");
  registrationConfirmation.setCustomValidity("");
});

registrationForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const fictionalName = document.querySelector("#register-name").value.trim();
  const password = registrationPassword.value;
  const confirmation = registrationConfirmation.value;

  if (fictionalName.length < 2) {
    showMessage(registrationForm, "Enter a fictional display name with at least two characters.");
    document.querySelector("#register-name").focus();
    return;
  }
  if (password.length < 8 || password !== confirmation) {
    showMessage(registrationForm, "Use a demo password of at least 8 characters and make sure both entries match.");
    registrationConfirmation.focus();
    return;
  }

  customerName = fictionalName;
  balance = initialBalance;
  transactions = [...sampleTransactions];
  signedIn = true;
  registrationForm.reset();
  showPortalScreen("dashboard", "overview");
  showToast("Demo account created for this page only. Your password was not saved.");
});

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const username = document.querySelector("#login-username").value.trim().toLowerCase();
  const passwordInput = document.querySelector("#login-password");
  const password = passwordInput.value;
  passwordInput.value = "";

  if (username !== "demo" || password !== "demo123") {
    showMessage(loginForm, "That sign-in did not match the sample account. Try demo / demo123 or use one-click demo access.");
    return;
  }
  showMessage(loginForm, "");
  signInAsSample();
});

depositForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const amount = Number(new FormData(depositForm).get("amount"));
  if (!Number.isFinite(amount) || amount < 1 || amount > 5000) {
    showMessage(depositForm, "Enter a sample deposit from $1 to $5,000.");
    return;
  }
  balance += amount;
  transactions.unshift({ title: "Demo deposit", detail: "Just now · Sample activity", amount });
  depositForm.reset();
  showMessage(depositForm, "Sample deposit added to your demo balance.", true);
  updateDashboard();
});

transferForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(transferForm);
  const amount = Number(formData.get("amount"));
  const recipient = String(formData.get("recipient"));
  if (!Number.isFinite(amount) || amount < 1 || amount > 5000) {
    showMessage(transferForm, "Enter a sample transfer from $1 to $5,000.");
    return;
  }
  if (amount > balance) {
    showMessage(transferForm, "The sample transfer cannot be more than your demo balance.");
    return;
  }
  balance -= amount;
  transactions.unshift({
    title: `Demo transfer · ${recipient}`,
    detail: "Just now · Sample activity",
    amount: -amount,
  });
  transferForm.reset();
  showMessage(transferForm, "Sample transfer completed. No real money moved.", true);
  updateDashboard();
});

renderTransactions();
