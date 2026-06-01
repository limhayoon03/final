const canvas = document.getElementById('simCanvas');
const ctx = canvas.getContext('2d');

const inputM1 = document.getElementById('input-m1');
const inputM2 = document.getElementById('input-m2');
const inputR = document.getElementById('input-r');
const btnReset = document.getElementById('btn-reset');

const valM1 = document.getElementById('val-m1');
const valM2 = document.getElementById('val-m2');
const valR = document.getElementById('val-r');

const txtM1 = document.getElementById('txt-m1');
const txtM2 = document.getElementById('txt-m2');
const txtF = document.getElementById('txt-f');

const G = 100; // Scaled Gravitational Constant for visualization

function resize() {
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
}

window.addEventListener('resize', resize);
resize();

function updateDisplay() {
    const m1 = parseFloat(inputM1.value);
    const m2 = parseFloat(inputM2.value);
    const r = parseFloat(inputR.value);

    valM1.textContent = m1;
    valM2.textContent = m2;
    valR.textContent = r;
    txtM1.textContent = m1;
    txtM2.textContent = m2;

    const force = (G * m1 * m2) / (r * r);
    txtF.textContent = force.toFixed(4);
}

function resetSimulation() {
    inputM1.value = 50;
    inputM2.value = 50;
    inputR.value = 200;
    updateDisplay();
}

btnReset.addEventListener('click', resetSimulation);

[inputM1, inputM2, inputR].forEach(input => {
    input.addEventListener('input', updateDisplay);
});

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const m1 = parseFloat(inputM1.value);
    const m2 = parseFloat(inputM2.value);
    const r = parseFloat(inputR.value);

    const force = (G * m1 * m2) / (r * r);

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

    const x1 = centerX - r / 2;
    const x2 = centerX + r / 2;

    // Draw mass 1
    const radius1 = Math.sqrt(m1) * 2 + 5;
    ctx.beginPath();
    ctx.arc(x1, centerY, radius1, 0, Math.PI * 2);
    ctx.fillStyle = '#0d9488'; // Teal
    ctx.fill();
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#0d9488';
    ctx.strokeStyle = 'white';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Draw mass 2
    const radius2 = Math.sqrt(m2) * 2 + 5;
    ctx.beginPath();
    ctx.arc(x2, centerY, radius2, 0, Math.PI * 2);
    ctx.fillStyle = '#f59e0b'; // Amber
    ctx.fill();
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#f59e0b';
    ctx.strokeStyle = 'white';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.shadowBlur = 0;

    // Draw force arrows
    const arrowLen = Math.min(force * 50, 100); // Scale arrow length
    if (arrowLen > 2) {
        drawArrow(x1 + radius1, centerY, x1 + radius1 + arrowLen, centerY, '#0d9488');
        drawArrow(x2 - radius2, centerY, x2 - radius2 - arrowLen, centerY, '#f59e0b');
    }

    requestAnimationFrame(draw);
}

function drawArrow(fromx, fromy, tox, toy, color) {
    const headlen = 10;
    const dx = tox - fromx;
    const dy = toy - fromy;
    const angle = Math.atan2(dy, dx);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(fromx, fromy);
    ctx.lineTo(tox, toy);
    ctx.lineTo(tox - headlen * Math.cos(angle - Math.PI / 6), toy - headlen * Math.sin(angle - Math.PI / 6));
    ctx.moveTo(tox, toy);
    ctx.lineTo(tox - headlen * Math.cos(angle + Math.PI / 6), toy - headlen * Math.sin(angle + Math.PI / 6));
    ctx.stroke();
}

updateDisplay();
draw();
