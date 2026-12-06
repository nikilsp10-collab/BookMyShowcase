// Event data with name, schedule, ticket price, and starting seats.
var events = {
  concert: {
    name: "Midnight Symphony Concert",
    schedule: "Dec 18, 2026 | 7:30 PM | Grand Arena",
    price: 799,
    seats: 45,
  },
  comedy: {
    name: "Stand-Up Comedy Night",
    schedule: "Dec 20, 2026 | 8:00 PM | Laugh Club",
    price: 499,
    seats: 30,
  },
  tech: {
    name: "Future Tech & AI Summit",
    schedule: "Dec 22, 2026 | 10:00 AM | Innovation Hall",
    price: 999,
    seats: 60,
  },
  theater: {
    name: "Classic Stage Drama Gala",
    schedule: "Dec 26, 2026 | 6:30 PM | Royal Playhouse",
    price: 649,
    seats: 25,
  },
};

var selectedCategory = "all";
var appliedPromo = "";

/**
 * Load saved seat counts from localStorage.
 */
function getSeats() {
  var saved = localStorage.getItem("bmsSeats");
  if (saved) {
    return JSON.parse(saved);
  }
  return {
    concert: events.concert.seats,
    comedy: events.comedy.seats,
    tech: events.tech.seats,
    theater: events.theater.seats,
  };
}

/**
 * Show remaining seat counts on each event card.
 */
function showSeats() {
  var seats = getSeats();
  var keys = ["concert", "comedy", "tech", "theater"];

  for (var i = 0; i < keys.length; i++) {
    var key = keys[i];
    var badge = document.getElementById("seats-" + key);
    badge.textContent = seats[key] + " seats left";
  }
}

/**
 * Set the active category filter and update the grid.
 */
function setCategory(category, clickedButton) {
  selectedCategory = category;

  var buttons = document.getElementsByClassName("filter-btn");
  for (var i = 0; i < buttons.length; i++) {
    buttons[i].classList.remove("active");
  }
  clickedButton.classList.add("active");

  filterEvents();
}

/**
 * Filter event cards by category and search text.
 */
function filterEvents() {
  var searchText = document.getElementById("searchBox").value.toLowerCase();
  var cards = document.getElementsByClassName("event-card");
  var visibleCount = 0;

  for (var i = 0; i < cards.length; i++) {
    var card = cards[i];
    var category = card.getAttribute("data-category");
    var cardText = card.textContent.toLowerCase();

    var categoryMatch = selectedCategory === "all" || category === selectedCategory;
    var searchMatch = cardText.indexOf(searchText) !== -1;

    if (categoryMatch && searchMatch) {
      card.classList.remove("hidden");
      visibleCount = visibleCount + 1;
    } else {
      card.classList.add("hidden");
    }
  }

  var noResults = document.getElementById("noResults");
  if (visibleCount === 0) {
    noResults.classList.remove("hidden");
  } else {
    noResults.classList.add("hidden");
  }
}

/**
 * Select an event from a card and scroll to the booking form.
 */
function selectEvent(eventKey) {
  document.getElementById("eventType").value = eventKey;
  document.getElementById("eventError").textContent = "";
  updateSummary();
  document.getElementById("booking").scrollIntoView({ behavior: "smooth" });
}

/**
 * Increase or decrease the number of tickets.
 */
function changeTickets(amount) {
  var input = document.getElementById("ticketCount");
  var current = parseInt(input.value, 10);
  if (isNaN(current)) {
    current = 1;
  }

  var next = current + amount;
  if (next < 1) {
    next = 1;
  }
  if (next > 10) {
    next = 10;
  }

  input.value = next;
  document.getElementById("ticketError").textContent = "";
  updateSummary();
}

/**
 * Check and apply a promo code.
 */
function applyPromo() {
  var code = document.getElementById("promoCode").value.trim().toUpperCase();
  var msg = document.getElementById("promoMsg");

  if (code === "SHADOW10") {
    appliedPromo = "SHADOW10";
    msg.textContent = "Applied SHADOW10: 10% off ticket subtotal.";
    msg.className = "promo-text success";
  } else if (code === "FIRST20") {
    appliedPromo = "FIRST20";
    msg.textContent = "Applied FIRST20: 20% off ticket subtotal.";
    msg.className = "promo-text success";
  } else if (code === "") {
    appliedPromo = "";
    msg.textContent = "";
    msg.className = "promo-text";
  } else {
    appliedPromo = "";
    msg.textContent = "Invalid promo code. Try SHADOW10 or FIRST20.";
    msg.className = "promo-text error";
  }

  updateSummary();
}

/**
 * Calculate the booking prices and update the summary box.
 */
function updateSummary() {
  var eventKey = document.getElementById("eventType").value;
  var tier = document.getElementById("seatTier").value;
  var qty = parseInt(document.getElementById("ticketCount").value, 10);

  if (isNaN(qty) || qty < 0) {
    qty = 0;
  }

  var event = events[eventKey];
  var unitPrice = 0;
  var subtotal = 0;
  var fee = 0;
  var discount = 0;
  var total = 0;

  if (event && qty >= 1) {
    unitPrice = event.price;
    if (tier === "vip") {
      unitPrice = unitPrice + 300;
    }

    subtotal = unitPrice * qty;
    fee = Math.round(subtotal * 0.05);

    if (appliedPromo === "SHADOW10") {
      discount = Math.round(subtotal * 0.1);
    } else if (appliedPromo === "FIRST20") {
      discount = Math.round(subtotal * 0.2);
    }

    total = subtotal + fee - discount;
  }

  if (event) {
    document.getElementById("summaryEvent").textContent = event.name;
  } else {
    document.getElementById("summaryEvent").textContent = "Not selected";
  }

  if (tier === "vip") {
    document.getElementById("summaryTier").textContent = "VIP";
  } else {
    document.getElementById("summaryTier").textContent = "Standard";
  }

  document.getElementById("summaryPrice").textContent = "₹" + unitPrice;
  document.getElementById("summaryQty").textContent = qty;
  document.getElementById("summarySubtotal").textContent = "₹" + subtotal;
  document.getElementById("summaryFee").textContent = "₹" + fee;

  var discountRow = document.getElementById("summaryDiscountRow");
  if (discount > 0) {
    discountRow.classList.remove("hidden");
    document.getElementById("summaryDiscount").textContent = "-₹" + discount;
  } else {
    discountRow.classList.add("hidden");
  }

  document.getElementById("summaryTotal").textContent = "₹" + total;

  // Highlight the selected card.
  var keys = ["concert", "comedy", "tech", "theater"];
  for (var i = 0; i < keys.length; i++) {
    var card = document.getElementById("card-" + keys[i]);
    if (keys[i] === eventKey) {
      card.classList.add("selected");
    } else {
      card.classList.remove("selected");
    }
  }
}

/**
 * Show saved bookings in the history section.
 */
function showHistory() {
  var list = document.getElementById("historyList");
  var clearBtn = document.getElementById("clearHistoryBtn");
  var saved = localStorage.getItem("bmsHistory");
  var history = [];

  if (saved) {
    history = JSON.parse(saved);
  }

  if (history.length === 0) {
    list.innerHTML = '<div class="history-empty">No bookings yet. Reserve a ticket above to see it here.</div>';
    clearBtn.classList.add("hidden");
    return;
  }

  clearBtn.classList.remove("hidden");
  var html = "";
  for (var i = 0; i < history.length; i++) {
    var item = history[i];
    html +=
      '<div class="history-item">' +
      '<div>' +
      '<h4>' + item.eventName + ' (' + item.tickets + ' x ' + item.tier + ')</h4>' +
      '<p class="history-meta">ID: ' + item.bookingId + ' | ' + item.name + ' | ' + item.schedule + '</p>' +
      '</div>' +
      '<div class="history-right">' +
      '<span class="history-price">₹' + item.total + '</span>' +
      '<button type="button" class="btn btn-dark" onclick="openPass(' + i + ')">View Pass</button>' +
      '</div>' +
      '</div>';
  }
  list.innerHTML = html;
}

/**
 * Open a saved booking on the confirmation page.
 */
function openPass(index) {
  var history = JSON.parse(localStorage.getItem("bmsHistory") || "[]");
  if (history[index]) {
    localStorage.setItem("bmsCurrentBooking", JSON.stringify(history[index]));
    window.location.href = "confirmation.html";
  }
}

/**
 * Clear all saved booking history.
 */
function clearHistory() {
  localStorage.removeItem("bmsHistory");
  showHistory();
}

// Handle form submission.
document.getElementById("bookingForm").addEventListener("submit", function (e) {
  e.preventDefault();

  var name = document.getElementById("customerName").value.trim();
  var email = document.getElementById("customerEmail").value.trim();
  var eventKey = document.getElementById("eventType").value;
  var tier = document.getElementById("seatTier").value;
  var qty = parseInt(document.getElementById("ticketCount").value, 10);

  var valid = true;

  if (name.length < 2) {
    document.getElementById("nameError").textContent = "Please enter your full name.";
    valid = false;
  } else {
    document.getElementById("nameError").textContent = "";
  }

  if (email !== "" && email.indexOf("@") === -1) {
    document.getElementById("emailError").textContent = "Please enter a valid email.";
    valid = false;
  } else {
    document.getElementById("emailError").textContent = "";
  }

  if (!events[eventKey]) {
    document.getElementById("eventError").textContent = "Please select an event.";
    valid = false;
  } else {
    document.getElementById("eventError").textContent = "";
  }

  var seats = getSeats();
  if (isNaN(qty) || qty < 1 || qty > 10) {
    document.getElementById("ticketError").textContent = "Enter between 1 and 10 tickets.";
    valid = false;
  } else if (events[eventKey] && qty > seats[eventKey]) {
    document.getElementById("ticketError").textContent = "Only " + seats[eventKey] + " seats left.";
    valid = false;
  } else {
    document.getElementById("ticketError").textContent = "";
  }

  if (!valid) {
    return;
  }

  // Calculate final cost.
  var event = events[eventKey];
  var unitPrice = event.price;
  if (tier === "vip") {
    unitPrice = unitPrice + 300;
  }
  var subtotal = unitPrice * qty;
  var fee = Math.round(subtotal * 0.05);
  var discount = 0;
  if (appliedPromo === "SHADOW10") {
    discount = Math.round(subtotal * 0.1);
  } else if (appliedPromo === "FIRST20") {
    discount = Math.round(subtotal * 0.2);
  }
  var total = subtotal + fee - discount;

  var randomNum = Math.floor(1000 + Math.random() * 9000);
  var booking = {
    bookingId: "BMS-2026-" + randomNum,
    name: name,
    email: email || "Not provided",
    eventName: event.name,
    schedule: event.schedule,
    tier: tier === "vip" ? "VIP" : "Standard",
    tickets: qty,
    subtotal: subtotal,
    fee: fee,
    discount: discount,
    total: total,
  };

  // Update remaining seats.
  seats[eventKey] = seats[eventKey] - qty;
  localStorage.setItem("bmsSeats", JSON.stringify(seats));

  // Save to history list.
  var history = JSON.parse(localStorage.getItem("bmsHistory") || "[]");
  history.unshift(booking);
  if (history.length > 5) {
    history.pop();
  }
  localStorage.setItem("bmsHistory", JSON.stringify(history));

  // Save current booking and go to confirmation page.
  localStorage.setItem("bmsCurrentBooking", JSON.stringify(booking));
  window.location.href = "confirmation.html";
});

// Run on page load.
showSeats();
showHistory();
updateSummary();
