// DOM Elements
const ball1 = document.getElementById('ball-1');
const ball2 = document.getElementById('ball-2');
const world = document.getElementById('simulation-world');

const btnStart = document.getElementById('btn-start');
const btnReset = document.getElementById('btn-reset');

const inputM1 = document.getElementById('input-m1');
const inputV1 = document.getElementById('input-v1');
const inputM2 = document.getElementById('input-m2');
const inputV2 = document.getElementById('input-v2');

const valM1 = document.getElementById('val-m1');
const valV1 = document.getElementById('val-v1');
const valM2 = document.getElementById('val-m2');
const valV2 = document.getElementById('val-v2');

const txtP1 = document.getElementById('txt-p1');
const txtP2 = document.getElementById('txt-p2');
const txtPtot = document.getElementById('txt-ptot');
const txtKe1 = document.getElementById('txt-ke1');
const txtKe2 = document.getElementById('txt-ke2');
const txtKetot = document.getElementById('txt-ketot');

// State
let isRunning = false;
let animationId;
let dt = 0.016;

let b1 = { x: 0, v: 0, m: 0, r: 25 };
let b2 = { x: 0, v: 0, m: 0, r: 25 };

const metersToPixels = 30; // 1m = 30px

function init() {
    isRunning = false;
    btnStart.textContent = 'Start';
    
    b1.m = parseFloat(inputM1.value);
    b1.v = parseFloat(inputV1.value);
    b2.m = parseFloat(inputM2.value);
    b2.v = parseFloat(inputV2.value);

    valM1.textContent = b1.m.toFixed(1);
    valV1.textContent = b1.v.toFixed(1);
    valM2.textContent = b2.m.toFixed(1);
    valV2.textContent = b2.v.toFixed(1);

    // Initial positions
    const centerX = world.clientWidth / 2;
    b1.x = centerX - 150;
    b2.x = centerX + 150;

    updateDisplay();
}

function updateDisplay() {
    ball1.style.left = (b1.x - b1.r) + 'px';
    ball2.style.left = (b2.x - b2.r) + 'px';

    const p1 = b1.m * b1.v;
    const p2 = b2.m * b2.v;
    const ke1 = 0.5 * b1.m * b1.v * b1.v;
    const ke2 = 0.5 * b2.m * b2.v * b2.v;

    txtP1.textContent = p1.toFixed(2);
    txtP2.textContent = p2.toFixed(2);
    txtPtot.textContent = (p1 + p2).toFixed(2);
    txtKe1.textContent = ke1.toFixed(2);
    txtKe2.textContent = ke2.toFixed(2);
    txtKetot.textContent = (ke1 + ke2).toFixed(2);
}

function step() {
    if (!isRunning) return;

    // Move balls
    b1.x += b1.v * metersToPixels * dt;
    b2.x += b2.v * metersToPixels * dt;

    // Collision detection
    const distance = Math.abs(b1.x - b2.x);
    if (distance <= (b1.r + b2.r)) {
        // Elastic collision math
        const m1 = b1.m;
        const m2 = b2.m;
        const v1 = b1.v;
        const v2 = b2.v;

        const v1_final = ((m1 - m2) * v1 + 2 * m2 * v2) / (m1 + m2);
        const v2_final = ((m2 - m1) * v2 + 2 * m1 * v1) / (m1 + m2);

        b1.v = v1_final;
        b2.v = v2_final;

        // Resolve overlap
        const overlap = (b1.r + b2.r) - distance;
        const moveX = overlap / 2 + 1;
        if (b1.x < b2.x) {
            b1.x -= moveX;
            b2.x += moveX;
        } else {
            b1.x += moveX;
            b2.x -= moveX;
        }
    }

    // Boundary check
    const width = world.clientWidth;
    if (b1.x - b1.r < 0) { b1.x = b1.r; b1.v *= -1; }
    if (b1.x + b1.r > width) { b1.x = width - b1.r; b1.v *= -1; }
    if (b2.x - b2.r < 0) { b2.x = b2.r; b2.v *= -1; }
    if (b2.x + b2.r > width) { b2.x = width - b2.r; b2.v *= -1; }

    updateDisplay();
    animationId = requestAnimationFrame(step);
}

btnStart.addEventListener('click', () => {
    if (isRunning) {
        isRunning = false;
        btnStart.textContent = 'Resume';
        cancelAnimationFrame(animationId);
    } else {
        isRunning = true;
        btnStart.textContent = 'Pause';
        animationId = requestAnimationFrame(step);
    }
});

btnReset.addEventListener('click', () => {
    cancelAnimationFrame(animationId);
    init();
});

[inputM1, inputV1, inputM2, inputV2].forEach(input => {
    input.addEventListener('input', () => {
        if (!isRunning) init();
        else {
            // Update labels only during simulation if needed
            valM1.textContent = parseFloat(inputM1.value).toFixed(1);
            valV1.textContent = parseFloat(inputV1.value).toFixed(1);
            valM2.textContent = parseFloat(inputM2.value).toFixed(1);
            valV2.textContent = parseFloat(inputV2.value).toFixed(1);
        }
    });
});

window.addEventListener('resize', init);
init();
