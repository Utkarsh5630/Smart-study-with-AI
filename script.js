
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