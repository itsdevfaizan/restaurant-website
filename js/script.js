/* ==========================================================
   Zaika — Kitchen & Grill
   Mobile nav, menu filter, scroll reveal,
   reservation validation, open/closed status
   ========================================================== */

(function () {
  "use strict";

  /* ---------- Mobile navigation ---------- */
  var navToggle = document.getElementById("navToggle");
  var navLinks = document.getElementById("navLinks");

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", function () {
      var isOpen = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
      navToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
    });

    // Close the menu after tapping a link (mobile)
    navLinks.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        navLinks.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.setAttribute("aria-label", "Open menu");
      }
    });
  }

  /* ---------- Menu category filter ---------- */
  var tabs = document.querySelectorAll(".menu-tab");
  var dishes = document.querySelectorAll(".dish");

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      tabs.forEach(function (t) {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");

      var filter = tab.getAttribute("data-filter");
      dishes.forEach(function (dish) {
        var show = filter === "all" || dish.getAttribute("data-category") === filter;
        dish.classList.toggle("hidden", !show);
        if (show) dish.classList.add("visible");
      });
    });
  });

  /* ---------- Scroll reveal animations ---------- */
  var revealEls = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach(function (el) { observer.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("visible"); });
  }

  /* ---------- Open / closed status ---------- */
  var openStatus = document.getElementById("openStatus");
  if (openStatus) {
    var now = new Date();
    var day = now.getDay(); // 0 = Sunday, 6 = Saturday
    var minutes = now.getHours() * 60 + now.getMinutes();
    var opensAt = 11 * 60; // 11:00 AM every day
    var closesAt = (day === 0 || day === 6) ? 23 * 60 + 30 : 23 * 60;
    var isOpen = minutes >= opensAt && minutes < closesAt;

    if (isOpen) {
      openStatus.textContent = "Open now — kitchen closes " +
        (day === 0 || day === 6 ? "11:30 PM" : "11:00 PM") + " tonight.";
      openStatus.classList.remove("closed");
    } else {
      openStatus.textContent = "Closed right now — we open at 11:00 AM.";
      openStatus.classList.add("closed");
    }
  }

  /* ---------- Reservation form ---------- */
  var form = document.getElementById("reservationForm");
  if (!form) return;

  var fields = {
    name: document.getElementById("resName"),
    phone: document.getElementById("resPhone"),
    date: document.getElementById("resDate"),
    time: document.getElementById("resTime"),
    guests: document.getElementById("resGuests")
  };
  var errors = {
    name: document.getElementById("errName"),
    phone: document.getElementById("errPhone"),
    date: document.getElementById("errDate"),
    time: document.getElementById("errTime"),
    guests: document.getElementById("errGuests")
  };
  var success = document.getElementById("formSuccess");

  // Prevent picking a past date
  var today = new Date();
  var isoToday = today.getFullYear() + "-" +
    String(today.getMonth() + 1).padStart(2, "0") + "-" +
    String(today.getDate()).padStart(2, "0");
  fields.date.min = isoToday;

  function setError(key, message) {
    errors[key].textContent = message;
    fields[key].classList.toggle("invalid", Boolean(message));
    return !message;
  }

  function validate() {
    var valid = true;

    var name = fields.name.value.trim();
    valid = setError("name", name.length >= 2 ? "" : "Please enter your name.") && valid;

    var phone = fields.phone.value.replace(/[\s-]/g, "").replace(/^\+91/, "");
    valid = setError("phone", /^[6-9]\d{9}$/.test(phone)
      ? "" : "Enter a valid 10-digit mobile number.") && valid;

    var dateValue = fields.date.value;
    if (!dateValue) {
      valid = setError("date", "Please pick a date.") && valid;
    } else if (dateValue < isoToday) {
      valid = setError("date", "Date cannot be in the past.") && valid;
    } else {
      valid = setError("date", "") && valid;
    }

    valid = setError("time", fields.time.value ? "" : "Please select a time.") && valid;
    valid = setError("guests", fields.guests.value ? "" : "How many guests?") && valid;

    return valid;
  }

  // Clear a field's error as soon as the guest fixes it
  Object.keys(fields).forEach(function (key) {
    fields[key].addEventListener("input", function () { setError(key, ""); });
    fields[key].addEventListener("change", function () { setError(key, ""); });
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    success.textContent = "";

    if (!validate()) {
      var firstInvalid = form.querySelector(".invalid");
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    var niceDate = new Date(fields.date.value + "T00:00:00").toLocaleDateString("en-IN", {
      weekday: "long", day: "numeric", month: "long", year: "numeric"
    });

    success.textContent =
      "Thank you, " + fields.name.value.trim().split(" ")[0] +
      "! Your table for " + fields.guests.value +
      (fields.guests.value === "1" ? " guest" : " guests") +
      " is requested for " + niceDate + " at " + fields.time.value +
      ". We will call you shortly to confirm.";

    form.reset();
  });

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
