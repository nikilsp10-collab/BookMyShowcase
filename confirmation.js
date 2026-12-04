/**
 * Format a numeric amount in Indian Rupees.
 * @param {number|string} amount - The currency amount.
 * @returns {string} The formatted currency string.
 */
function formatCurrency(amount) {
  const numericAmount = Number(amount) || 0;
  return `₹${numericAmount.toLocaleString("en-IN")}`;
}

/**
 * Load booking details from URL query parameters or sessionStorage.
 * @returns {object|null} The booking data object, or null when missing.
 */
function loadBookingData() {
  const params = new URLSearchParams(window.location.search);
  const urlBookingId = params.get("id");

  if (urlBookingId) {
    return {
      bookingId: urlBookingId,
      name: params.get("name") || "Guest",
      email: params.get("email") || "Not provided",
      eventName: params.get("event") || "Selected Event",
      schedule: params.get("schedule") || "TBA",
      tier: params.get("tier") || "Standard",
      tickets: params.get("tickets") || "1",
      subtotal: params.get("subtotal") || "0",
      fee: params.get("fee") || "0",
      discount: params.get("discount") || "0",
      total: params.get("total") || "0",
    };
  }

  const saved = sessionStorage.getItem("bookMyShowcaseBooking");
  if (!saved) {
    return null;
  }

  try {
    return JSON.parse(saved);
  } catch {
    return null;
  }
}

/**
 * Render booking details on the confirmation page.
 */
function renderConfirmation() {
  const ticketCard = document.getElementById("ticketCard");
  const emptyState = document.getElementById("emptyState");
  const booking = loadBookingData();

  if (!booking) {
    ticketCard.classList.add("hidden");
    emptyState.classList.remove("hidden");
    return;
  }

  document.getElementById("confBookingId").textContent = booking.bookingId;
  document.getElementById("confBarcodeText").textContent = booking.bookingId;
  document.getElementById("confName").textContent = booking.name;
  document.getElementById("confEmail").textContent = booking.email;
  document.getElementById("confEvent").textContent = booking.eventName;
  document.getElementById("confSchedule").textContent = booking.schedule;
  document.getElementById("confTier").textContent = booking.tier;
  document.getElementById("confTickets").textContent = String(booking.tickets);
  document.getElementById("confSubtotal").textContent = formatCurrency(booking.subtotal);
  document.getElementById("confFee").textContent = formatCurrency(booking.fee);

  const discountAmount = Number(booking.discount) || 0;
  const discountRow = document.getElementById("confDiscountRow");
  if (discountAmount > 0) {
    discountRow.classList.remove("hidden");
    document.getElementById("confDiscount").textContent = `-${formatCurrency(discountAmount)}`;
  } else {
    discountRow.classList.add("hidden");
  }

  document.getElementById("confTotal").textContent = formatCurrency(booking.total);
}

const printBtn = document.getElementById("printBtn");
if (printBtn) {
  printBtn.addEventListener("click", () => {
    window.print();
  });
}

renderConfirmation();
