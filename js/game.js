// 1. Seleksi Simpul DOM Utama menggunakan ES6 const
const GRID_SIZE = 8;

const boardPlayerEl = document.querySelector('#board-player');
const boardBotEl = document.querySelector('#board-bot');
const playerHpEl = document.querySelector('#player-hp');
const botHpEl = document.querySelector('#bot-hp');
const turnStatusEl = document.querySelector('#turn-indicator');
const battleLogEl = document.querySelector('#battle-log');
const resultModalEl = document.querySelector('#result-modal');

// Konfigurasi Armada Kapal (Array of Objects ES6+)
const FLEET_CONFIG = [
    { name: 'Kapal Induk', size: 4 },
    { name: 'Kapal Penjelajah', size: 3 },
    { name: 'Kapal Perusak', size: 2 },
    { name: 'Kapal Selam', size: 2 }
];

// Fungsi Pembangkit Matriks Grid DOM Dinamis
const renderOceanGrid = (containerEl, owner) => {

// Game State
let state = {};

// Fungsi Membuat Matriks Kosong 8x8
const createEmptyMatrix = () =>
    Array.from(
        { length: GRID_SIZE },
        () => Array(GRID_SIZE).fill(null)
    );

// Fungsi Penempatan Kapal Secara Acak
const placeShipsRandomly = (matrix, boardEl, revealShips) => {

    FLEET_CONFIG.forEach(({ name, size }) => {

        let placed = false;

        while (!placed) {

            const isHorizontal = Math.random() < 0.5;

            const startRow = Math.floor(Math.random() * GRID_SIZE);
            const startCol = Math.floor(Math.random() * GRID_SIZE);

            const coords = [];

            for (let i = 0; i < size; i++) {

                const r = isHorizontal ? startRow : startRow + i;
                const c = isHorizontal ? startCol + i : startCol;

                if (
                    r < GRID_SIZE &&
                    c < GRID_SIZE &&
                    matrix[r][c] === null
                ) {
                    coords.push([r, c]);
                }
            }

            if (coords.length === size) {

                coords.forEach(([r, c]) => {

                    matrix[r][c] = {
                        shipName: name,
                        hit: false
                    };

                    if (revealShips) {

                        const targetCell = boardEl.querySelector(
                            `[data-row="${r}"][data-col="${c}"]`
                        );

                        const shipImg = document.createElement('img');

                        shipImg.src = 'assets/images/ship-player.png';
                        shipImg.alt = name;

                        targetCell.appendChild(shipImg);
                    }
                });

                placed = true;
            }
        }
    });
};

    // Gunakan DocumentFragment agar perubahan hanya melakukan 1x Layout Reflow
    const fragment = document.createDocumentFragment();

    for (let row = 0; row < GRID_SIZE; row++) {

        for (let col = 0; col < GRID_SIZE; col++) {

            const cell = document.createElement('div');

            cell.classList.add('cell');

            // Menyematkan metadata koordinat menggunakan dataset API
            cell.dataset.row = row;
            cell.dataset.col = col;
            cell.dataset.owner = owner;

            fragment.appendChild(cell);
        }
    }

    // Mengganti seluruh isi kontainer dalam satu operasi atomik
    containerEl.replaceChildren(fragment);
};

// Fungsi Menambahkan Log Pertempuran
const addBattleLog = (message) => {
    const li = document.createElement('li');
    const time = new Date().toLocaleTimeString('id-ID');

    // Menggunakan textContent untuk keamanan dari XSS
    li.textContent = `[${time}] ${message}`;

    battleLogEl.prepend(li);
};

// Fungsi Memperbarui Scoreboard
const updateScoreboard = () => {
    playerHpEl.textContent = state.playerHp;
    botHpEl.textContent = state.botHp;
};

// Fungsi Menampilkan Modal Hasil Pertandingan
const showGameOverModal = (isPlayerWin) => {
    state.isGameOver = true;

    const titleEl = document.querySelector('#modal-title');
    const msgEl = document.querySelector('#modal-message');

    titleEl.textContent = isPlayerWin
        ? 'SELAMAT! ARMADA ANDA MENANG!'
        : 'ARMADA ANDA TENGGELAM!';

    msgEl.textContent = isPlayerWin
        ? 'Seluruh armada Bot AI berhasil dihancurkan.'
        : 'Bot AI berhasil menghancurkan seluruh kapal Anda.';

    // Menampilkan modal dengan menghapus class hidden
    resultModalEl.classList.remove('hidden');
};

// Fungsi Efek Visual Serangan (HIT / MISS)
const renderAttackEffect = (cell, isHit) => {

// Giliran Serangan Kecerdasan Buatan (Bot AI)
const executeBotTurn = () => {

    if (state.isGameOver) return;

    const availableTargets = [];

    // Mencari petak yang belum pernah ditembak
    for (let r = 0; r < GRID_SIZE; r++) {

        for (let c = 0; c < GRID_SIZE; c++) {

            if (state.playerShots[r][c] === false) {
                availableTargets.push([r, c]);
            }
        }
    }

    // Memilih target secara acak
    const pick = availableTargets[
        Math.floor(Math.random() * availableTargets.length)
    ];

    state.playerShots[pick[0]][pick[1]] = true;

    const targetCell = boardPlayerEl.querySelector(
        `[data-row="${pick[0]}"][data-col="${pick[1]}"]`
    );

    const shipData = state.playerMatrix[pick[0]][pick[1]];

    if (shipData) {

        state.playerHp--;

        renderAttackEffect(targetCell, true);

        addBattleLog(
            `BOT MENEMBAK (${pick[0] + 1}, ${pick[1] + 1}) --> HIT! ${shipData.shipName} terkena!`
        );

    } else {

        renderAttackEffect(targetCell, false);

        addBattleLog(
            `BOT MENEMBAK (${pick[0] + 1}, ${pick[1] + 1}) --> Meleset ke laut.`
        );
    }

    updateScoreboard();

    if (state.playerHp <= 0) {
        showGameOverModal(false);
        return;
    }

    state.isPlayerTurn = true;

    turnStatusEl.textContent =
        'Giliran Anda: Klik Radar Musuh!';
};

    const effectImg = document.createElement('img');

    effectImg.src = isHit
        ? 'assets/images/explosion.png'
        : 'assets/images/splash.png';

    effectImg.alt = isHit ? 'Explosion' : 'Splash';

    cell.classList.add(isHit ? 'cell-hit' : 'cell-miss');

    cell.replaceChildren(effectImg);
};
