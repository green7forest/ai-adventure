const adventures = {
  eldgar: {title:"Тінь над Ельдгаром",genre:"ТЕМНЕ ФЕНТЕЗІ · ТАЄМНИЦЯ",description:"Ельдгар — місто вузьких вулиць, старих родів і дзвонів, які іноді лунають без дзвонаря. Останнім часом люди зникають без сліду. Місцева влада мовчить, а мешканці бояться виходити після заходу сонця. Ти прибуваєш сюди саме тоді, коли місто починає втрачати останні залишки спокою.",meta:["Темне фентезі","Розслідування","Одна історія"],art:"art-eldgar-small"},
  ash: {title:"Корона попелу",genre:"ЕПІЧНЕ ФЕНТЕЗІ",description:"Король помер, спадкоємці зникли, а на кордонах збирається військо. Стародавня корона стала символом влади, за яку готові зраджувати й убивати. Тобі доведеться вирішити, кому можна довіряти у королівстві, що повільно перетворюється на попіл.",meta:["Епічне фентезі","Політичні інтриги","Одна історія"],art:"art-ash"},
  lighthouse: {title:"Порожній маяк",genre:"МІСТИЧНИЙ ДЕТЕКТИВ",description:"На скелястому острові знову засвітився маяк, закинутий багато років тому. Рибалки стверджують, що світло з'являється перед штормом, але доглядача там давно немає. Ти вирушаєш на острів, щоб з'ясувати, хто або що подає сигнал.",meta:["Містика","Розслідування","Одна історія"],art:"art-lighthouse"},
  north: {title:"За краєм півночі",genre:"ПРИГОДИ · ВИЖИВАННЯ",description:"Експедиція зникла за гірським хребтом, де навіть досвідчені провідники не наважуються зимувати. Ти отримуєш уривчасте повідомлення від одного з учасників і вирушаєш слідом. Попереду — холод, невідомі землі та вибір між метою і власним життям.",meta:["Пригоди","Виживання","Одна історія"],art:"art-north"}
};

const pages = [...document.querySelectorAll("[data-page]")];
const navItems = [...document.querySelectorAll("[data-nav]")];
const modal = document.getElementById("adventure-modal");
const toast = document.getElementById("toast");
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
}

function navigate(pageName) {
  pages.forEach(page => page.classList.toggle("active", page.dataset.page === pageName));
  document.querySelectorAll(".nav-item").forEach(item => item.classList.toggle("active", item.dataset.nav === pageName));
  window.scrollTo({top:0,behavior:"smooth"});
}

navItems.forEach(item => item.addEventListener("click", () => navigate(item.dataset.nav)));

document.querySelectorAll("[data-filter]").forEach(button => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    document.querySelectorAll("[data-filter]").forEach(chip => chip.classList.toggle("active", chip === button));
    let visible = 0;
    document.querySelectorAll(".adventure-card").forEach(card => {
      const show = filter === "all" || card.dataset.category.split(" ").includes(filter);
      card.hidden = !show;
      if (show) visible++;
    });
    document.getElementById("adventure-count").textContent = `${String(visible).padStart(2,"0")} історії`;
  });
});

function openAdventure(id) {
  const adventure = adventures[id];
  if (!adventure) return;
  document.getElementById("modal-title").textContent = adventure.title;
  document.getElementById("modal-genre").textContent = adventure.genre;
  document.getElementById("modal-description").textContent = adventure.description;
  document.getElementById("modal-meta").innerHTML = adventure.meta.map(item => `<span>${item}</span>`).join("");
  const art = document.getElementById("modal-art");
  art.className = "modal-art " + adventure.art;
  document.getElementById("modal-start").dataset.adventure = id;
  modal.hidden = false;
  document.body.style.overflow = "hidden";
}
document.querySelectorAll("[data-open-adventure]").forEach(button => button.addEventListener("click", () => openAdventure(button.dataset.openAdventure)));
function closeModal() { modal.hidden = true; document.body.style.overflow = ""; }
document.querySelector(".modal-close").addEventListener("click", closeModal);
modal.addEventListener("click", event => { if (event.target === modal) closeModal(); });
document.addEventListener("keydown", event => { if (event.key === "Escape" && !modal.hidden) closeModal(); });



const ATTRIBUTE_NAMES = ["STR", "DEX", "CON", "INT", "WIS", "CHA"];
const BASE_SCORE = 8;
const MAX_SCORE = 15;
const TOTAL_BUDGET = 65;
const BASE_TOTAL = BASE_SCORE * ATTRIBUTE_NAMES.length;
const BONUS_POINTS = TOTAL_BUDGET - BASE_TOTAL;
let selectedAdventureId = null;
let currentAttributes = Object.fromEntries(ATTRIBUTE_NAMES.map(key => [key, BASE_SCORE]));

function abilityModifier(score) { return Math.floor((Number(score) - 10) / 2); }
function formatModifier(value) { return value >= 0 ? "+" + value : String(value); }
function pointsSpent() { return ATTRIBUTE_NAMES.reduce((sum,key) => sum + currentAttributes[key] - BASE_SCORE,0); }
function setupCharacterForm() {
  const form = document.getElementById("character-form");
  if (!form || form.dataset.ready === "true") return;
  form.dataset.ready = "true";
  form.querySelectorAll(".attribute-step").forEach(button => {
    button.addEventListener("click", () => changeAttribute(button.dataset.stat, Number(button.dataset.change)));
  });
  form.addEventListener("submit", saveCharacter);
  updateAttributeForm();
}
function changeAttribute(key, delta) {
  const next = currentAttributes[key] + delta;
  if (next < BASE_SCORE || next > MAX_SCORE) return;
  if (delta > 0 && pointsSpent() >= BONUS_POINTS) return;
  currentAttributes[key] = next;
  updateAttributeForm();
}
function updateAttributeForm() {
  const spent = pointsSpent();
  const remaining = BONUS_POINTS - spent;
  ATTRIBUTE_NAMES.forEach(key => {
    document.getElementById("value-" + key).textContent = currentAttributes[key];
    document.querySelector('[data-modifier="' + key + '"]').textContent = formatModifier(abilityModifier(currentAttributes[key]));
    const minus = document.querySelector('[data-stat="' + key + '"][data-change="-1"]');
    const plus = document.querySelector('[data-stat="' + key + '"][data-change="1"]');
    minus.disabled = currentAttributes[key] <= BASE_SCORE;
    plus.disabled = currentAttributes[key] >= MAX_SCORE || remaining <= 0;
  });
  document.getElementById("points-counter").textContent = "Залишилось: " + remaining + " очок";
  document.getElementById("character-error").textContent = "";
}
function beginCharacterCreation(adventureId) {
  const adventure = adventures[adventureId];
  if (!adventure) return;
  selectedAdventureId = adventureId;
  currentAttributes = Object.fromEntries(ATTRIBUTE_NAMES.map(key => [key, BASE_SCORE]));
  document.getElementById("create-adventure-title").textContent = "Пригода: " + adventure.title;
  document.getElementById("hero-name").value = "";
  setupCharacterForm();
  updateAttributeForm();
  navigate("create-character");
}
function saveCharacter(event) {
  event.preventDefault();
  const name = document.getElementById("hero-name").value.trim();
  const error = document.getElementById("character-error");
  if (!name) { error.textContent = "Введи ім’я свого персонажа."; return; }
  const remaining = BONUS_POINTS - pointsSpent();
  if (remaining !== 0) { error.textContent = "Розподіли всі очки. Залишилося: " + remaining + "."; return; }
  const attributes = {...currentAttributes};
  const character = {
    adventureId: selectedAdventureId,
    adventureTitle: adventures[selectedAdventureId].title,
    name,
    attributes,
    modifiers: Object.fromEntries(ATTRIBUTE_NAMES.map(key => [key, abilityModifier(attributes[key])])),
    totalPoints: TOTAL_BUDGET,
    createdAt: new Date().toISOString()
  };
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem("ai_adventure_characters") || "{}"); } catch (_) {}
  saved[selectedAdventureId] = character;
  localStorage.setItem("ai_adventure_characters", JSON.stringify(saved));
  showToast("Персонажа " + name + " збережено.");
  navigate("character");
  renderSavedCharacter(character);
}
function renderSavedCharacter(character) {
  const page = document.getElementById("page-character");
  if (!page || !character) return;
  const placeholder = page.querySelector(".character-placeholder");
  if (placeholder) placeholder.hidden = true;
  let panel = document.getElementById("saved-character-panel");
  if (!panel) {
    panel = document.createElement("div");
    panel.id = "saved-character-panel";
    panel.className = "character-placeholder";
    page.appendChild(panel);
  }
  const stats = ATTRIBUTE_NAMES.map(key => '<span class="saved-stat"><strong>' + key + '</strong>' + character.attributes[key] + ' <small>(' + formatModifier(character.modifiers[key]) + ')</small></span>').join("");
  const safeName = String(character.name).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
  const safeTitle = String(character.adventureTitle).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
  panel.innerHTML = '<span class="card-kicker">ТВІЙ ПЕРСОНАЖ · ' + safeTitle + '</span><h2>' + safeName + '</h2><div class="saved-stats">' + stats + '</div><p>Героя збережено на цьому пристрої. Наступним етапом додамо початок самої пригоди.</p>';
}
function loadSavedCharacter() {
  try {
    const saved = JSON.parse(localStorage.getItem("ai_adventure_characters") || "{}");
    const latest = Object.values(saved).sort((a,b) => (b.createdAt || "").localeCompare(a.createdAt || ""))[0];
    if (latest) renderSavedCharacter(latest);
  } catch (_) {}
}
document.getElementById("modal-start").addEventListener("click", () => {
  const adventureId = document.getElementById("modal-start").dataset.adventure;
  closeModal();
  beginCharacterCreation(adventureId);
});
loadSavedCharacter();
