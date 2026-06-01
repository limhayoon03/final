// DOM Elements
const car = document.getElementById('car');
const world = document.getElementById('simulation-world');
const airbag = document.getElementById('airbag');
const btnStart = document.getElementById('btn-start');
const btnReset = document.getElementById('btn-reset');

const inputVelocity = document.getElementById('input-velocity');
const valVelocity = document.getElementById('val-velocity');

const checkCrumple = document.getElementById('check-crumple');
const checkAirbag = document.getElementById('check-airbag');

const txtMomentum = document.getElementById('txt-momentum');
const txtTime = document.getElementById('txt-time');
const txtForce = document.getElementById('txt-force');
const resultMessage = document.getElementById('result-message');

// State
let isRunning = false;
let isCrashing = false;
let carX = 20;
let carV = 20;
let animationId;

const carMass = 1500; // Fixed mass for car in kg
const metersToPixels = 10;
const dt = 0.016;

function init() {
    isRunning = false;
    isCrashing = false;
    carX = 20;
    carV = parseFloat(inputVelocity.value);
    valVelocity.textContent = carV;
    
    car.style.left = carX + 'px';
    car.style.transform = 'scaleX(1)';
    airbag.classList.add('hidden');
    airbag.style.transform = 'scale(0)';
    
    txtMomentum.textContent = (carMass * carV).toLocaleString();
    txtTime.textContent = '0.00';
    txtForce.textContent = '0';
    resultMessage.textContent = '';
    resultMessage.style.color = 'inherit';
}

function updateData() {
    carV = parseFloat(inputVelocity.value);
    valVelocity.textContent = carV;
    txtMomentum.textContent = (carMass * carV).toLocaleString();
}

function step() {
    if (!isRunning) return;

    const wallX = world.clientWidth - 30; // 30 is wall width
    const carWidth = 100;
    
    if (!isCrashing) {
        // Normal motion
        carX += carV * metersToPixels * dt;
        
        if (carX + carWidth >= wallX) {
            carX = wallX - carWidth;
            startCrash();
        }
    } else {
        // Crash sequence (handled by startCrash for simplicity in this sim)
        isRunning = false;
    }

    car.style.left = carX + 'px';
    if (isRunning) animationId = requestAnimationFrame(step);
}

function startCrash() {
    isCrashing = true;
    
    // Calculate collision time based on safety features
    // Base time: 0.05s
    // Crumple zone: +0.15s
    // Airbag: +0.10s
    let collisionTime = 0.05;
    if (checkCrumple.checked) collisionTime += 0.15;
    if (checkAirbag.checked) collisionTime += 0.10;
    
    const momentumChange = carMass * carV;
    const force = momentumChange / collisionTime;
    
    txtTime.textContent = collisionTime.toFixed(2);
    txtForce.textContent = Math.round(force).toLocaleString();
    
    // Animations
    if (checkCrumple.checked) {
        car.style.transition = `transform ${collisionTime}s`;
        car.style.transform = 'scaleX(0.7)';
    }
    
    if (checkAirbag.checked) {
        airbag.classList.remove('hidden');
        setTimeout(() => {
            airbag.style.transform = 'scale(1.2)';
        }, 10);
    }
    
    // Results
    if (force > 500000) {
        resultMessage.textContent = "CRITICAL: Extreme force! Fatal outcome.";
        resultMessage.style.color = "#d32f2f";
    } else if (force > 150000) {
        resultMessage.textContent = "WARNING: High force! Severe injuries likely.";
        resultMessage.style.color = "#f57c00";
    } else {
        resultMessage.textContent = "SAFE: Forces within survivable limits.";
        resultMessage.style.color = "#388e3c";
    }
}

btnStart.addEventListener('click', () => {
    if (!isRunning && !isCrashing) {
        isRunning = true;
        animationId = requestAnimationFrame(step);
    }
});

btnReset.addEventListener('click', () => {
    cancelAnimationFrame(animationId);
    car.style.transition = 'none';
    init();
});

inputVelocity.addEventListener('input', updateData);

// Initial setup
init();
