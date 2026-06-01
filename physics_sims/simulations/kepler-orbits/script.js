const canvas = document.getElementById('simCanvas');
const ctx = canvas.getContext('2d');

const inputEcc = document.getElementById('input-ecc');
const inputSpeed = document.getElementById('input-speed');
const checkAreas = document.getElementById('check-areas');
const btnReset = document.getElementById('btn-reset');

const valEcc = document.getElementById('val-ecc');
const valSpeed = document.getElementById('val-speed');

const txtDist = document.getElementById('txt-dist');
const txtVel = document.getElementById('txt-vel');

let theta = 0;
const a = 150; // Semi-major axis
const baseH = 2000; // Base angular momentum constant

function resize() {
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
}

window.addEventListener('resize', resize);
resize();

let lastTime = performance.now();

function updateDisplay() {
    valEcc.textContent = parseFloat(inputEcc.value).toFixed(2);
    valSpeed.textContent = parseFloat(inputSpeed.value).toFixed(1);
}

function resetSimulation() {
    theta = 0;
    inputEcc.value = 0.5;
    inputSpeed.value = 1;
    checkAreas.checked = false;
    updateDisplay();
}

btnReset.addEventListener('click', resetSimulation);
[inputEcc, inputSpeed].forEach(input => {
    input.addEventListener('input', updateDisplay);
});

function draw(currentTime) {
    const deltaTime = Math.min((currentTime - lastTime) / 1000, 0.1); // Cap deltaTime for stability
    lastTime = currentTime;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const ecc = parseFloat(inputEcc.value);
    const speed = parseFloat(inputSpeed.value);
    const showAreas = checkAreas.checked;

    const b = a * Math.sqrt(1 - ecc * ecc);
    const c = a * ecc; // Distance from center to focus

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

    const sunX = centerX;
    const sunY = centerY;
    const ellipseCenterX = centerX + c;
    const ellipseCenterY = centerY;

    // Draw Orbit
    ctx.beginPath();
    ctx.ellipse(ellipseCenterX, ellipseCenterY, a, b, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.setLineDash([5, 5]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Calculate r and update theta based on Kepler's 2nd Law
    // r = a(1-e^2) / (1 + e*cos(theta))
    const r = (a * (1 - ecc * ecc)) / (1 + ecc * Math.cos(theta));
    const h = baseH * speed;
    const dTheta = (h / (r * r)) * deltaTime;
    theta += dTheta;

    // Current position
    const x = sunX + r * Math.cos(theta);
    const y = sunY + r * Math.sin(theta);

    // Update Display Data
    txtDist.textContent = (r / 50).toFixed(2); // Scaled AU
    // v = sqrt(G*M * (2/r - 1/a)) -> use scaled approx
    const velocity = Math.sqrt(200 * (2/r - 1/a)) * 10;
    txtVel.textContent = velocity.toFixed(1);

    // Draw Areas (Trail/Sweep)
    if (showAreas) {
        ctx.fillStyle = 'rgba(13, 148, 136, 0.3)';
        ctx.beginPath();
        ctx.moveTo(sunX, sunY);
        for(let i=0; i<15; i++) {
            const t = theta - i*0.03;
            const rt = (a * (1 - ecc * ecc)) / (1 + ecc * Math.cos(t));
            ctx.lineTo(sunX + rt * Math.cos(t), sunY + rt * Math.sin(t));
        }
        ctx.closePath();
        ctx.fill();
    }

    // Draw Sun
    ctx.beginPath();
    ctx.arc(sunX, sunY, 15, 0, Math.PI * 2);
    ctx.fillStyle = '#f59e0b'; // Amber
    ctx.shadowBlur = 20;
    ctx.shadowColor = '#f59e0b';
    ctx.fill();
    ctx.shadowBlur = 0;

    // Draw Planet
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, Math.PI * 2);
    ctx.fillStyle = '#0d9488'; // Teal
    ctx.fill();
    ctx.strokeStyle = 'white';
    ctx.lineWidth = 2;
    ctx.stroke();

    requestAnimationFrame(draw);
}

updateDisplay();
requestAnimationFrame(draw);
