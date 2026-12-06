// Ticket prices and names for each event.
var prices = {
  concert: 799,
  comedy: 499,
  tech: 999,
  theater: 649,
};

var eventNames = {
  concert: "Music Concert",
  comedy: "Comedy Night",
  tech: "Tech Summit",
  theater: "Drama Show",
};

// Select an event when the user clicks an event card.
function pickEvent(eventKey) {
  document.getElementById("event").value = eventKey;
  calculateTotal();
}

// Calculate and display the total booking cost.
function calculateTotal() {
  var eventKey = document.getElementById("event").value;
  var tickets = parseInt(document.getElementById("tickets").value, 10);

  if (!eventKey || isNaN(tickets) || tickets < 1) {
    document.getElementById("totalCost").textContent = "₹0";
    return 0;
  }

  var total = prices[eventKey] * tickets;
  document.getElementById("totalCost").textContent = "₹" + total;
  return total;
}

// Save booking details and redirect to the confirmation page.
document.getElementById("bookingForm").addEventListener("submit", function (e) {
  e.preventDefault();

  var name = document.getElementById("name").value.trim();
  var eventKey = document.getElementById("event").value;
  var tickets = parseInt(document.getElementById("tickets").value, 10);
  var total = calculateTotal();

  var booking = {
    id: "BMS-" + Math.floor(1000 + Math.random() * 9000),
    name: name,
    event: eventNames[eventKey],
    tickets: tickets,
    total: total,
  };

  localStorage.setItem("latestBooking", JSON.stringify(booking));
  window.location.href = "confirmation.html";
});

calculateTotal();
