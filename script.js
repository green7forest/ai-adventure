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
document.getElementById("modal-start").addEventListener("click", () => {
  const title = adventures[document.getElementById("modal-start").dataset.adventure]?.title;
  closeModal();
  showToast(title + " — підготовка пригоди буде додана наступним етапом.");
});
