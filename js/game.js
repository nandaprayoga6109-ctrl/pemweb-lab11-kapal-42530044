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

// Fungsi Pembangkit Grid DOM Dinamis
const renderOceanGrid = (containerEl, owner) => {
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

// Menampilkan grid pada kedua board
renderOceanGrid(boardPlayerEl, 'player');
renderOceanGrid(boardBotEl, 'bot');
