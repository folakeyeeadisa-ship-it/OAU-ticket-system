const card = document.querySelector(".payment-card");
const stage = document.getElementById("transferStage");
const sender = document.getElementById("senderPhone");
const payButton = document.getElementById("payButton");
const instructionTitle = document.getElementById("instructionTitle");
const instructionText = document.getElementById("instructionText");
const toast = document.getElementById("toast");
const bankTransferForm = document.getElementById("bankTransferForm");
const transferStatus = document.getElementById("transferStatus");
const moneyAmount = document.getElementById("moneyAmount");
const ticketCount = document.getElementById("ticketCount");
const convertButton = document.getElementById("convertButton");
const convertStatus = document.getElementById("convertStatus");
const refundForm = document.getElementById("refundForm");
const refundStatus = document.getElementById("refundStatus");
const feedbackForm = document.getElementById("feedbackForm");
const feedbackStatus = document.getElementById("feedbackStatus");
const installButton = document.getElementById("installButton");
let installPrompt = null;

let activePointer = null;
let startX = 0;
let currentX = 0;
let completed = false;

function completePayment() {
  if (completed) return;

  completed = true;
  card.classList.add("complete");
  sender.style.transform = "";
  instructionTitle.textContent = "Payment complete";
  instructionText.textContent = "Your ticket is ready. See you at the arena!";
  payButton.querySelector("span").textContent = "Ticket secured";
  toast.classList.add("visible");

  window.setTimeout(() => toast.classList.remove("visible"), 3200);
}

function resetPayment() {
  completed = false;
  card.classList.remove("complete");
  sender.style.transform = "";
  instructionTitle.textContent = "Swipe the phone to pay";
  instructionText.textContent = "Hold and drag the left phone toward the other phone.";
  payButton.querySelector("span").textContent = "Pay ₦48.00";
}

function updateSenderPosition(deltaX) {
  const stageWidth = stage.getBoundingClientRect().width;
  const maxDrag = Math.min(stageWidth * 0.31, 155);
  const drag = Math.max(0, Math.min(deltaX, maxDrag));
  const progress = drag / maxDrag;
  const rotation = -5 + progress * 5;
  sender.style.transform = `translateX(${drag}px) rotate(${rotation}deg) scale(${1 + progress * 0.04})`;

  if (progress > 0.35) {
    instructionTitle.textContent = "Keep going...";
    instructionText.textContent = "Move the phone closer to finish the payment.";
  }
}

sender.addEventListener("pointerdown", (event) => {
  if (completed) return;

  activePointer = event.pointerId;
  startX = event.clientX;
  currentX = 0;
  sender.setPointerCapture(event.pointerId);
});

sender.addEventListener("pointermove", (event) => {
  if (event.pointerId !== activePointer || completed) return;

  currentX = event.clientX - startX;
  updateSenderPosition(currentX);
});

sender.addEventListener("pointerup", (event) => {
  if (event.pointerId !== activePointer) return;

  activePointer = null;
  const stageWidth = stage.getBoundingClientRect().width;
  const threshold = Math.min(stageWidth * 0.24, 115);

  if (currentX >= threshold) {
    completePayment();
  } else {
    sender.style.transform = "";
    instructionTitle.textContent = "Swipe the phone to pay";
    instructionText.textContent = "Hold and drag the left phone toward the other phone.";
  }
});

sender.addEventListener("pointercancel", () => {
  activePointer = null;
  sender.style.transform = "";
});

payButton.addEventListener("click", () => {
  if (completed) {
    resetPayment();
  } else {
    completePayment();
  }
});

function updateTicketCount() {
  const money = Math.max(0, Number(moneyAmount.value) || 0);
  ticketCount.textContent = Math.floor(money / 100).toLocaleString();
}

moneyAmount.addEventListener("input", () => {
  updateTicketCount();
  convertStatus.textContent = "";
});

convertButton.addEventListener("click", () => {
  const money = Number(moneyAmount.value) || 0;
  const tickets = Math.floor(money / 100);

  if (tickets < 1) {
    convertStatus.textContent = "Enter at least ₦100 to create a ticket.";
    return;
  }

  convertStatus.textContent = `${tickets} ticket${tickets === 1 ? "" : "s"} ready to use.`;
});

bankTransferForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const fromBank = document.getElementById("fromBank").value;
  const toBank = document.getElementById("toBank").value;
  const accountNumber = document.getElementById("accountNumber").value.trim();
  const amount = Number(document.getElementById("transferAmount").value);

  if (!fromBank || !toBank || !accountNumber || amount <= 0) {
    transferStatus.textContent = "Please complete every transfer field.";
    return;
  }

  if (fromBank === toBank) {
    transferStatus.textContent = "Choose two different banks.";
    return;
  }

  transferStatus.textContent = `₦${amount.toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} transfer submitted successfully.`;
  bankTransferForm.reset();
});

refundForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const refundId = document.getElementById("refundId").value.trim();
  const refundReason = document.getElementById("refundReason").value;

  if (!refundId || !refundReason) {
    refundStatus.textContent = "Please add your transaction ID and refund reason.";
    return;
  }

  refundStatus.textContent = "Refund request submitted. We will review it shortly.";
  refundForm.reset();
});

feedbackForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const rating = document.getElementById("feedbackRating").value;
  const message = document.getElementById("feedbackMessage").value.trim();

  if (!rating || !message) {
    feedbackStatus.textContent = "Please choose a rating and add a message.";
    return;
  }

  const name = document.getElementById("feedbackName").value.trim() || "Anonymous";
  const subject = `OAU Ticket Payment feedback — ${rating}/5`;
  const body = `Name: ${name}\nRating: ${rating}/5\n\nFeedback:\n${message}`;
  const mailtoUrl = `mailto:folakeyeeadisa@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  feedbackStatus.textContent = "Opening your email app...";
  window.location.href = mailtoUrl;
  feedbackForm.reset();
});

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  installPrompt = event;
  installButton.hidden = false;
});

installButton.addEventListener("click", async () => {
  if (!installPrompt) return;

  installPrompt.prompt();
  await installPrompt.userChoice;
  installPrompt = null;
  installButton.hidden = true;
});

window.addEventListener("appinstalled", () => {
  installPrompt = null;
  installButton.hidden = true;
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("service-worker.js");
  });
}

updateTicketCount();
