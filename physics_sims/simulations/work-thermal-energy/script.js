const canvas = document.getElementById('simulation-canvas');
const ctx = canvas.getContext('2d');

const btnStart = document.getElementById('btn-start');
const btnReset = document.getElementById('btn-reset');

const inputMass = document.getElementById('input-mass');
const inputHeight = document.getElementById('input-height');
const inputVolume = document.getElementById('input-volume');

const valMass = document.getElementById('val-mass');
const valHeight = document.getElementById('val-height');
const valVolume = document.getElementById('val-volume');

const txtPeInit = document.getElementById('txt-pe-init');
const txtPeCurr = document.getElementById('txt-pe-curr');
const txtPeDiff = document.getElementById('txt-pe-diff');
const txtTempInit = document.getElementById('txt-temp-init');
const txtTempCurr = document.getElementById('txt-temp-curr');
const txtTempDiff = document.getElementById('txt-temp-diff');
const txtHeatGained = document.getElementById('txt-heat-gained');

// Physics constants
const G = 9.81;
const C_WATER = 4186; // J/kg*C
const INITIAL_TEMP = 20.0;

// State
let isRunning = false;
let animationId;
let weightY = 100; // Starting Y in pixels
let weightTargetY = 350; // Max Y in pixels
let stirrerAngle = 0;
let time = 0;

let mass = 5;
let height = 2;
let volume = 1;

function init() {
    isRunning = false;
    btnStart.textContent = 'Release Weight';
    btnStart.disabled = false;
    
    mass = parseFloat(inputMass.value);
    height = parseFloat(inputHeight.value);
    volume = parseFloat(inputVolume.value);

    valMass.textContent = mass.toFixed(1);
    valHeight.textContent = height.toFixed(1);
    valVolume.textContent = volume.toFixed(1);

    weightY = 100;
    weightTargetY = 100 + (height * 50); // Scale height to pixels
    stirrerAngle = 0;

    updateDisplay(0);
    draw();
}

function updateDisplay(progress) {
    const totalPe = mass * G * height;
    const peLost = totalPe * progress;
    const currentPe = totalPe - peLost;
    const tempRise = peLost / (volume * C_WATER);

    txtPeInit.textContent = totalPe.toFixed(1);
    txtPeCurr.textContent = currentPe.toFixed(1);
    txtPeDiff.textContent = peLost.toFixed(1);
    txtTempInit.textContent = INITIAL_TEMP.toFixed(2);
    txtTempCurr.textContent = (INITIAL_TEMP + tempRise).toFixed(2);
    txtTempDiff.textContent = tempRise.toFixed(3);
    txtHeatGained.textContent = peLost.toFixed(1);
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    const centerX = canvas.width / 2;
    
    // Draw Support Structure
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(centerX - 100, 50);
    ctx.lineTo(centerX + 150, 50);
    ctx.stroke();

    // Draw Pulley
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.arc(centerX + 100, 70, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Draw Water Container
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(centerX - 80, 250, 160, 150);
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    ctx.strokeRect(centerX - 80, 250, 160, 150);

    // Draw Water
    ctx.fillStyle = 'rgba(45, 212, 191, 0.4)';
    const waterLevel = 150 * (volume / 5); // Max 5L
    ctx.fillRect(centerX - 78, 400 - waterLevel, 156, waterLevel);

    // Draw Stirrer Shaft
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(centerX, 50);
    ctx.lineTo(centerX, 400 - waterLevel/2);
    ctx.stroke();

    // Draw Stirrer Blades (rotating)
    ctx.save();
    ctx.translate(centerX, 400 - waterLevel/2);
    ctx.rotate(stirrerAngle);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-40, -5, 80, 10);
    ctx.fillRect(-5, -40, 10, 80);
    ctx.restore();

    // Draw Weight
    const weightX = centerX + 120;
    ctx.fillStyle = '#475569';
    ctx.fillRect(weightX - 15, weightY, 30, 40);
    ctx.fillStyle = 'white';
    ctx.font = '10px sans-serif';
    ctx.fillText(mass + 'kg', weightX - 12, weightY + 25);

    // Draw Rope
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(centerX, 70); // From stirrer top (approx)
    ctx.lineTo(centerX + 100, 70); // To pulley
    ctx.arc(centerX + 100, 70, 20, -Math.PI/2, 0); // Around pulley
    ctx.lineTo(centerX + 120, weightY); // To weight
    ctx.stroke();
}

function step() {
    if (!isRunning) return;

    if (weightY < weightTargetY) {
        const dy = 1.5;
        weightY += dy;
        stirrerAngle += 0.2;
        
        const totalDist = weightTargetY - 100;
        const currentDist = weightY - 100;
        updateDisplay(currentDist / totalDist);
    } else {
        isRunning = false;
        btnStart.textContent = 'Finished';
        btnStart.disabled = true;
    }

    draw();
    animationId = requestAnimationFrame(step);
}

btnStart.addEventListener('click', () => {
    if (!isRunning) {
        isRunning = true;
        btnStart.textContent = 'Running...';
        step();
    }
});

btnReset.addEventListener('click', () => {
    cancelAnimationFrame(animationId);
    init();
});

[inputMass, inputHeight, inputVolume].forEach(input => {
    input.addEventListener('input', () => {
        init();
    });
});

// Resize handler
function resize() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    draw();
}

window.addEventListener('resize', resize);
resize();
init();
