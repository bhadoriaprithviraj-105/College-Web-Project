// ---------- Common data and helpers ----------
var DEFAULT_DATA = {
  shows: [
    { title: "Kids Space Adventure", category: "Kids", time: "10:00 AM", duration: "20", language: "Hindi" },
    { title: "Journey to the Planets", category: "Solar System", time: "11:00 AM", duration: "30", language: "Hindi" },
    { title: "Secrets of the Moon", category: "Moon", time: "12:30 PM", duration: "25", language: "English" },
    { title: "Black Holes Explained", category: "Space Science", time: "2:00 PM", duration: "35", language: "English" },
    { title: "Stars and Constellations", category: "Night Sky", time: "3:30 PM", duration: "30", language: "Hindi" },
    { title: "Chandrayaan: India's Moon Mission", category: "Space Missions", time: "5:00 PM", duration: "40", language: "Hindi" }
  ],
  tickets: [
    { category: "Adult", price: 120 },
    { category: "Child (5 to 12 years)", price: 60 },
    { category: "Student (with ID card)", price: 80 },
    { category: "Senior Citizen (60+ years)", price: 80 }
  ]
};

var FACTS = [
  "A day on Venus is longer than a year on Venus.",
  "Light from the Sun takes about 8 minutes to reach the Earth.",
  "The Moon moves about 3.8 cm away from the Earth every year.",
  "The Great Red Spot on Jupiter is a storm that is bigger than the Earth.",
  "A teaspoon of a neutron star would weigh about a billion tonnes.",
  "India's Chandrayaan-3 landed near the Moon's south pole in 2023."
];

function rupees(n) {
  return "₹ " + Number(n).toLocaleString("en-IN");
}

function todayISO() {
  var d = new Date();
  var m = String(d.getMonth() + 1).padStart(2, "0");
  var day = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + m + "-" + day;
}

function showMessage(id, text, type) {
  var box = document.getElementById(id);
  box.textContent = text;
  box.className = "message " + type;
}

function isValidName(name) {
  return /^[A-Za-z ]{3,}$/.test(name);
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function addOption(select, value, text) {
  var option = document.createElement("option");
  option.value = value;
  option.textContent = text;
  select.appendChild(option);
}

// Read shows and tickets from the XML file (default data if it cannot be read)
function loadData(callback) {
  fetch("planetarium.xml")
    .then(function (res) {
      return res.text();
    })
    .then(function (text) {
      var xml = new DOMParser().parseFromString(text, "application/xml");
      if (xml.getElementsByTagName("parsererror").length > 0) {
        throw new Error("XML is not well-formed");
      }
      var data = { shows: [], tickets: [] };
      var showNodes = xml.getElementsByTagName("show");
      for (var i = 0; i < showNodes.length; i++) {
        var s = showNodes[i];
        data.shows.push({
          title: s.getElementsByTagName("title")[0].textContent,
          category: s.getElementsByTagName("category")[0].textContent,
          time: s.getElementsByTagName("time")[0].textContent,
          duration: s.getElementsByTagName("duration")[0].textContent,
          language: s.getElementsByTagName("language")[0].textContent
        });
      }
      var ticketNodes = xml.getElementsByTagName("ticket");
      for (var j = 0; j < ticketNodes.length; j++) {
        var t = ticketNodes[j];
        data.tickets.push({
          category: t.getElementsByTagName("category")[0].textContent,
          price: Number(t.getElementsByTagName("price")[0].textContent)
        });
      }
      callback(data);
    })
    .catch(function () {
      callback(DEFAULT_DATA);
    });
}

// Opening hours: Tuesday to Sunday, 10 AM to 6 PM. Monday closed.
function getOpenStatus() {
  var now = new Date();
  var day = now.getDay();
  var hour = now.getHours();
  if (day === 1) {
    return "Closed today (Monday). We open tomorrow at 10:00 AM.";
  }
  if (hour >= 10 && hour < 18) {
    return "We are open now. Closing time is 6:00 PM.";
  }
  if (hour < 10) {
    return "We are closed right now. We open today at 10:00 AM.";
  }
  if (day === 0) {
    return "We are closed for today. We open on Tuesday at 10:00 AM.";
  }
  return "We are closed for today. We open tomorrow at 10:00 AM.";
}

// ---------- Home page ----------
function initHome() {
  var list = document.getElementById("todayShows");
  if (!list) return;

  document.getElementById("openStatus").textContent = getOpenStatus();

  loadData(function (data) {
    data.shows.forEach(function (s) {
      var li = document.createElement("li");
      li.textContent = s.time + " - " + s.title + " (" + s.duration + " min, " + s.language + ")";
      list.appendChild(li);
    });
  });

  var fact = document.getElementById("factText");
  document.getElementById("factBtn").addEventListener("click", function () {
    var index = Math.floor(Math.random() * FACTS.length);
    fact.textContent = FACTS[index];
  });
}

// ---------- Shows page ----------
function initShows() {
  var body = document.getElementById("showBody");
  if (!body) return;

  var catSelect = document.getElementById("catFilter");
  var searchBox = document.getElementById("showSearch");
  var all = [];

  function render() {
    var cat = catSelect.value;
    var query = searchBox.value.trim().toLowerCase();
    var found = 0;
    body.innerHTML = "";

    all.forEach(function (s) {
      if (cat !== "All" && s.category !== cat) return;
      if (query && s.title.toLowerCase().indexOf(query) === -1) return;
      found++;
      var row = document.createElement("tr");
      [s.time, s.title, s.category, s.duration + " min", s.language].forEach(function (text) {
        var cell = document.createElement("td");
        cell.textContent = text;
        row.appendChild(cell);
      });
      body.appendChild(row);
    });

    if (found === 0) {
      var empty = document.createElement("tr");
      empty.innerHTML = '<td colspan="5">No show matches your search.</td>';
      body.appendChild(empty);
    }
    document.getElementById("showCount").textContent = found + " show(s) found";
  }

  loadData(function (data) {
    all = data.shows;
    var cats = [];
    all.forEach(function (s) {
      if (cats.indexOf(s.category) === -1) {
        cats.push(s.category);
        addOption(catSelect, s.category, s.category);
      }
    });
    render();
  });

  catSelect.addEventListener("change", render);
  searchBox.addEventListener("input", render);
  document.getElementById("filterForm").addEventListener("submit", function (e) {
    e.preventDefault();
  });
}

// ---------- Sessions page ----------
function initSessions() {
  var accordion = document.getElementById("accordion");
  if (!accordion) return;

  accordion.addEventListener("click", function (e) {
    var button = e.target.closest(".acc-btn");
    if (!button) return;
    var panel = button.nextElementSibling;
    var isOpen = panel.classList.toggle("open");
    button.querySelector(".sign").textContent = isOpen ? "-" : "+";
  });

  var dateBox = document.getElementById("sDate");
  dateBox.min = todayISO();

  document.getElementById("sessionForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var name = document.getElementById("sName").value.trim();
    var email = document.getElementById("sEmail").value.trim();
    var session = document.getElementById("sSession").value;
    var people = Number(document.getElementById("sPeople").value);
    var date = dateBox.value;

    if (!isValidName(name)) {
      showMessage("sessionMsg", "Please enter your name using letters only (at least 3 letters).", "error");
      return;
    }
    if (!isValidEmail(email)) {
      showMessage("sessionMsg", "Please enter a valid email address.", "error");
      return;
    }
    if (session === "") {
      showMessage("sessionMsg", "Please select a session.", "error");
      return;
    }
    if (!Number.isInteger(people) || people < 1 || people > 10) {
      showMessage("sessionMsg", "Number of participants must be between 1 and 10.", "error");
      return;
    }
    if (date === "" || date < todayISO()) {
      showMessage("sessionMsg", "Please select today's date or a future date.", "error");
      return;
    }

    showMessage("sessionMsg", "Thank you, " + name + "! You are registered for " + session + " on " + date + " for " + people + " person(s).", "success");
    document.getElementById("sessionForm").reset();
  });
}

// ---------- Tickets page ----------
function initTickets() {
  var form = document.getElementById("bookForm");
  if (!form) return;

  var body = document.getElementById("ticketBody");
  var catSelect = document.getElementById("bCategory");
  var showSelect = document.getElementById("bShow");
  var qtyBox = document.getElementById("bQty");
  var dateBox = document.getElementById("bDate");
  var prices = {};

  dateBox.min = todayISO();

  function updateTotal() {
    var qty = Number(qtyBox.value) || 0;
    var price = prices[catSelect.value] || 0;
    document.getElementById("bTotal").textContent = rupees(qty * price);
  }

  loadData(function (data) {
    data.tickets.forEach(function (t, index) {
      prices[t.category] = t.price;
      var row = document.createElement("tr");
      row.innerHTML = "<td>" + (index + 1) + "</td><td></td><td>" + rupees(t.price) + "</td>";
      row.cells[1].textContent = t.category;
      body.appendChild(row);
      addOption(catSelect, t.category, t.category + " - " + rupees(t.price));
    });
    data.shows.forEach(function (s) {
      addOption(showSelect, s.title, s.time + " - " + s.title);
    });
    updateTotal();
  });

  catSelect.addEventListener("change", updateTotal);
  qtyBox.addEventListener("input", updateTotal);

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = document.getElementById("bName").value.trim();
    var phone = document.getElementById("bPhone").value.trim();
    var date = dateBox.value;
    var qty = Number(qtyBox.value);

    if (!isValidName(name)) {
      showMessage("bookMsg", "Please enter your name using letters only (at least 3 letters).", "error");
      return;
    }
    if (!/^[6-9][0-9]{9}$/.test(phone)) {
      showMessage("bookMsg", "Mobile number must be 10 digits and start with 6, 7, 8 or 9.", "error");
      return;
    }
    if (date === "" || date < todayISO()) {
      showMessage("bookMsg", "Please select today's date or a future date.", "error");
      return;
    }
    if (new Date(date + "T00:00:00").getDay() === 1) {
      showMessage("bookMsg", "The planetarium is closed on Monday. Please choose another day.", "error");
      return;
    }
    if (!Number.isInteger(qty) || qty < 1 || qty > 20) {
      showMessage("bookMsg", "Number of tickets must be between 1 and 20.", "error");
      return;
    }

    var total = qty * prices[catSelect.value];
    var bookingId = "SD" + Math.floor(1000 + Math.random() * 9000);
    showMessage("bookMsg", "Booking confirmed! ID: " + bookingId + ". " + qty + " ticket(s) for " + showSelect.value + " on " + date + ". Amount to pay at the counter: " + rupees(total) + ".", "success");
    form.reset();
    qtyBox.value = 1;
    updateTotal();
  });
}

// ---------- Visit page ----------
function initVisit() {
  var form = document.getElementById("feedbackForm");
  if (!form) return;

  document.getElementById("openStatus").textContent = getOpenStatus();

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = document.getElementById("fName").value.trim();
    var email = document.getElementById("fEmail").value.trim();
    var rating = document.getElementById("fRating").value;
    var msg = document.getElementById("fMsg").value.trim();

    if (!isValidName(name)) {
      showMessage("feedbackMsg", "Please enter your name using letters only (at least 3 letters).", "error");
      return;
    }
    if (!isValidEmail(email)) {
      showMessage("feedbackMsg", "Please enter a valid email address.", "error");
      return;
    }
    if (rating === "") {
      showMessage("feedbackMsg", "Please select a rating.", "error");
      return;
    }
    if (msg.length < 10) {
      showMessage("feedbackMsg", "Message should be at least 10 characters.", "error");
      return;
    }
    showMessage("feedbackMsg", "Thank you, " + name + "! Your feedback has been submitted.", "success");
    form.reset();
  });
}

initHome();
initShows();
initSessions();
initTickets();
initVisit();
