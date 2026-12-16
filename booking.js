
function showAnswer(id) {
    let answer = document.getElementById(id);

    answer.hidden = !answer.hidden;
}

function getMessages() {
    return JSON.parse(localStorage.getItem("messages") || "[]");
}

document.getElementById("contactForm").onsubmit = function(event) {
    event.preventDefault();

    let name = document.getElementById("name").value.trim();
    let email = document.getElementById("email").value.trim();
    let subject = document.getElementById("subject").value.trim();
    let message = document.getElementById("message").value.trim();

    if (name === "" || subject === "" || message === "") {
        alert("Plotëso të gjitha fushat.");
        return;
    }

    let newMessage = {
        id: Date.now(),
        name: name,
        email: email,
        subject: subject,
        message: message
    };

    try {
        let messages = getMessages();

        messages.push(newMessage);

        localStorage.setItem("messages", JSON.stringify(messages));

        document.getElementById("result").textContent =
            "Mesazhi u ruajt me sukses në pajisjen tuaj.";

        document.getElementById("contactForm").reset();

        showMessages();

    } catch {
        alert("Mesazhi nuk mund të ruhet.");
    }
};

function showMessages() {
    let messages = getMessages();

    let list = document.getElementById("messageList");

    list.innerHTML = "";

    if (messages.length === 0) {
        list.textContent = "Nuk keni mesazhe të ruajtura.";
        return;
    }

    messages.forEach(function(message) {
        let card = document.createElement("div");

        card.className = "message-card";

        let title = document.createElement("h3");

        title.textContent = message.subject;

        let name = document.createElement("p");

        name.textContent = message.name + " - " + message.email;

        let text = document.createElement("p");

        text.textContent = message.message;

        let download = document.createElement("button");

        download.textContent = "Shkarko";

        download.onclick = function() {
            downloadMessage(message);
        };

        let remove = document.createElement("button");

        remove.textContent = "Fshij";

        remove.className = "delete";

        remove.onclick = function() {
            deleteMessage(message.id);
        };

        card.append(title, name, text, download, remove);

        list.appendChild(card);
    });
}

function deleteMessage(id) {
    if (confirm("A dëshironi ta fshini mesazhin?")) {
        let messages = getMessages();

        messages = messages.filter(function(message) {
            return message.id !== id;
        });

        localStorage.setItem("messages", JSON.stringify(messages));

        showMessages();
    }
}

function downloadMessage(message) {
    let text =
        "Emri: " + message.name + "\n" +
        "Email: " + message.email + "\n" +
        "Subjekti: " + message.subject + "\n\n" +
        message.message;

    let file = new Blob([text], {type: "text/plain;charset=utf-8"});

    let link = document.createElement("a");

    link.href = URL.createObjectURL(file);

    link.download = "Mesazhi-" + message.id + ".txt";

    link.click();

    setTimeout(function() {
        URL.revokeObjectURL(link.href);
    }, 1000);
}

showMessages();
