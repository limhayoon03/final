// DOM Elements
const obj = document.getElementById('object');
const world = document.getElementById('simulation-world');
const btnStart = document.getElementById('btn-start');
const btnReset = document.getElementById('btn-reset');

const inputMass = document.getElementById('input-mass');
const inputHeight = document.getElementById('input-height');
const inputFriction = document.getElementById('input-friction');

const valMass = document.getElementById('val-mass');
const valHeight = document.getElementById('val-height');
const valFriction = document.getElementById('val-friction');

const barPe = document.getElementById('bar-pe');
const barKe = document.getElementById('bar-ke');
const barThermal = document.getElementById('bar-thermal');

const txtPe = document.getElementById('txt-pe');
const txtKe = document.getElementById('txt-ke');
const txtThermal = document.getElementById('txt-thermal');
const txtTotal = document.getElementById('txt-total');

// Constants & State
const G = 9.81;
let mass = 5;
let initialHeight = 10;
let drag = 0;
let isRunning = false;
let animationId;

let y = 0; // Current position from top
let v = 0; // Current velocity
let t = 0;
let dt = 0.016; // ~60fps

let initialTotalEnergy = 0;
let currentThermal = 0;

// Conversion factors
const metersToPixels = 20; // 1m = 20px

function updateDisplay() {
    valMass.textContent = inputMass.value;
    valHeight.textContent = inputHeight.value;
    valFriction.textContent = inputFriction.value;
    
    mass = parseFloat(inputMass.value);
    initialHeight = parseFloat(inputHeight.value);
    drag = parseFloat(inputFriction.value);
    
    if (!isRunning) {
        resetPosition();
    }
}

function resetPosition() {
    v = 0;
    currentThermal = 0;
    const worldHeight = world.clientHeight;
    const startY = worldHeight - (initialHeight * metersToPixels) - 40 - 10; // 40 is obj height, 10 is ground
    y = startY;
    obj.style.top = y + 'px';
    
    initialTotalEnergy = mass * G * initialHeight;
    updateEnergyBars(initialTotalEnergy, 0, 0);
}

function updateEnergyBars(pe, ke, thermal) {
    const total = initialTotalEnergy;
    const pePercent = (pe / total) * 100;
    const kePercent = (ke / total) * 100;
    const thermalPercent = (thermal / total) * 100;

    barPe.style.width = Math.max(0, pePercent) + '%';
    barKe.style.width = Math.max(0, kePercent) + '%';
    barThermal.style.width = Math.max(0, thermalPercent) + '%';

    txtPe.textContent = Math.round(pe);
    txtKe.textContent = Math.round(ke);
    txtThermal.textContent = Math.round(thermal);
    txtTotal.textContent = Math.round(total);
}

function step() {
    if (!isRunning) return;

    const worldHeight = world.clientHeight;
    const groundY = worldHeight - 40 - 10;

    if (y < groundY) {
        // Physics logic
        const forceGravity = mass * G;
        const forceDrag = drag * v * v * Math.sign(v); // F_d = 1/2 * rho * v^2 * C_d * A (simplified)
        const acceleration = (forceGravity - forceDrag) / mass;

        v += acceleration * dt;
        y += v * metersToPixels * dt;

        if (y > groundY) {
            y = groundY;
            v = 0;
            isRunning = false;
            btnStart.textContent = 'Start';
        }

        // Energy calculations
        const currentH = (groundY - y) / metersToPixels;
        const pe = mass * G * currentH;
        const ke = 0.5 * mass * v * v;
        
        // Thermal energy is the work done by drag
        const workDrag = forceDrag * (v * dt);
        currentThermal += Math.abs(workDrag);
        
        // Correcting for numerical drift to keep total energy constant relative to start
        const thermal = initialTotalEnergy - pe - ke;

        obj.style.top = y + 'px';
        updateEnergyBars(pe, ke, thermal);
        
        animationId = requestAnimationFrame(step);
    } else {
        isRunning = false;
        btnStart.textContent = 'Start';
    }
}

btnStart.addEventListener('click', () => {
    if (isRunning) {
        isRunning = false;
        btnStart.textContent = 'Resume';
        cancelAnimationFrame(animationId);
    } else {
        const worldHeight = world.clientHeight;
        const groundY = worldHeight - 40 - 10;
        
        if (y >= groundY) {
            resetPosition();
        }
        
        isRunning = true;
        btnStart.textContent = 'Pause';
        animationId = requestAnimationFrame(step);
    }
});

btnReset.addEventListener('click', () => {
    isRunning = false;
    btnStart.textContent = 'Start';
    cancelAnimationFrame(animationId);
    resetPosition();
});

inputMass.addEventListener('input', updateDisplay);
inputHeight.addEventListener('input', updateDisplay);
inputFriction.addEventListener('input', updateDisplay);

// Initial setup
window.addEventListener('resize', resetPosition);
setTimeout(resetPosition, 100);
