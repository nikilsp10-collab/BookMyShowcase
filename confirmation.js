// Load the saved booking from localStorage and display it.
var saved = localStorage.getItem("latestBooking");

if (saved) {
  var booking = JSON.parse(saved);
  document.getElementById("confId").textContent = booking.id;
  document.getElementById("confName").textContent = booking.name;
  document.getElementById("confEvent").textContent = booking.event;
  document.getElementById("confTickets").textContent = booking.tickets;
  document.getElementById("confTotal").textContent = "₹" + booking.total;
}
