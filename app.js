const form = document.querySelector("#chatForm");
const promptInput = document.querySelector("#prompt");
const sendButton = document.querySelector("#sendButton");
const welcome = document.querySelector("#welcome");
const chatArea = document.querySelector("#chatArea");
const toast = document.querySelector("#toast");
const statusText = document.querySelector("#statusText");

let messages = [];
let busy = false;

function notify(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(notify.timer);
  notify.timer = setTimeout(() => toast.classList.remove("show"), 3200);
}

function resizeInput() {
  promptInput.style.height = "auto";
  promptInput.style.height = Math.min(promptInput.scrollHeight, 150) + "px";
}
promptInput.addEventListener("input", resizeInput);

function escapeText(value) {
  return value.replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function addMessage(role, content, extraClass = "") {
  welcome.classList.add("hidden");
  chatArea.classList.remove("hidden");
  const row = document.createElement("div");
  row.className = `message ${role} ${extraClass}`;
  const avatar = role === "user" ? "K" : "y";
  row.innerHTML = `<div class="avatar">${avatar}</div><div class="bubble">${escapeText(content)}</div>`;
  chatArea.appendChild(row);
  chatArea.scrollTop = chatArea.scrollHeight;
  return row;
}

async function sendMessage(rawText) {
  const text = rawText.trim();
  if (!text || busy) return;

  busy = true;
  sendButton.disabled = true;
  promptInput.value = "";
  resizeInput();

  messages.push({ role: "user", content: text });
  addMessage("user", text);
  const typing = addMessage("assistant", "yanXyz AI sedang menyiapkan jawaban...");
  typing.querySelector(".bubble").classList.add("typing");

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: messages.slice(-20) })
    });
    const data = await response.json().catch(() => ({}));
    typing.remove();

    if (!response.ok) {
      messages.pop();
      addMessage("assistant", data.error || "Maaf, terjadi kesalahan. Coba lagi.");
      return;
    }

    messages.push({ role: "assistant", content: data.reply });
    addMessage("assistant", data.reply);
  } catch {
    typing.remove();
    messages.pop();
    addMessage("assistant", "Tidak dapat terhubung ke server. Periksa koneksi atau coba lagi.");
  } finally {
    busy = false;
    sendButton.disabled = false;
    promptInput.focus();
  }
}

form.addEventListener("submit", event => {
  event.preventDefault();
  sendMessage(promptInput.value);
});

document.querySelectorAll(".suggestion").forEach(button => {
  button.addEventListener("click", () => sendMessage(button.dataset.prompt || ""));
});

document.querySelector("#newChat").addEventListener("click", () => {
  messages = [];
  chatArea.innerHTML = "";
  chatArea.classList.add("hidden");
  welcome.classList.remove("hidden");
  promptInput.focus();
  document.querySelector("#sidebar").classList.remove("open");
});

document.querySelector("#clearHistory").addEventListener("click", () => {
  messages = [];
  chatArea.innerHTML = "";
  chatArea.classList.add("hidden");
  welcome.classList.remove("hidden");
  notify("Percakapan di layar telah dihapus.");
});

document.querySelector("#mobileMenu").addEventListener("click", () => {
  document.querySelector("#sidebar").classList.toggle("open");
});

fetch("/api/health")
  .then(response => response.json())
  .then(data => {
    statusText.textContent = data.configured ? "Layanan siap digunakan" : "Menunggu konfigurasi server";
    if (!data.configured) notify("Developer perlu mengatur AI di server terlebih dahulu.");
  })
  .catch(() => { statusText.textContent = "Server tidak terhubung"; });
