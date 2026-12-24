const categories = {
    Food:    ["🍕", [["Pizza", "Italy"], ["Honey", "Sweet"], ["Bread", "Oven"], ["Ice cream", "Cold"]]],
    Animals: ["🐘", [["Elephant", "Heavy"], ["Penguin", "Ice"], ["Camel", "Desert"], ["Owl", "Night"]]],
    Places:  ["🏖️", [["Airport", "Waiting"], ["Hospital", "White"], ["Beach", "Summer"], ["Library", "Quiet"]]],
    Jobs:    ["🚀", [["Pilot", "Sky"], ["Chef", "Knife"], ["Firefighter", "Red"], ["Teacher", "Board"]]],
    Objects: ["🔑", [["Umbrella", "Weather"], ["Clock", "Wall"], ["Key", "Metal"], ["Mirror", "Morning"]]],
};
const colors = ["#ff5d73","#3ddc97","#4cc9f0","#ffd166","#c77dff","#ff9f1c","#90be6d","#f78fb3","#8ecae6","#e9c46a","#80ffdb","#ffadad"];
const app = document.getElementById("app");
const random = (list) => list[Math.floor(Math.random() * list.length)];
let players = 4, game, alive;
const names = [];
const revealButton = document.getElementById("reveal");

// Player's chosen name, or "Player 1" if empty
const playerName = (p) => (names[p] || "").trim() || "Player " + (p + 1);
// Stops a typed name from being read as HTML
const safe = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;");

// Show some HTML with one button under it
function screen(html, label, action) {
    app.innerHTML = html + (label ? `<button class="wide">${label}</button>` : "");
    if (label) app.lastChild.onclick = action;
}

function home() {
    screen(`<p>One of you doesn't know the word.</p>
    <div class="count"><button>−</button><span>${players}</span><button>+</button></div><p>players</p>
    <div class="names">` + [...Array(players).keys()].map((p) =>
        `<input maxlength="12" placeholder="Player ${p + 1}" style="border-color:${colors[p]}">`).join("") + `</div>`,
        "Start game", newGame);
    const [minus, plus] = app.querySelectorAll(".count button");
    app.querySelectorAll("input").forEach((input, p) => {
        input.value = names[p] || "";
        input.oninput = () => names[p] = input.value;
    });
    revealButton.hidden = true;
    minus.onclick = () => { players = Math.max(3, players - 1); home(); };
    plus.onclick = () => { players = Math.min(12, players + 1); home(); };
}

function newGame() {
    const category = random(Object.keys(categories));
    const [icon, words] = categories[category];
    const [word, hint] = random(words);
    game = { category, icon, word, hint, imposter: Math.floor(Math.random() * players) };
    alive = [...Array(players).keys()];
    pass(0);
}

const name = (p) => `<span style="color:${colors[p]}">${safe(playerName(p))}</span>`;

function pass(p) {
    if (p === players) return talk();
    screen(`<h2>Pass to ${name(p)}</h2><button class="card"><i>🤫</i><b>Tap to peek</b></button>`);
    const card = app.querySelector(".card");
    card.onclick = () => {
        const spy = p === game.imposter;
        screen(`<h2>${name(p)}</h2><div class="card open ${spy ? "spy" : ""}">
      <i>${spy ? "🕵️" : game.icon}</i><span>${game.category}</span>
      <b>${spy ? "Imposter" : game.word}</b><span>${spy ? "Your hint: " + game.hint : "Don't say it out loud"}</span></div>`,
            "Hide card", () => pass(p + 1));
    };
}

function talk() {
    revealButton.hidden = false;
    screen(`<div class="card open"><i>💬</i><b>Give one hint each</b><span>${safe(playerName(random(alive)))} starts</span></div>`,
        "Vote now", vote);
}

function vote() {
    screen(`<h2>Who is the imposter?</h2><div class="grid">` +
        alive.map((p) => `<button data-p="${p}" style="background:${colors[p]}">${safe(playerName(p))}</button>`).join("") +
        `</div>`, "Imposter guessed the word", () => end(false));
    app.querySelectorAll("[data-p]").forEach((b) => b.onclick = () => remove(Number(b.dataset.p)));
}

function remove(p) {
    alive = alive.filter((x) => x !== p);
    if (p === game.imposter) return end(true);
    if (alive.length === 2) return end(false);
    screen(`<div class="card open"><i>😇</i><b>${name(p)}</b><span>was innocent</span></div>`, "Next round", talk);
}

function end(caught) {
    revealButton.hidden = true;
    screen(`<div class="card open ${caught ? "" : "spy"}"><i>${caught ? "🎉" : "😈"}</i>
    <b>${caught ? "Caught!" : "Imposter wins"}</b><span>Imposter: ${safe(playerName(game.imposter))}</span>
    <span>The word was ${game.word}</span></div>`, "Play again", home);
}

function reveal() {
    revealButton.hidden = true;
    screen(`<div class="card open spy"><i>🕵️</i><b>${safe(playerName(game.imposter))}</b>
    <span>was the imposter</span><span>The word was ${game.word}</span></div>`, "Back to menu", home);
}

revealButton.onclick = reveal;
home();