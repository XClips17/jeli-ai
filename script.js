
document.addEventListener("DOMContentLoaded", () => {
  const input = document.getElementById("chatInput");
  const send = document.getElementById("sendButton");
  const attach = document.getElementById("attachButton");

  send.addEventListener("click", async () => {
    const message = input.value.trim();

    if (!message) {
      input.focus();
      return;
    }

    send.disabled = true;
    send.textContent = "…";

    try {
      const response = await fetch("/.netlify/functions/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ message })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Permintaan gagal.");
      }

      alert("JELI AI:\n\n" + data.reply);

    } catch (error) {
      alert("Gagal menghubungi JELI AI:\n" + error.message);
    } finally {
      send.disabled = false;
      send.textContent = "↑";
    }
  });

  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      send.click();
    }
  });

  attach.addEventListener("click", () => {
    alert("Fitur upload file akan dibuat pada tahap berikutnya.");
  });

  document.querySelectorAll(".suggestions button").forEach(button => {
    button.addEventListener("click", () => {
      input.value = button.textContent.trim();
      input.focus();
    });
  });

  console.log("JELI AI Chat siap.");
});
