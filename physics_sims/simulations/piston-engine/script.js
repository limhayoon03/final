const canvas = document.getElementById('simulation-canvas');
const ctx = canvas.getContext('2d');

const btnStart = document.getElementById('btn-start');
const btnReset = document.getElementById('btn-reset');
const strokeLabel = document.getElementById('stroke-label');

const inputRpm = document.getElementById('input-rpm');
const inputRatio = document.getElementById('input-ratio');

const valRpm = document.getElementById('val-rpm');
const valRatio = document.getElementById('val-ratio');

const txtPressure = document.getElementById('txt-pressure');
const txtTemp = document.getElementById('txt-temp');
const txtPPeak = document.getElementById('txt-p-peak');
const txtTPeak = document.getElementById('txt-t-peak');
const txtWork = document.getElementById('txt-work');

// Physics constants
const P_ATM = 101.3; // kPa
const T_AMB = 300;   // K
const GAMMA = 1.4;   // Air ratio of specific heats
const COMPRESSION_RATIO = 9.0;

// State
let isRunning = false;
let animationId;
let crankAngle = 0; // Degrees
let rpm = 600;
let fuelRatio = 0.07;
let netWork = 0;
let pPeak = 101.3;
let tPeak = 300;

function init() {
    isRunning = false;
    btnStart.textContent = 'Start Engine';
    
    rpm = parseInt(inputRpm.value);
    fuelRatio = parseFloat(inputRatio.value);

    valRpm.textContent = rpm;
    valRatio.textContent = fuelRatio.toFixed(2);

    crankAngle = 0;
    netWork = 0;
    pPeak = 101.3;
    tPeak = 300;

    updateDisplay(101.3, 300);
    draw();
}

function updateDisplay(p, t) {
    txtPressure.textContent = p.toFixed(1);
    txtTemp.textContent = t.toFixed(0);
    
    if (p > pPeak) pPeak = p;
    if (t > tPeak) tPeak = t;
    
    txtPPeak.textContent = pPeak.toFixed(1);
    txtTPeak.textContent = tPeak.toFixed(0);
    txtWork.textContent = netWork.toFixed(1);
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

    // Cylinder Geometry
    const cylWidth = 120;
    const cylTop = 50;
    const stroke = 120;
    const conRodLength = 160;
    const crankRadius = stroke / 2;

    // Calculate Piston Position
    const angleRad = (crankAngle * Math.PI) / 180;
    const crankX = centerX + crankRadius * Math.sin(angleRad);
    const crankY = centerY + 100 + crankRadius * Math.cos(angleRad);
    
    // Piston height from crank center
    // y = r*cos(theta) + sqrt(L^2 - r^2*sin^2(theta))
    const pistonYRel = crankRadius * Math.cos(angleRad) + Math.sqrt(conRodLength**2 - (crankRadius * Math.sin(angleRad))**2);
    const pistonY = (centerY + 100) - pistonYRel;

    // Determine Stroke and Physics
    let p = P_ATM;
    let t = T_AMB;
    let cycleAngle = crankAngle % 720;
    let strokeName = "";
    let gasColor = "rgba(255, 255, 255, 0.1)";

    // Volume ratio (1 is min, COMPRESSION_RATIO is max)
    const V_max = stroke + 20; // Simplified
    const V_curr = (pistonY - cylTop) + 20;
    const r_v = V_max / V_curr;

    if (cycleAngle < 180) {
        strokeName = "INTAKE";
        p = P_ATM;
        t = T_AMB;
        gasColor = "rgba(14, 165, 233, 0.2)"; // Blueish air/fuel
    } else if (cycleAngle < 360) {
        strokeName = "COMPRESSION";
        p = P_ATM * Math.pow(r_v, GAMMA);
        t = T_AMB * Math.pow(r_v, GAMMA - 1);
        gasColor = `rgba(245, 158, 11, ${0.2 + (r_v/COMPRESSION_RATIO)*0.3})`;
    } else if (cycleAngle < 540) {
        strokeName = "POWER";
        // Simple combustion model: pressure and temp spike at start
        const combustionBoost = 1 + (fuelRatio * 40); 
        p = P_ATM * Math.pow(r_v, GAMMA) * combustionBoost;
        t = T_AMB * Math.pow(r_v, GAMMA - 1) * combustionBoost;
        gasColor = `rgba(239, 68, 68, ${0.4 + (r_v/COMPRESSION_RATIO)*0.4})`;
        
        // Work calculation (very simplified)
        if (isRunning) netWork += (p - P_ATM) * 0.001 * (rpm/600);
    } else {
        strokeName = "EXHAUST";
        p = P_ATM + 5; // Slight backpressure
        t = T_AMB + 200;
        gasColor = "rgba(100, 116, 139, 0.4)"; // Grayish smoke
    }

    strokeLabel.textContent = strokeName;
    updateDisplay(p, t);

    // Draw Cylinder
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(centerX - cylWidth/2, cylTop);
    ctx.lineTo(centerX - cylWidth/2, cylTop + stroke + 100);
    ctx.lineTo(centerX + cylWidth/2, cylTop + stroke + 100);
    ctx.lineTo(centerX + cylWidth/2, cylTop);
    ctx.stroke();

    // Draw Gas inside
    ctx.fillStyle = gasColor;
    ctx.fillRect(centerX - cylWidth/2 + 2, cylTop, cylWidth - 4, pistonY - cylTop);

    // Draw Piston
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(centerX - cylWidth/2 + 5, pistonY, cylWidth - 10, 40);
    ctx.strokeStyle = '#475569';
    ctx.strokeRect(centerX - cylWidth/2 + 5, pistonY, cylWidth - 10, 40);

    // Draw Connecting Rod
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(centerX, pistonY + 20);
    ctx.lineTo(crankX, crankY);
    ctx.stroke();

    // Draw Crankshaft
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.arc(centerX, centerY + 100, 10, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(centerX, centerY + 100);
    ctx.lineTo(crankX, crankY);
    ctx.stroke();

    // Draw Valves (simplified)
    ctx.fillStyle = cycleAngle < 180 ? '#22c55e' : '#ef4444'; // Green open, Red closed
    ctx.fillRect(centerX - 40, cylTop - 5, 20, 10); // Intake
    ctx.fillStyle = cycleAngle > 540 ? '#22c55e' : '#ef4444'; 
    ctx.fillRect(centerX + 20, cylTop - 5, 20, 10); // Exhaust
}

function step() {
    if (!isRunning) return;

    const degPerFrame = (rpm * 360) / (60 * 60); // 60 FPS
    crankAngle += degPerFrame;

    draw();
    animationId = requestAnimationFrame(step);
}

btnStart.addEventListener('click', () => {
    if (isRunning) {
        isRunning = false;
        btnStart.textContent = 'Resume Engine';
        cancelAnimationFrame(animationId);
    } else {
        isRunning = true;
        btnStart.textContent = 'Stop Engine';
        animationId = requestAnimationFrame(step);
    }
});

btnReset.addEventListener('click', () => {
    cancelAnimationFrame(animationId);
    init();
});

[inputRpm, inputRatio].forEach(input => {
    input.addEventListener('input', () => {
        rpm = parseInt(inputRpm.value);
        fuelRatio = parseFloat(inputRatio.value);
        valRpm.textContent = rpm;
        valRatio.textContent = fuelRatio.toFixed(2);
        if (!isRunning) draw();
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
