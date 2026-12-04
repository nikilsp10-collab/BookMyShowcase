/**
 * Event catalog with prices, schedules, and default seat counts for BookMyShowcase.
 */
const EVENTS = {
  concert: {
    name: "Midnight Symphony Concert",
    schedule: "Dec 18, 2026 • 7:30 PM • Grand Arena",
    price: 799,
    defaultSeats: 45,
  },
  comedy: {
    name: "Stand-Up Comedy Night",
    schedule: "Dec 20, 2026 • 8:00 PM • Laugh Club",
    price: 499,
    defaultSeats: 30,
  },
  tech: {
    name: "Future Tech & AI Summit",
    schedule: "Dec 22, 2026 • 10:00 AM • Innovation Hall",
    price: 999,
    defaultSeats: 60,
  },
  theater: {
    name: "Classic Stage Drama Gala",
    schedule: "Dec 26, 2026 • 6:30 PM • Royal Playhouse",
    price: 649,
    defaultSeats: 25,
  },
};

const PROMO_CODES = {
  SHADOW10: 0.1,
  FIRST20: 0.2,
};

const VIP_ADDON = 300;
const SERVICE_FEE_RATE = 0.05;
const MIN_TICKETS = 1;
const MAX_TICKETS = 10;
const SEATS_STORAGE_KEY = "bookMyShowcaseSeats";
const HISTORY_STORAGE_KEY = "bookMyShowcaseHistory";

const bookingForm = document.getElementById("bookingForm");
const customerNameInput = document.getElementById("customerName");
const customerEmailInput = document.getElementById("customerEmail");
const eventTypeSelect = document.getElementById("eventType");
const seatTierSelect = document.getElementById("seatTier");
const ticketCountInput = document.getElementById("ticketCount");
const decreaseBtn = document.getElementById("decreaseBtn");
const increaseBtn = document.getElementById("increaseBtn");
const promoCodeInput = document.getElementById("promoCode");
const applyPromoBtn = document.getElementById("applyPromoBtn");
const promoMsg = document.getElementById("promoMsg");

const nameError = document.getElementById("nameError");
const emailError = document.getElementById("emailError");
const eventError = document.getElementById("eventError");
const ticketError = document.getElementById("ticketError");

const summaryEvent = document.getElementById("summaryEvent");
const summaryTier = document.getElementById("summaryTier");
const summaryUnitPrice = document.getElementById("summaryUnitPrice");
const summaryQty = document.getElementById("summaryQty");
const summarySubtotal = document.getElementById("summarySubtotal");
const summaryFee = document.getElementById("summaryFee");
const summaryDiscountRow = document.getElementById("summaryDiscountRow");
const summaryDiscount = document.getElementById("summaryDiscount");
const summaryTotal = document.getElementById("summaryTotal");

const categoryFilters = document.getElementById("categoryFilters");
const eventSearchInput = document.getElementById("eventSearch");
const noEventsMsg = document.getElementById("noEventsMsg");
const historyList = document.getElementById("historyList");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");

let activeCategory = "all";
let appliedPromoCode = "";

/**
 * Format a numeric amount in Indian Rupees.
 * @param {number} amount - The currency amount.
 * @returns {string} The formatted currency string.
 */
function formatCurrency(amount) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

/**
 * Load remaining seat counts from localStorage or defaults.
 * @returns {Record<string, number>} Map of event keys to available seats.
 */
function getSeatCounts() {
  const defaults = {};
  Object.keys(EVENTS).forEach((key) => {
    defaults[key] = EVENTS[key].defaultSeats;
  });

  try {
    const saved = JSON.parse(localStorage.getItem(SEATS_STORAGE_KEY) || "{}");
    return { ...defaults, ...saved };
  } catch {
    return defaults;
  }
}

/**
 * Render available seat badges on all event cards.
 */
function renderSeatBadges() {
  const seats = getSeatCounts();
  document.querySelectorAll("[data-seats-for]").forEach((badge) => {
    const key = badge.dataset.seatsFor;
    const remaining = seats[key] ?? 0;
    badge.textContent = `${remaining} seats left`;
  });
}

/**
 * Filter event cards by category and search query.
 */
function filterEvents() {
  const query = eventSearchInput.value.trim().toLowerCase();
  const cards = document.querySelectorAll(".event-card");
  let visibleCount = 0;

  cards.forEach((card) => {
    const matchesCategory = activeCategory === "all" || card.dataset.category === activeCategory;
    const text = card.textContent.toLowerCase();
    const matchesQuery = !query || text.includes(query);
    const shouldShow = matchesCategory && matchesQuery;

    card.classList.toggle("hidden", !shouldShow);
    if (shouldShow) {
      visibleCount += 1;
    }
  });

  noEventsMsg.classList.toggle("hidden", visibleCount > 0);
}

/**
 * Calculate the booking cost breakdown.
 * @param {string} eventKey - The selected event key.
 * @param {string} tier - The selected seat tier ("standard" or "vip").
 * @param {number} qty - The number of tickets.
 * @param {string} promoCode - Optional applied promo code.
 * @returns {{unitPrice: number, subtotal: number, fee: number, discount: number, total: number}} The cost breakdown.
 */
function calculateBookingCost(eventKey, tier, qty, promoCode = "") {
  const event = EVENTS[eventKey];
  if (!event || qty < MIN_TICKETS) {
    return { unitPrice: 0, subtotal: 0, fee: 0, discount: 0, total: 0 };
  }

  const tierExtra = tier === "vip" ? VIP_ADDON : 0;
  const unitPrice = event.price + tierExtra;
  const subtotal = unitPrice * qty;
  const fee = Math.round(subtotal * SERVICE_FEE_RATE);
  const discountRate = PROMO_CODES[promoCode] || 0;
  const discount = Math.round(subtotal * discountRate);
  const total = Math.max(0, subtotal + fee - discount);

  return { unitPrice, subtotal, fee, discount, total };
}

/**
 * Update the live booking summary panel.
 */
function updateSummary() {
  const eventKey = eventTypeSelect.value;
  const tier = seatTierSelect.value;
  const rawQty = parseInt(ticketCountInput.value, 10);
  const qty = Number.isNaN(rawQty) ? 0 : Math.max(0, rawQty);

  const event = EVENTS[eventKey];
  const cost = calculateBookingCost(eventKey, tier, qty, appliedPromoCode);

  summaryEvent.textContent = event ? event.name : "Not selected";
  summaryTier.textContent = tier === "vip" ? "VIP" : "Standard";
  summaryUnitPrice.textContent = formatCurrency(cost.unitPrice);
  summaryQty.textContent = String(qty);
  summarySubtotal.textContent = formatCurrency(cost.subtotal);
  summaryFee.textContent = formatCurrency(cost.fee);

  if (cost.discount > 0) {
    summaryDiscountRow.classList.remove("hidden");
    summaryDiscount.textContent = `-${formatCurrency(cost.discount)}`;
  } else {
    summaryDiscountRow.classList.add("hidden");
    summaryDiscount.textContent = "-₹0";
  }

  summaryTotal.textContent = formatCurrency(cost.total);
  highlightSelectedCard(eventKey);
}

/**
 * Highlight the active event card in the grid.
 * @param {string} eventKey - The selected event key.
 */
function highlightSelectedCard(eventKey) {
  document.querySelectorAll(".event-card").forEach((card) => {
    card.classList.toggle("selected", card.dataset.event === eventKey);
  });
}

/**
 * Apply the entered promo code and update pricing.
 */
function applyPromoCode() {
  const code = promoCodeInput.value.trim().toUpperCase();
  if (!code) {
    appliedPromoCode = "";
    promoMsg.textContent = "";
    promoMsg.className = "promo-msg";
    updateSummary();
    return;
  }

  if (PROMO_CODES[code]) {
    appliedPromoCode = code;
    const percent = Math.round(PROMO_CODES[code] * 100);
    promoMsg.textContent = `Applied ${code}: ${percent}% off ticket subtotal.`;
    promoMsg.className = "promo-msg success";
  } else {
    appliedPromoCode = "";
    promoMsg.textContent = "Invalid promo code. Try SHADOW10 or FIRST20.";
    promoMsg.className = "promo-msg error";
  }

  updateSummary();
}

/**
 * Set a field error state and message.
 * @param {HTMLElement} inputEl - The input or select element.
 * @param {HTMLElement} errorEl - The error message element.
 * @param {string} message - The error text to display.
 */
function setFieldError(inputEl, errorEl, message) {
  errorEl.textContent = message;
  inputEl.classList.toggle("invalid", Boolean(message));
}

/**
 * Validate all booking form inputs.
 * @returns {boolean} True when all fields are valid.
 */
function validateForm() {
  let isValid = true;

  const name = customerNameInput.value.trim();
  if (name.length < 2) {
    setFieldError(customerNameInput, nameError, "Enter a name with at least 2 characters.");
    isValid = false;
  } else {
    setFieldError(customerNameInput, nameError, "");
  }

  const email = customerEmailInput.value.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (email && !emailPattern.test(email)) {
    setFieldError(customerEmailInput, emailError, "Enter a valid email address.");
    isValid = false;
  } else {
    setFieldError(customerEmailInput, emailError, "");
  }

  const eventKey = eventTypeSelect.value;
  if (!EVENTS[eventKey]) {
    setFieldError(eventTypeSelect, eventError, "Select an event type.");
    isValid = false;
  } else {
    setFieldError(eventTypeSelect, eventError, "");
  }

  const qty = parseInt(ticketCountInput.value, 10);
  const seats = getSeatCounts();
  const available = EVENTS[eventKey] ? seats[eventKey] : MAX_TICKETS;

  if (Number.isNaN(qty) || qty < MIN_TICKETS || qty > MAX_TICKETS) {
    setFieldError(
      ticketCountInput,
      ticketError,
      `Enter a ticket count between ${MIN_TICKETS} and ${MAX_TICKETS}.`
    );
    isValid = false;
  } else if (EVENTS[eventKey] && qty > available) {
    setFieldError(ticketCountInput, ticketError, `Only ${available} seats remain for this event.`);
    isValid = false;
  } else {
    setFieldError(ticketCountInput, ticketError, "");
  }

  return isValid;
}

/**
 * Create a unique booking identifier.
 * @returns {string} The generated booking ID.
 */
function generateBookingId() {
  const randomCode = Math.floor(1000 + Math.random() * 9000);
  return `BMS-2026-${randomCode}`;
}

/**
 * Build a confirmation URL query string for a booking record.
 * @param {object} bookingData - The booking details object.
 * @returns {string} The confirmation page relative URL.
 */
function buildConfirmationUrl(bookingData) {
  const params = new URLSearchParams({
    id: bookingData.bookingId,
    name: bookingData.name,
    email: bookingData.email,
    event: bookingData.eventName,
    schedule: bookingData.schedule,
    tier: bookingData.tier,
    tickets: String(bookingData.tickets),
    subtotal: String(bookingData.subtotal),
    fee: String(bookingData.fee),
    discount: String(bookingData.discount || 0),
    total: String(bookingData.total),
  });
  return `confirmation.html?${params.toString()}`;
}

/**
 * Save a booking to localStorage history and update remaining seats.
 * @param {string} eventKey - The booked event key.
 * @param {object} bookingData - The booking details object.
 */
function persistBooking(eventKey, bookingData) {
  const seats = getSeatCounts();
  seats[eventKey] = Math.max(0, (seats[eventKey] ?? 0) - bookingData.tickets);
  localStorage.setItem(SEATS_STORAGE_KEY, JSON.stringify(seats));

  try {
    const history = JSON.parse(localStorage.getItem(HISTORY_STORAGE_KEY) || "[]");
    history.unshift(bookingData);
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history.slice(0, 5)));
  } catch {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify([bookingData]));
  }
}

/**
 * Render recent bookings from localStorage.
 */
function renderHistory() {
  let history = [];
  try {
    history = JSON.parse(localStorage.getItem(HISTORY_STORAGE_KEY) || "[]");
  } catch {
    history = [];
  }

  if (!history.length) {
    historyList.innerHTML = `<div class="history-empty">No bookings yet. Reserve a ticket above to see your passes here.</div>`;
    clearHistoryBtn.classList.add("hidden");
    return;
  }

  clearHistoryBtn.classList.remove("hidden");
  historyList.innerHTML = history
    .map(
      (item) => `
      <article class="history-item">
        <div class="history-info">
          <h4>${item.eventName} (${item.tickets} &times; ${item.tier})</h4>
          <p class="history-meta">ID: ${item.bookingId} &bull; ${item.name} &bull; ${item.schedule}</p>
        </div>
        <div class="history-actions">
          <span class="history-total">${formatCurrency(item.total)}</span>
          <a href="${buildConfirmationUrl(item)}" class="btn btn-outline">View Pass</a>
        </div>
      </article>
    `
    )
    .join("");
}

/**
 * Adjust the ticket count by a given delta.
 * @param {number} delta - The step change (+1 or -1).
 */
function stepTickets(delta) {
  const current = parseInt(ticketCountInput.value, 10) || MIN_TICKETS;
  const next = Math.min(MAX_TICKETS, Math.max(MIN_TICKETS, current + delta));
  ticketCountInput.value = String(next);
  setFieldError(ticketCountInput, ticketError, "");
  updateSummary();
}

// Bind category filter pills and search input.
categoryFilters.addEventListener("click", (event) => {
  const button = event.target.closest(".filter-pill");
  if (!button) {
    return;
  }
  activeCategory = button.dataset.category;
  categoryFilters.querySelectorAll(".filter-pill").forEach((pill) => {
    pill.classList.toggle("active", pill === button);
  });
  filterEvents();
});

eventSearchInput.addEventListener("input", filterEvents);

// Bind event card selection buttons.
document.querySelectorAll(".select-event-btn").forEach((button) => {
  button.addEventListener("click", () => {
    eventTypeSelect.value = button.dataset.event;
    setFieldError(eventTypeSelect, eventError, "");
    updateSummary();
    document.getElementById("booking").scrollIntoView({ behavior: "smooth" });
    customerNameInput.focus();
  });
});

// Bind live cost calculation listeners.
eventTypeSelect.addEventListener("change", () => {
  setFieldError(eventTypeSelect, eventError, "");
  updateSummary();
});
seatTierSelect.addEventListener("change", updateSummary);
ticketCountInput.addEventListener("input", () => {
  setFieldError(ticketCountInput, ticketError, "");
  updateSummary();
});
decreaseBtn.addEventListener("click", () => stepTickets(-1));
increaseBtn.addEventListener("click", () => stepTickets(1));
applyPromoBtn.addEventListener("click", applyPromoCode);

customerNameInput.addEventListener("input", () => {
  if (customerNameInput.value.trim().length >= 2) {
    setFieldError(customerNameInput, nameError, "");
  }
});

clearHistoryBtn.addEventListener("click", () => {
  localStorage.removeItem(HISTORY_STORAGE_KEY);
  renderHistory();
});

// Handle booking submission and redirect to confirmation page.
bookingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!validateForm()) {
    return;
  }

  const eventKey = eventTypeSelect.value;
  const tier = seatTierSelect.value;
  const qty = parseInt(ticketCountInput.value, 10);
  const selectedEvent = EVENTS[eventKey];
  const cost = calculateBookingCost(eventKey, tier, qty, appliedPromoCode);

  const bookingData = {
    bookingId: generateBookingId(),
    name: customerNameInput.value.trim(),
    email: customerEmailInput.value.trim() || "Not provided",
    eventName: selectedEvent.name,
    schedule: selectedEvent.schedule,
    tier: tier === "vip" ? "VIP" : "Standard",
    tickets: qty,
    subtotal: cost.subtotal,
    fee: cost.fee,
    discount: cost.discount,
    total: cost.total,
  };

  sessionStorage.setItem("bookMyShowcaseBooking", JSON.stringify(bookingData));
  persistBooking(eventKey, bookingData);
  window.location.href = buildConfirmationUrl(bookingData);
});

// Initialize UI state on page load.
renderSeatBadges();
renderHistory();
updateSummary();
