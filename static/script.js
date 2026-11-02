
const toast = document.getElementById("toast");
const commandInput = document.getElementById("commandInput");
const commandForm = document.getElementById("commandForm");
const chatPanel = document.getElementById("chatPanel");
const chatMessages = document.getElementById("chatMessages");
const universe = document.querySelector(".universe");
const startButton = document.querySelector(".start-button");

let toastTimer;
let isSending = false;

// Toast notification
function showToast(message) {
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2200);
}

// Switch from welcome screen to conversation screen
function startConversation() {
    universe.classList.add("chat-mode");

    setTimeout(() => {
        commandInput.focus();
    }, 350);
}

startButton?.addEventListener("click", startConversation);

// Add messages to the conversation
function addMessage(text, sender, isThinking = false) {
    const message = document.createElement("div");
    message.className = `chat-message ${sender}`;

    if (isThinking) {
        message.classList.add("thinking");
    }

    const senderLabel = document.createElement("span");
    senderLabel.className = "message-sender";
    senderLabel.textContent = sender === "user" ? "You" : "AURA";

    const content = document.createElement("div");
    content.className = "message-content";
    content.textContent = text;

    message.appendChild(senderLabel);
    message.appendChild(content);

    chatMessages.appendChild(message);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    return content;
}

// Sidebar navigation
document.querySelectorAll(".nav-item").forEach((button) => {
    button.addEventListener("click", () => {
        document.querySelectorAll(".nav-item").forEach((item) => {
            item.classList.remove("active");
        });

        button.classList.add("active");

        if (button.dataset.page === "Chat") {
            startConversation();
            return;
        }

        showToast(button.dataset.page);
    });
});

// Quick actions
document.querySelectorAll(".quick-action").forEach((button) => {
    button.addEventListener("click", () => {
        commandInput.focus();
        commandInput.value = button.dataset.action;
    });
});

// Other interface buttons
document.querySelector(".voice-button")?.addEventListener("click", () => {
    showToast("Voice input will be connected next");
});

document.querySelector(".command-sparkle")?.addEventListener("click", () => {
    showToast("AURA tools will be available here");
});

document.querySelector(".dream-button")?.addEventListener("click", () => {
    showToast("Dream big. Create something extraordinary.");
});

document.querySelector(".profile-button")?.addEventListener("click", () => {
    showToast("Your profile");
});

// Send message to AURA
commandForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (isSending) return;

    const message = commandInput.value.trim();

    if (!message) {
        commandInput.focus();
        return;
    }

    // Automatically enter conversation mode
    startConversation();

    // Display user's message
    addMessage(message, "user");

    commandInput.value = "";
    commandInput.disabled = true;
    isSending = true;

    // Display thinking state
    const loadingMessage = addMessage(
        "AURA is thinking...",
        "assistant",
        true
    );

    try {
        const response = await fetch("/api/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ message })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.error || "Unable to contact AURA."
            );
        }

        loadingMessage.textContent = data.reply;
        loadingMessage.parentElement.classList.remove("thinking");

    } catch (error) {
        loadingMessage.textContent =
            "I couldn't connect to my AI brain. " +
            "Please make sure Flask and Ollama are running.";

        loadingMessage.parentElement.classList.remove("thinking");

        console.error("AURA connection error:", error);

    } finally {
        commandInput.disabled = false;
        isSending = false;
        commandInput.focus();

        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
});
