let divBingoCard = document.getElementById("divBingoCard");
let txtInput = document.getElementById("txtInput");
let pcardCount = document.getElementById("pCount");
let pdrawBall = document.getElementById("pdrawBall");
let pBallCount = document.getElementById("pBallCount");
let ballHistory = document.getElementById("ballHistory");
let btnSound = document.getElementById("btnSound");
let btnAutoDraw = document.getElementById("btnAutoDraw");
let winnerModal = document.getElementById("winnerModal");
let confettiContainer = document.getElementById("confettiContainer");
let winnerNameDisplay = document.getElementById("winnerNameDisplay");
let winnerLineDisplay = document.getElementById("winnerLineDisplay");
let winnerCardRef = document.getElementById("winnerCardRef");

let counter = 0;
let card;
let ballDraw = new BallDraw();
let cardMatrixTotal = [];
let cardMatrix;
let BingoWinner = false;
let winnerHandled = false;
let lastWinnerInfo = null;
let playerNames = {};
let autoDrawInterval = null;

// ===== WEB AUDIO API =====
let audioCtx = null;
let musicInterval = null;
let musicGain = null;
let isMuted = false;

function getAudioContext() {
    if (!audioCtx) {
        audioCtx = new(window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    return audioCtx;
}

function playTone(freq, duration, type, volume) {
    if (isMuted) return;
    try {
        var ctx = getAudioContext();
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = type || 'sine';
        gain.gain.setValueAtTime(volume || 0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + duration);
    } catch (e) { /* fallback */ }
}

function playClickSound() {
    playTone(800, 0.05, 'sine', 0.1);
}

function playDrawSound() {
    if (isMuted) return;
    try {
        var ctx = getAudioContext();
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = 'triangle';
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
        osc.frequency.setValueAtTime(400, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(900, ctx.currentTime + 0.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.25);
    } catch (e) { /* fallback */ }
}

function playBingoSound() {
    if (isMuted) return;
    var notes = [523, 659, 784, 1047];
    notes.forEach(function(n, i) {
        setTimeout(function() {
            playTone(n, 0.4, 'sine', 0.2);
        }, i * 200);
    });
}

function startBackgroundMusic() {
    if (isMuted || musicInterval) return;
    try {
        var ctx = getAudioContext();
        musicGain = ctx.createGain();
        musicGain.gain.setValueAtTime(0.04, ctx.currentTime);
        musicGain.connect(ctx.destination);

        var melody = [262, 294, 330, 392, 440, 523, 440, 392, 330, 294, 262, 294, 330, 392, 330, 294];
        var noteDuration = 0.2;
        var step = 0;

        musicInterval = setInterval(function() {
            if (isMuted || !musicGain) return;
            try {
                var osc = ctx.createOscillator();
                var g = ctx.createGain();
                osc.type = 'sine';
                var freq = melody[step % melody.length];
                osc.frequency.setValueAtTime(freq, ctx.currentTime);
                g.gain.setValueAtTime(0.04, ctx.currentTime);
                g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + noteDuration * 0.9);
                osc.connect(g);
                g.connect(musicGain);
                osc.start(ctx.currentTime);
                osc.stop(ctx.currentTime + noteDuration);
                step++;
            } catch (e) { /* fallback */ }
        }, noteDuration * 1000);
    } catch (e) { /* fallback */ }
}

function stopBackgroundMusic() {
    if (musicInterval) {
        clearInterval(musicInterval);
        musicInterval = null;
    }
    musicGain = null;
}

function toggleSound() {
    isMuted = !isMuted;
    btnSound.textContent = isMuted ? '🔇' : '🔊';
    if (isMuted) {
        stopBackgroundMusic();
    } else {
        playClickSound();
    }
}

// ===== VOZ =====
function speakBall(letter, number) {
    if (isMuted || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    var msg = new SpeechSynthesisUtterance(letter + " " + number);
    msg.lang = "es-ES";
    msg.rate = 0.85;
    var voices = window.speechSynthesis.getVoices();
    var spanish = voices.find(function(v) { return v.lang.startsWith("es"); });
    if (spanish) msg.voice = spanish;
    window.speechSynthesis.speak(msg);
}

// ===== PLAYER NAMES =====
function savePlayerName(idx) {
    playClickSound();
    let input = document.getElementById("name-" + idx);
    let display = document.getElementById("display-" + idx);
    let name = input.value.trim();
    if (name == "") {
        alert("Ingrese un nombre");
        input.focus();
        return;
    }
    playerNames[idx] = name;
    input.style.display = "none";
    display.textContent = "✅ " + name;
}

// ===== GAME LOGIC =====
function draw() {
    playClickSound();
    if (txtInput.value == "") {
        alert("¡Ingrese el valor en el campo!");
    } else {
        if (isNaN(txtInput.value)) {
            alert("Enter numbers only!");
            txtInput.value = null;
        } else {
            for (var i = 0; i < txtInput.value; i++) {
                card = new BingoCard();
                card.generateMatrix();
                divBingoCard.innerHTML += card.drawCard(counter);
                counter++;
                cardMatrix = card.matrix;
                cardMatrixTotal.push(cardMatrix);
            }
            txtInput.value = null;
        }
    }
    pcardCount.innerHTML = "📋 No. de cartones: " + counter;
}

function drawBall() {
    if (ballDraw.ballDrawnNumber.length >= 75) {
        alert("Ya se sortearon todas las bolas. Reinicia el juego.");
        stopAutoDraw();
        return;
    }

    if (ballDraw.ballDrawnNumber.length === 0) {
        startBackgroundMusic();
    }

    let success = ballDraw.drawBall();
    if (!success) return;

    playClickSound();
    playDrawSound();

    let lastIdx = ballDraw.ballDrawnNumber.length - 1;
    let letter = ballDraw.ballDrawnLetter[lastIdx];
    let number = ballDraw.ballDrawnNumber[lastIdx];

    pdrawBall.innerHTML = "🎲 " + letter + " - " + number;
    speakBall(letter, number);

    let historyItem = document.createElement("span");
    historyItem.className = "ball-item";
    historyItem.textContent = letter + number;
    ballHistory.appendChild(historyItem);
    ballHistory.scrollTop = ballHistory.scrollHeight;

    let remaining = 75 - ballDraw.ballDrawnNumber.length;
    pBallCount.innerHTML = "📦 Bolsa: " + remaining;

    BingoWinner = false;
    lastWinnerInfo = null;

    for (var i = 0; i < cardMatrixTotal.length; i++) {
        for (var j = 0; j < cardMatrixTotal[i].length; j++) {
            for (var k = 0; k < cardMatrixTotal[i][j].length; k++) {
                if (cardMatrixTotal[i][j][k] == number) {
                    let cell = document.getElementById("c" + i + "-" + j + "-" + k);
                    if (cell) cell.style.background = "#c9a84c";
                    checkBingoWinner(i);
                }
            }
        }
    }

    if (BingoWinner == true && !winnerHandled) {
        showWinnerCard();
    }
}

function showWinnerCard() {
    stopBackgroundMusic();
    stopAutoDraw();
    playBingoSound();

    if (!lastWinnerInfo) return;

    let cardIdx = lastWinnerInfo.cardIdx;
    let name = playerNames[cardIdx] || "Jugador #" + (cardIdx + 1);
    let lineType = lastWinnerInfo.type;
    var letters = ["B", "I", "N", "G", "O"];

    var lineText = "";
    switch (lineType) {
        case "horizontal":
            lineText = "Línea horizontal completada (fila " + (lastWinnerInfo.index + 1) + ")";
            break;
        case "vertical":
            lineText = "Línea vertical completada (columna " + letters[lastWinnerInfo.index] + ")";
            break;
        case "diagonal":
            lineText = "Línea diagonal completada";
            break;
    }

    winnerNameDisplay.textContent = "🎉 " + name + " 🎉";
    winnerLineDisplay.textContent = "Ganó con: " + lineText;
    winnerCardRef.textContent = "Cartón #" + (cardIdx + 1);
    winnerHandled = true;

    showWinnerModal();
}

function showWinnerModal() {
    createConfetti();
    winnerModal.style.display = "flex";
    requestAnimationFrame(function() {
        winnerModal.classList.add("visible");
    });
}

function hideWinnerModal() {
    winnerModal.classList.remove("visible");
    winnerModal.style.display = "none";
    clearConfetti();
}

function continuePlaying() {
    hideWinnerModal();
}

function clearCards() {
    playClickSound();
    var confirmation = confirm("¿Quieres borrar/restablecer el juego?");
    if (confirmation == true) {
        stopAutoDraw();
        stopBackgroundMusic();
        window.location.reload();
    }
}

function restartGame() {
    hideWinnerModal();
    stopAutoDraw();
    stopBackgroundMusic();
    window.location.reload();
}

function createConfetti() {
    clearConfetti();
    var colors = ["#c9a84c", "#0a1f3f", "#e74c3c", "#2ecc71", "#3498db", "#f39c12", "#9b59b6", "#e67e22", "#1abc9c"];
    for (var i = 0; i < 60; i++) {
        var piece = document.createElement("div");
        piece.className = "confetti-piece";
        piece.style.left = Math.random() * 100 + "%";
        piece.style.background = colors[Math.floor(Math.random() * colors.length)];
        piece.style.width = (6 + Math.random() * 8) + "px";
        piece.style.height = (6 + Math.random() * 8) + "px";
        piece.style.animationDuration = (2 + Math.random() * 2) + "s";
        piece.style.animationDelay = (Math.random() * 2) + "s";
        piece.style.borderRadius = Math.random() > 0.5 ? "50%" : "2px";
        confettiContainer.appendChild(piece);
    }
}

function clearConfetti() {
    confettiContainer.innerHTML = "";
}

// ===== AUTO DRAW =====
function startAutoDraw() {
    if (autoDrawInterval) return;
    if (ballDraw.ballDrawnNumber.length >= 75) {
        alert("Ya se sortearon todas las bolas");
        return;
    }

    autoDrawInterval = setInterval(function() {
        drawBall();
        if (ballDraw.ballDrawnNumber.length >= 75 || (BingoWinner && winnerHandled)) {
            stopAutoDraw();
        }
    }, 3000);

    btnAutoDraw.textContent = "⏸ Pausar";
    btnAutoDraw.className = "btn-pause";

    drawBall();
}

function stopAutoDraw() {
    if (autoDrawInterval) {
        clearInterval(autoDrawInterval);
        autoDrawInterval = null;
    }
    btnAutoDraw.textContent = "▶ Auto";
    btnAutoDraw.className = "";
}

function toggleAutoDraw() {
    playClickSound();
    if (autoDrawInterval) {
        stopAutoDraw();
    } else {
        startAutoDraw();
    }
}

// ===== WINNER CHECK =====
function checkBingoWinner(cardIdx) {
    if (cardIdx === undefined) {
        for (var c = 0; c < cardMatrixTotal.length; c++) {
            checkCardWinner(c);
        }
    } else {
        checkCardWinner(cardIdx);
    }
}

function checkCardWinner(c) {
    if (BingoWinner) return;

    var letters = ["B", "I", "N", "G", "O"];

    function getCell(col, row) {
        return document.getElementById("c" + c + "-" + col + "-" + row);
    }

    function isMarked(col, row) {
        if (col == 2 && row == 2) return true;
        let cell = getCell(col, row);
        return cell && (cell.style.background == "red" || cell.style.background == "#c9a84c" || cell.style.background == "rgb(201, 168, 76)" || cell.style.background == "yellow");
    }

    function markLine(cells) {
        for (var idx = 0; idx < cells.length; idx++) {
            let cell = getCell(cells[idx][0], cells[idx][1]);
            if (cell) cell.style.background = "yellow";
        }
    }

    for (var col = 0; col < 5; col++) {
        if (isMarked(col, 0) && isMarked(col, 1) && isMarked(col, 2) && isMarked(col, 3) && isMarked(col, 4)) {
            markLine([[col, 0], [col, 1], [col, 2], [col, 3], [col, 4]]);
            lastWinnerInfo = { cardIdx: c, type: "vertical", index: col };
            BingoWinner = true;
            return;
        }
    }

    for (var row = 0; row < 5; row++) {
        if (isMarked(0, row) && isMarked(1, row) && isMarked(2, row) && isMarked(3, row) && isMarked(4, row)) {
            markLine([[0, row], [1, row], [2, row], [3, row], [4, row]]);
            lastWinnerInfo = { cardIdx: c, type: "horizontal", index: row };
            BingoWinner = true;
            return;
        }
    }

    if (isMarked(0, 0) && isMarked(1, 1) && isMarked(2, 2) && isMarked(3, 3) && isMarked(4, 4)) {
        markLine([[0, 0], [1, 1], [2, 2], [3, 3], [4, 4]]);
        lastWinnerInfo = { cardIdx: c, type: "diagonal", index: 0 };
        BingoWinner = true;
        return;
    }

    if (isMarked(0, 4) && isMarked(1, 3) && isMarked(2, 2) && isMarked(3, 1) && isMarked(4, 0)) {
        markLine([[0, 4], [1, 3], [2, 2], [3, 1], [4, 0]]);
        lastWinnerInfo = { cardIdx: c, type: "diagonal", index: 1 };
        BingoWinner = true;
        return;
    }
}
