et prices = {
    Santorini: 399,
    Paris: 449,
    Dubai: 699,
    Stamboll: 289,
    "Romë": 349,
    "Malé": 999,
    azure: 110,
    cityview: 85,
    palm: 140
};

let photos = {
    Santorini: "greece.jpg",
    Paris: "paris.jpg",
    Dubai: "dubai.jpg",
    Stamboll: "istanbul.jpg",
    "Romë": "rome.jpg",
    "Malé": "maldives.jpg",
    azure: "resort.jpg",
    cityview: "cityhotel.jpg",
    palm: "hotel.jpg"
};

let destination = document.getElementById("destination");
let people = document.getElementById("people");
let dateInput = document.getElementById("date");
let nights = document.getElementById("nights");
let rooms = document.getElementById("rooms");

let params = new URLSearchParams(window.location.search);

let selected = params.get("hotel") || params.get("dest");

if (Object.hasOwn(prices, selected)) {
    destination.value = selected;
}

if (["1", "2", "3", "4", "5", "6"].includes(params.get("people"))) {
    people.value = params.get("people");
}

let today = new Date();

let currentDate = today.getFullYear() + "-" +
    String(today.getMonth() + 1).padStart(2, "0") + "-" +
    String(today.getDate()).padStart(2, "0");

dateInput.min = currentDate;

if (params.get("date") >= currentDate) {
    dateInput.value = params.get("date");
}

function calculate() {
    let city = destination.value;
    let persons = Number(people.value);
    let price = prices[city];

    let hotel = ["azure", "cityview", "palm"].includes(city);

    document.getElementById("hotelFields").hidden = !hotel;

    nights.disabled = !hotel;
    rooms.disabled = !hotel;

    let numberOfNights = hotel ? Number(nights.value) : 5;

    let total = price * persons;

    if (hotel) {
        total = price * numberOfNights * Number(rooms.value);
    }

    let promo = document.getElementById("promo").value.trim().toUpperCase();

    let discount = 0;

    if (promo === "HORIZON10") {
        discount = total * 0.10;
    }

    total = total - discount;

    document.getElementById("photo").src = "images/" + photos[city];

    document.getElementById("city").textContent =
        destination.options[destination.selectedIndex].text;

    document.getElementById("priceLabel").textContent =
        hotel ? "Çmimi për dhomë / natë" : "Çmimi për person";

    document.getElementById("price").textContent = price + " €";

    document.getElementById("persons").textContent = persons;

    document.getElementById("nightCount").textContent = numberOfNights;

    document.getElementById("discount").textContent =
        discount.toFixed(2) + " €";

    document.getElementById("total").textContent =
        total.toFixed(2) + " €";

    return total.toFixed(2);
}

function getBookings() {
    return JSON.parse(localStorage.getItem("bookings") || "[]");
}

document.getElementById("bookingForm").onsubmit = function(event) {
    event.preventDefault();

    let name = document.getElementById("name").value.trim();
    let email = document.getElementById("email").value.trim();

    let hotel = ["azure", "cityview", "palm"].includes(destination.value);

    if (name === "") {
        alert("Shkruaj emrin.");
        return;
    }

    if (hotel && Number(people.value) > Number(rooms.value) * 2) {
        alert("Zgjidh një dhomë për çdo dy persona.");
        return;
    }

    let booking = {
        id: "HT-" + Date.now(),
        name: name,
        email: email,
        city: destination.options[destination.selectedIndex].text,
        date: dateInput.value,
        people: people.value,
        nights: hotel ? nights.value : 5,
        rooms: hotel ? rooms.value : 0,
        total: calculate(),
        status: "Në pritje"
    };

    try {
        let bookings = getBookings();

        bookings.push(booking);

        localStorage.setItem("bookings", JSON.stringify(bookings));

        document.getElementById("message").textContent =
            "Kërkesa u ruajt me numrin " + booking.id;

        showBookings();

    } catch {
        alert("Ruajtja e rezervimit dështoi.");
    }
};

function showBookings() {
    let bookings = getBookings();

    let list = document.getElementById("bookingList");

    list.innerHTML = "";

    if (bookings.length === 0) {
        list.textContent = "Nuk keni rezervime të ruajtura.";
    }

    bookings.forEach(function(booking) {
        let card = document.createElement("div");

        card.className = "record";

        let title = document.createElement("h3");

        title.textContent = booking.city + " - " + booking.id;

        let details = document.createElement("p");

        details.textContent =
            booking.name + " | " +
            booking.date + " | " +
            booking.people + " persona | " +
            booking.total + " €";

        let status = document.createElement("p");

        status.textContent = "Statusi: " + booking.status;

        let download = document.createElement("button");

        download.textContent = "Shkarko";

        download.onclick = function() {
            downloadBooking(booking);
        };

        card.append(title, details, status, download);

        if (booking.status !== "Anuluar") {
            let cancel = document.createElement("button");

            cancel.className = "cancel";
            cancel.textContent = "Anulo";

            cancel.onclick = function() {
                cancelBooking(booking.id);
            };

            card.appendChild(cancel);
        }

        list.appendChild(card);
    });
}

function cancelBooking(id) {
    if (confirm("A dëshironi ta anuloni rezervimin?")) {
        let bookings = getBookings();

        for (let i = 0; i < bookings.length; i++) {
            if (bookings[i].id === id) {
                bookings[i].status = "Anuluar";
            }
        }

        localStorage.setItem("bookings", JSON.stringify(bookings));

        showBookings();
    }
}

function downloadBooking(booking) {
    let text =
        "HORIZON TRAVEL\n\n" +
        "Numri: " + booking.id + "\n" +
        "Emri: " + booking.name + "\n" +
        "Email: " + booking.email + "\n" +
        "Destinacioni: " + booking.city + "\n" +
        "Data: " + booking.date + "\n" +
        "Personat: " + booking.people + "\n" +
        "Netët: " + booking.nights + "\n" +
        "Dhomat: " + booking.rooms + "\n" +
        "Totali: " + booking.total + " €\n" +
        "Statusi: " + booking.status + "\n" +
        "Kërkesa është ruajtur në pajisje.";

    let file = new Blob([text], {type: "text/plain;charset=utf-8"});

    let link = document.createElement("a");

    link.href = URL.createObjectURL(file);

    link.download = booking.id + ".txt";

    link.click();

    setTimeout(function() {
        URL.revokeObjectURL(link.href);
    }, 1000);
}

calculate();
showBookings();