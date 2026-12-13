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
const TOTAL_BUDGET = 76;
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
\n
const gameStory = {
  opening: "Вечірній дощ повільно змиває пил із бруківки Ельдгара. Ти стоїш біля міської брами. Над дахами здіймається туман, а десь у глибині міста лунає дзвін. Один удар. Потім другий. Вартовий біля брами блідне й тихо промовляє: «Цього не може бути. Дзвіниця зачинена вже двадцять років». Він помічає тебе й робить крок назустріч.",
  choices: [
    {text:"Запитати вартового, що сталося з дзвіницею.",type:"talk",attribute:"CHA"},
    {text:"Уважно оглянути вартового та його реакцію.",type:"check",attribute:"WIS"},
    {text:"Не гаючи часу, пройти до міста.",type:"move"}
  ]
};
let gameCharacter = null;
let gameHistory = [];
function startAdventureGame(character) {
  gameCharacter = character;
  gameHistory = [{type:"dm",text:gameStory.opening}];
  renderGame();
  navigate("game");
}
function renderGame() {
  if (!gameCharacter) return;
  const mods = gameCharacter.modifiers || {};
  const con = Number(mods.CON || 0);
  const hpMax = 10 + con;
  const hp = Math.max(1, Number(gameCharacter.hp || hpMax));
  document.getElementById("game-character-bar").innerHTML =
    '<span class="game-hero-name">' + escapeGameText(gameCharacter.name) + '</span><span class="game-hp">HP <strong>' + hp + '/' + hpMax + '</strong></span><span class="game-level">РІВЕНЬ 1</span>';
  document.getElementById("story-log").innerHTML = gameHistory.map(item =>
    '<p class="story-message ' + item.type + '">' + escapeGameText(item.text) + '</p>'
  ).join("");
  document.getElementById("choice-list").innerHTML = gameStory.choices.map((choice,index) =>
    '<button class="choice-button" type="button" data-choice="' + index + '"><span>' + (index+1) + '.</span>' + choice.text + '</button>'
  ).join("");
  document.querySelectorAll("[data-choice]").forEach(button => button.addEventListener("click", () => chooseGameAction(Number(button.dataset.choice))));
  document.getElementById("story-log").scrollTop = document.getElementById("story-log").scrollHeight;
}
function escapeGameText(value) {
  return String(value).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
}
function showDiceCheck(attribute, successText, failureText) {
  const roll = Math.floor(Math.random()*20)+1;
  const modifier = Number(gameCharacter.modifiers[attribute] || 0);
  const total = roll + modifier;
  const success = total >= 12;
  const critical = roll === 20 ? "Критичний успіх!" : roll === 1 ? "Критична невдача!" : success ? "Успіх" : "Невдача";
  const result = document.getElementById("dice-result");
  result.hidden = false;
  result.innerHTML = '<div class="dice-cube">🎲 ' + roll + '</div><div class="dice-total">Кидок ' + roll + ' ' + (modifier >= 0 ? "+ " : "− ") + Math.abs(modifier) + ' = <strong>' + total + '</strong></div><div class="dice-detail">Перевірка: ' + attribute + ' · Складність: 12</div><div class="dice-verdict">' + critical + '</div>';
  return roll === 20 || (roll !== 1 && success) ? successText : failureText;
}
function chooseGameAction(index) {
  const choice = gameStory.choices[index];
  if (!choice) return;
  document.getElementById("dice-result").hidden = true;
  gameHistory.push({type:"player",text:choice.text});
  let response = "";
  if (choice.type === "check") {
    response = showDiceCheck(choice.attribute,
      "Ти помічаєш, що вартовий не просто наляканий — він упізнав звук. Його рука тремтить, а погляд постійно повертається до темної вулиці за брамою.",
      "Вартовий відводить очі й ховає руки під плащ. Зрозуміти причину його страху не вдається, але одне очевидно: він не хоче говорити про дзвін.");
  } else if (choice.type === "talk") {
    response = "«Двадцять років тому дзвонар зник тієї самої ночі, коли востаннє лунав цей дзвін», — відповідає вартовий. «А тепер він знову кличе когось». Чоловік озирається на місто. «Якщо шукаєш відповіді, почни зі старої площі. Але не йди туди сам після темряви».";
  } else {
    response = "Ти проходиш крізь браму. Вартовий не намагається тебе зупинити, лише кидає навздогін: «Якщо почуєш третій удар — не озирайся». Попереду розходяться три вузькі вулиці, а над містом нависає тиша.";
  }
  gameHistory.push({type:"dm",text:response});
  gameStory.choices = [
    {text:"Попросити вартового розповісти більше про зниклого дзвонаря.",type:"talk",attribute:"CHA"},
    {text:"Спробувати знайти стару площу самостійно.",type:"check",attribute:"INT"},
    {text:"Запитати, де можна знайти нічліг і допомогу.",type:"talk",attribute:"CHA"}
  ];
  renderGame();
  document.getElementById("dice-result").hidden = false;
}
document.getElementById("custom-action-form").addEventListener("submit", event => {
  event.preventDefault();
  const input = document.getElementById("custom-action");
  const action = input.value.trim();
  if (!action || !gameCharacter) return;
  gameHistory.push({type:"player",text:action});
  gameHistory.push({type:"dm",text:"Ти вирішуєш діяти на власний розсуд. Вартовий уважно стежить за твоїми рухами. У цьому демонстраційному режимі Майстер ще не може самостійно оцінити довільну дію — для цього ми підключимо AI на наступному етапі. А поки можеш обрати одну із запропонованих дій."});
  input.value = "";
  renderGame();
});
