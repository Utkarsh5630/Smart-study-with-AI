
// Hamburger Menu Functionality
const hamburger = document.getElementById("hamburger");
const navLinks = document.getElementById("navLinks");

hamburger.addEventListener("click", () => {
  hamburger.classList.toggle("active");
  navLinks.classList.toggle("active");
});

// Close mobile menu when a link is clicked
const navItems = navLinks.querySelectorAll("a");
navItems.forEach(item => {
  item.addEventListener("click", () => {
    hamburger.classList.remove("active");
    navLinks.classList.remove("active");
  });
});

// Close mobile menu when clicking outside
document.addEventListener("click", (e) => {
  if (!e.target.closest(".navbar")) {
    hamburger.classList.remove("active");
    navLinks.classList.remove("active");
  }
});

const chatbot = document.getElementById("chatbot");
const openChat = document.getElementById("openChat");
const closeChat = document.getElementById("closeChat");
const sendBtn = document.getElementById("sendBtn");
const userInput = document.getElementById("userInput");
const chatMessages = document.getElementById("chatMessages");

openChat.addEventListener("click", (e) => {
  e.preventDefault();
  chatbot.style.display = "flex";
});

closeChat.addEventListener("click", () => {
  chatbot.style.display = "none";
});

sendBtn.addEventListener("click", sendMessage);

userInput.addEventListener("keypress", function (e) {
  if (e.key === "Enter") {
    sendMessage();
  }
});

async function sendMessage() {

  const message = userInput.value.trim();

  if (message === "") {
    return;
  }

  const userDiv = document.createElement("div");

  userDiv.classList.add("user-message");

  userDiv.innerText = message;

  chatMessages.appendChild(userDiv);

  userInput.value = "";

  const typingDiv = document.createElement("div");

  typingDiv.classList.add("bot-message");

  typingDiv.innerText = "Typing...";

  chatMessages.appendChild(typingDiv);

  try {

    const response = await fetch("/chat", {

      method: "POST",

      headers: {
        "Content-Type": "application/json"
      },

      body: JSON.stringify({
        message: message
      })

    });

    const data = await response.json();

    const cleanReply = data.reply.replace(/\*/g, "");

    typingDiv.innerText = cleanReply;

  } catch (error) {

    typingDiv.innerText = "Error connecting to AI server.";

  }

  chatMessages.scrollTop = chatMessages.scrollHeight;

}