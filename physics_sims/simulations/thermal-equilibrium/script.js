const canvas = document.getElementById('simulation-canvas');
const ctx = canvas.getContext('2d');

const btnStart = document.getElementById('btn-start');
const btnReset = document.getElementById('btn-reset');

const selectMetal = document.getElementById('select-metal');
const inputMMetal = document.getElementById('input-m-metal');
const inputTMetal = document.getElementById('input-t-metal');
const inputMWater = document.getElementById('input-m-water');
const inputTWater = document.getElementById('input-t-water');

const valMMetal = document.getElementById('val-m-metal');
const valTMetal = document.getElementById('val-t-metal');
const valMWater = document.getElementById('val-m-water');
const valTWater = document.getElementById('val-t-water');

const txtTMetalInit = document.getElementById('txt-t-metal-init');
const txtTWaterInit = document.getElementById('txt-t-water-init');
const txtTFinal1 = document.getElementById('txt-t-final-1');
const txtTFinal2 = document.getElementById('txt-t-final-2');
const txtQMetal = document.getElementById('txt-q-metal');
const txtQWater = document.getElementById('txt-q-water');
const txtTEq = document.getElementById('txt-t-eq');

// Physics constants
const C_WATER = 4186;
const METALS = {
    lead: { c: 128, color: '#475569' },
    silver: { c: 233, color: '#cbd5e1' },
    steel: { c: 466, color: '#94a3b8' },
    aluminum: { c: 900, color: '#e2e8f0' }
};

// State
let isRunning = false;
let isEquilibrating = false;
let animationId;
let blockY = 50;
let blockTargetY = 320;
let time = 0;

let metalProps = METALS.steel;
let mMetal, tMetal, mWater, tWater, tEq;
let currentTMetal, currentTWater;

function init() {
    isRunning = false;
    isEquilibrating = false;
    btnStart.disabled = false;
    btnStart.textContent = 'Drop Metal Block';
    
    metalProps = METALS[selectMetal.value];
    mMetal = parseFloat(inputMMetal.value);
    tMetal = parseFloat(inputTMetal.value);
    mWater = parseFloat(inputMWater.value);
    tWater = parseFloat(inputTWater.value);

    valMMetal.textContent = mMetal.toFixed(1);
    valTMetal.textContent = tMetal.toFixed(0);
    valMWater.textContent = mWater.toFixed(1);
    valTWater.textContent = tWater.toFixed(0);

    // Calculate Equilibrium Temperature
    const m1c1 = mMetal * metalProps.c;
    const m2c2 = mWater * C_WATER;
    tEq = (m1c1 * tMetal + m2c2 * tWater) / (m1c1 + m2c2);

    currentTMetal = tMetal;
    currentTWater = tWater;
    blockY = 50;

    txtTMetalInit.textContent = tMetal.toFixed(1);
    txtTWaterInit.textContent = tWater.toFixed(1);
    txtTFinal1.textContent = '--';
    txtTFinal2.textContent = '--';
    txtQMetal.textContent = '0';
    txtQWater.textContent = '0';
    txtTEq.textContent = '--';

    draw();
}

function updateDisplay() {
    txtTFinal1.textContent = currentTMetal.toFixed(1);
    txtTFinal2.textContent = currentTWater.toFixed(1);
    
    const qMetal = mMetal * metalProps.c * (currentTMetal - tMetal);
    const qWater = mWater * C_WATER * (currentTWater - tWater);
    
    txtQMetal.textContent = qMetal.toFixed(0);
    txtQWater.textContent = qWater.toFixed(0);

    if (!isEquilibrating && currentTMetal.toFixed(1) === tEq.toFixed(1)) {
        txtTEq.textContent = tEq.toFixed(2);
    }
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const centerX = canvas.width / 2;

    // Draw Water Container (Beaker)
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(centerX - 100, 200);
    ctx.lineTo(centerX - 100, 400);
    ctx.lineTo(centerX + 100, 400);
    ctx.lineTo(centerX + 100, 200);
    ctx.stroke();

    // Draw Water
    const waterHeight = 180 * (mWater / 5); // Max 5kg
    const waterColor = `rgba(14, 165, 233, ${0.2 + (currentTWater / 100) * 0.5})`;
    ctx.fillStyle = waterColor;
    ctx.fillRect(centerX - 98, 398 - waterHeight, 196, waterHeight);

    // Draw Metal Block
    const blockSize = 40 + (mMetal * 20);
    ctx.fillStyle = metalProps.color;
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2;
    ctx.fillRect(centerX - blockSize/2, blockY, blockSize, blockSize);
    ctx.strokeRect(centerX - blockSize/2, blockY, blockSize, blockSize);

    // Temperature label on block
    ctx.fillStyle = tMetal > 150 ? 'white' : 'black';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(currentTMetal.toFixed(1) + '°C', centerX, blockY + blockSize/2 + 5);

    // Temperature label on water
    ctx.fillStyle = '#0369a1';
    ctx.fillText('Water: ' + currentTWater.toFixed(1) + '°C', centerX, 390);
}

function step() {
    if (!isRunning) return;

    if (blockY < blockTargetY) {
        blockY += 5;
    } else {
        isEquilibrating = true;
        // Convergence logic
        const rate = 0.02;
        currentTMetal += (tEq - currentTMetal) * rate;
        currentTWater += (tEq - currentTWater) * rate;

        if (Math.abs(currentTMetal - tEq) < 0.01) {
            currentTMetal = tEq;
            currentTWater = tEq;
            isRunning = false;
            isEquilibrating = false;
            btnStart.textContent = 'Experiment Complete';
            btnStart.disabled = true;
            txtTEq.textContent = tEq.toFixed(2);
        }
        updateDisplay();
    }

    draw();
    animationId = requestAnimationFrame(step);
}

btnStart.addEventListener('click', () => {
    if (!isRunning) {
        isRunning = true;
        btnStart.textContent = 'In Progress...';
        step();
    }
});

btnReset.addEventListener('click', () => {
    cancelAnimationFrame(animationId);
    init();
});

[selectMetal, inputMMetal, inputTMetal, inputMWater, inputTWater].forEach(input => {
    input.addEventListener('input', () => {
        init();
    });
});

function resize() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    draw();
}

window.addEventListener('resize', resize);
resize();
init();
