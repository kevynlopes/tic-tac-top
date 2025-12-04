import "./style.css";
import { io } from "socket.io-client";
const socket = io("http://localhost:3001");
let connectedUsers = [];

socket.on("connect", () => {
  console.log("Connected", socket.id);
});

socket.on("usersUpdated", (callback) => {
  connectedUsers = callback;
  document.getElementById("userList").innerHTML = connectedUsers
    .map(
      (userId) =>
        `<p style="color: #fff;">${userId}${
          userId == socket.id ? " <span style='color: #ff0;'>(Eu)</span>" : ""
        }</p>`
    )
    .join("");
});

document.querySelector("#app").innerHTML = `
  <div class="container">
    <div id="userList"></div>
    <h1>Jogo da velha</h1>

    <div class="winner-container"></div>

    <div class="area">
      <div data-item="a1" class="item b r"></div>
      <div data-item="a2" class="item b r"></div>
      <div data-item="a3" class="item b"></div>

      <div data-item="b1" class="item b r"></div>
      <div data-item="b2" class="item b r"></div>
      <div data-item="b3" class="item b"></div>

      <div data-item="c1" class="item r"></div>
      <div data-item="c2" class="item r"></div>
      <div data-item="c3" class="item"></div>
    </div>

    <div class="info">
      <div class="infoitem">
        <div class="infotitulo">A vez é:</div>
        <div class="infocorpo turn">--</div>
      </div>
      <div class="infoitem">
        <div class="infotitulo">Vencedor:</div>
        <div class="infocorpo resultado">--</div>
      </div>
    </div>

    <button class="reset">Resetar</button>
  </div>
`;

// Initial Data
let square = {
  a1: "",
  a2: "",
  a3: "",
  b1: "",
  b2: "",
  b3: "",
  c1: "",
  c2: "",
  c3: "",
};

let combinations = [
  ["a1", "a2", "a3"],
  ["b1", "b2", "b3"],
  ["c1", "c2", "c3"],
  ["a1", "b1", "c1"],
  ["a2", "b2", "c2"],
  ["a3", "b3", "c3"],
  ["a1", "b2", "c3"],
  ["a3", "b2", "c1"],
];

let player = "";
let warning = "";
let playing = false;
reset();

// Events
document.querySelector(".reset").addEventListener("click", reset);
document.querySelectorAll(".item").forEach((item) => {
  item.addEventListener("click", (event) => {
    let value = event.target.getAttribute("data-item");
    let item = document.querySelector(`div[data-item=${value}]`);

    if (warning != "") {
      return;
    }

    if (item.innerHTML == "") {
      square[value] = player;
      item.innerHTML = player;
      verifyWinner();
      toggleTurn();
    }
  });
});

// Functions

function reset() {
  warning = "";

  for (let item in square) {
    square[item] = "";
  }

  let random = Math.floor(Math.random() * 2);
  player = random == 0 ? "x" : "o";
  renderInfo();
  renderSquare();
}

function renderInfo() {
  document.querySelector(".turn").innerHTML = player;
  document.querySelector(".resultado").innerHTML = warning;
}

function renderSquare() {
  for (let i in square) {
    let item = document.querySelector(`div[data-item=${i}]`);
    item.innerHTML = square[i];
  }
}

function toggleTurn() {
  player = player == "x" ? "o" : "x";
  renderInfo();
}

function verifyWinner() {
  for (
    let combinationIndex = 0;
    combinationIndex < combinations.length;
    combinationIndex++
  ) {
    const combination = combinations[combinationIndex];

    if (
      square[combination[0]] != "" &&
      square[combination[0]] == square[combination[1]] &&
      square[combination[1]] == square[combination[2]]
    ) {
      warning = player;
      let winner = document.querySelector(".winner-container");
      winner.innerHTML = `<h2>O Jogador ${warning.toUpperCase()} Venceu o jogo.</h2>`;
      winner.style.display = "flex";

      setTimeout(() => {
        winner.style.display = "none";
        reset();
      }, 3000);
    }
  }
}
