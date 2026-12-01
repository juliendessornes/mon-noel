const participantForm = document.querySelector("#participant-form");
const participantInput = document.querySelector("#participant-name");
const participantsList = document.querySelector("#participants-list");
const participantCount = document.querySelector("#participant-count");
const drawButton = document.querySelector("#draw-button");
const resetButton = document.querySelector("#reset-button");
const personSelect = document.querySelector("#person-select");
const revealButton = document.querySelector("#reveal-button");
const revealCard = document.querySelector("#reveal-card");
const revealedName = document.querySelector("#revealed-name");
const hideReveal = document.querySelector("#hide-reveal");
const emptyState = document.querySelector("#empty-state");
const drawState = document.querySelector("#draw-state");
const toast = document.querySelector("#toast");
const installButton = document.querySelector("#install-button");
const downloadLink = document.querySelector("#download-link");
const shareNativeButton = document.querySelector("#share-native");
const shareFacebookLink = document.querySelector("#share-facebook");
const shareWhatsappLink = document.querySelector("#share-whatsapp");
const shareEmailLink = document.querySelector("#share-email");
const copyShareLinkButton = document.querySelector("#copy-share-link");
let installPrompt = null;
const appUrl = new URL("./", window.location.href).href;
const shareMessage = "Joyeux Noël ! Découvrez le compte à rebours et le Secret Santa :";

let participants = JSON.parse(localStorage.getItem("xmas-participants") || "[]");
let draw = JSON.parse(localStorage.getItem("xmas-draw") || "{}");

function saveState() {
  localStorage.setItem("xmas-participants", JSON.stringify(participants));
  localStorage.setItem("xmas-draw", JSON.stringify(draw));
}

function showToast(message, duration = 2200) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("show"), duration);
}

function showSection(name) {
  document.querySelectorAll(".section").forEach(section => {
    section.classList.toggle("active", section.id === name);
  });
  document.querySelectorAll(".nav-link").forEach(link => {
    link.classList.toggle("active", link.dataset.section === name);
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll("[data-section]").forEach(element => {
  element.addEventListener("click", () => showSection(element.dataset.section));
});

document.querySelector("#open-santa").addEventListener("click", () => showSection("secret-santa"));
document.querySelector("#back-home").addEventListener("click", () => showSection("accueil"));

participantForm.addEventListener("submit", event => {
  event.preventDefault();
  const name = participantInput.value.trim();
  if (!name) return;
  if (participants.some(participant => participant.toLowerCase() === name.toLowerCase())) {
    showToast("Ce participant est déjà dans la liste.");
    return;
  }
  participants.push(name);
  participantInput.value = "";
  draw = {};
  saveState();
  render();
});

function render() {
  participantsList.innerHTML = "";
  participants.forEach((name, index) => {
    const row = document.createElement("div");
    row.className = "participant";
    row.innerHTML = `
      <span class="participant-avatar">${escapeHtml(name.charAt(0).toUpperCase())}</span>
      <span class="participant-name">${escapeHtml(name)}</span>
      <button class="remove-person" type="button" aria-label="Retirer ${escapeHtml(name)}">×</button>
    `;
    row.querySelector("button").addEventListener("click", () => {
      participants.splice(index, 1);
      draw = {};
      saveState();
      render();
    });
    participantsList.appendChild(row);
  });

  participantCount.textContent = participants.length
    ? `${participants.length} participant${participants.length > 1 ? "s" : ""}`
    : "Aucun participant pour le moment";

  personSelect.innerHTML = '<option value="">Sélectionnez votre prénom</option>';
  participants.forEach(name => {
    const option = document.createElement("option");
    option.value = name;
    option.textContent = name;
    personSelect.appendChild(option);
  });

  const hasDraw = Object.keys(draw).length === participants.length && participants.length > 0;
  emptyState.hidden = hasDraw;
  drawState.hidden = !hasDraw;
  revealCard.hidden = true;
}

function escapeHtml(value) {
  const element = document.createElement("span");
  element.textContent = value;
  return element.innerHTML;
}

function createDerangement(names) {
  if (names.length < 3) return null;
  const shuffled = [...names];

  for (let attempt = 0; attempt < 1000; attempt++) {
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    if (names.every((name, index) => name !== shuffled[index])) {
      return names.reduce((result, name, index) => {
        result[name] = shuffled[index];
        return result;
      }, {});
    }
  }
  return null;
}

drawButton.addEventListener("click", () => {
  if (participants.length < 3) {
    showToast("Ajoutez au moins 3 participants.");
    return;
  }
  const result = createDerangement(participants);
  if (!result) {
    showToast("Impossible de préparer le tirage.");
    return;
  }
  draw = result;
  saveState();
  render();
  showToast("Le tirage est prêt !");
});

revealButton.addEventListener("click", () => {
  if (!personSelect.value) {
    showToast("Choisissez votre prénom.");
    return;
  }
  revealedName.textContent = draw[personSelect.value];
  revealCard.hidden = false;
});

hideReveal.addEventListener("click", () => {
  revealCard.hidden = true;
  personSelect.value = "";
});

resetButton.addEventListener("click", () => {
  participants = [];
  draw = {};
  saveState();
  render();
  showToast("Liste remise à zéro.");
});

function updateCountdown() {
  const now = new Date();
  let christmas = new Date(now.getFullYear(), 11, 25, 0, 0, 0);
  if (now >= christmas) christmas = new Date(now.getFullYear() + 1, 11, 25, 0, 0, 0);

  const difference = christmas - now;
  const days = Math.floor(difference / 86400000);
  const hours = Math.floor((difference / 3600000) % 24);
  const minutes = Math.floor((difference / 60000) % 60);
  const seconds = Math.floor((difference / 1000) % 60);

  document.querySelector("#days").textContent = String(days).padStart(3, "0");
  document.querySelector("#hours").textContent = String(hours).padStart(2, "0");
  document.querySelector("#minutes").textContent = String(minutes).padStart(2, "0");
  document.querySelector("#seconds").textContent = String(seconds).padStart(2, "0");
  document.querySelector("#next-christmas").textContent =
    `25 décembre ${christmas.getFullYear()}`;
}

render();
updateCountdown();
window.setInterval(updateCountdown, 1000);

shareFacebookLink.href = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(appUrl)}`;
shareWhatsappLink.href = `https://wa.me/?text=${encodeURIComponent(`${shareMessage} ${appUrl}`)}`;
shareEmailLink.href = `mailto:?subject=${encodeURIComponent("Mon Noël — Secret Santa")}&body=${encodeURIComponent(`${shareMessage}\n${appUrl}`)}`;

shareNativeButton.addEventListener("click", async () => {
  if (!navigator.share) {
    await copyAppLink();
    return;
  }
  try {
    await navigator.share({
      title: "Mon Noël — Secret Santa",
      text: shareMessage,
      url: appUrl
    });
  } catch (error) {
    if (error.name !== "AbortError") {
      showToast("Le partage n’a pas pu être ouvert.");
    }
  }
});

copyShareLinkButton.addEventListener("click", copyAppLink);

async function copyAppLink() {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(appUrl);
    } else {
      copyWithLegacyClipboard(appUrl);
    }
    showToast("Lien de l’application copié !");
  } catch {
    showToast("Copie impossible dans ce navigateur. Utilisez un bouton de partage.");
  }
}

function copyWithLegacyClipboard(value) {
  const field = document.createElement("textarea");
  field.value = value;
  field.setAttribute("readonly", "");
  field.style.position = "fixed";
  field.style.opacity = "0";
  document.body.appendChild(field);
  field.select();
  const copied = document.execCommand("copy");
  field.remove();
  if (!copied) throw new Error("Clipboard access was denied.");
}

fetch(downloadLink.href, { method: "HEAD" })
  .then(response => {
    if (!response.ok) downloadLink.hidden = true;
  })
  .catch(() => {
    downloadLink.hidden = true;
  });

window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  installPrompt = event;
  installButton.hidden = false;
});

installButton.addEventListener("click", async () => {
  if (!installPrompt) {
    const isAndroid = /Android/i.test(navigator.userAgent);
    const isIPad = navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
    const isAppleMobile = /iPhone|iPad|iPod/i.test(navigator.userAgent) || isIPad;
    showToast(
      isAndroid
        ? "Dans Chrome, ouvrez ⋮ puis « Installer l’application ». Une adresse HTTPS est nécessaire."
        : isAppleMobile
          ? "Dans Safari, touchez Partager puis « Sur l’écran d’accueil ». Une adresse HTTPS est nécessaire."
        : "Dans le menu du navigateur, choisissez « Installer l’application ».",
      5000
    );
    return;
  }
  installPrompt.prompt();
  await installPrompt.userChoice;
  installPrompt = null;
  installButton.hidden = true;
});

window.addEventListener("appinstalled", () => {
  installButton.hidden = true;
  showToast("Mon Noël est installé !");
});

if ("serviceWorker" in navigator && window.isSecureContext) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js")
      .catch(error => console.error("Impossible d’activer le mode hors ligne :", error));
  });
}
