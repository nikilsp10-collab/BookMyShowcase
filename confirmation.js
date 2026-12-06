/**
 * Load the confirmed booking from localStorage and show it on the page.
 */
function showBooking() {
  var saved = localStorage.getItem("bmsCurrentBooking");
  var ticketBox = document.getElementById("ticketBox");
  var emptyBox = document.getElementById("emptyBox");

  if (!saved) {
    ticketBox.classList.add("hidden");
    emptyBox.classList.remove("hidden");
    return;
  }

  var booking = JSON.parse(saved);

  document.getElementById("confBookingId").textContent = booking.bookingId;
  document.getElementById("confName").textContent = booking.name;
  document.getElementById("confEmail").textContent = booking.email;
  document.getElementById("confEvent").textContent = booking.eventName;
  document.getElementById("confSchedule").textContent = booking.schedule;
  document.getElementById("confTier").textContent = booking.tier;
  document.getElementById("confTickets").textContent = booking.tickets;

  document.getElementById("confSubtotal").textContent = "₹" + booking.subtotal;
  document.getElementById("confFee").textContent = "₹" + booking.fee;

  var discountRow = document.getElementById("confDiscountRow");
  if (booking.discount > 0) {
    discountRow.classList.remove("hidden");
    document.getElementById("confDiscount").textContent = "-₹" + booking.discount;
  } else {
    discountRow.classList.add("hidden");
  }

  document.getElementById("confTotal").textContent = "₹" + booking.total;
}

showBooking();
