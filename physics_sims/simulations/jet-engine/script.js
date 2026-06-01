const canvas = document.getElementById('simulation-canvas');
const ctx = canvas.getContext('2d');

const btnStart = document.getElementById('btn-start');
const btnReset = document.getElementById('btn-reset');
const warning = document.getElementById('material-warning');

const inputFuel = document.getElementById('input-fuel');
const inputAlt = document.getElementById('input-alt');
const selectMat = document.getElementById('select-material');

const valFuel = document.getElementById('val-fuel');
const valAlt = document.getElementById('val-alt');

const txtThrust = document.getElementById('txt-thrust');
const txtThrustStatus = document.getElementById('txt-thrust-status');
const txtTemp = document.getElementById('txt-temp');
const txtTempStatus = document.getElementById('txt-temp-status');
const txtEff = document.getElementById('txt-eff');

// State
let isRunning = false;
let animationId;
let particles = [];
let time = 0;

let fuelFlow = 2.0;
let altitude = 0;
let matLimit = 1941;

function init(resetState = true) {
    if (resetState) {
        isRunning = false;
        btnStart.textContent = 'Ignite Engine';
        btnStart.disabled = false;
        warning.style.display = 'none';
        particles = [];
        time = 0;
    }
    
    fuelFlow = parseFloat(inputFuel.value);
    altitude = parseFloat(inputAlt.value);
    matLimit = parseFloat(selectMat.value);

    valFuel.textContent = fuelFlow.toFixed(1);
    valAlt.textContent = altitude.toFixed(0);

    updatePhysics();
    draw();
}

function updatePhysics() {
    // Altitude effects
    const rho0 = 1.225; // kg/m3
    const rho = rho0 * Math.exp(-altitude / 8500);
    
    // Engine model (Brayton Cycle Simplification)
    // T3 = T2 + (FuelFlow * HeatValue) / (MassFlow * Cp)
    const massFlow = 50 * rho; // Approx mass flow
    const tempInlet = 288 * (1 - altitude / 44330); // Ambient temp
    const compRatio = 15;
    const tempComp = tempInlet * Math.pow(compRatio, 0.4/1.4);
    
    const turbineTemp = tempComp + (fuelFlow * 40000000) / (massFlow * 1000); 
    
    // Thrust (simplified)
    let thrust = massFlow * Math.sqrt(turbineTemp / 300) * 10;
    if (turbineTemp > matLimit + 100) {
        thrust = 0; // Engine failure
    }

    const efficiency = (1 - (tempInlet / tempComp)) * 100;

    txtThrust.textContent = (thrust / 1000).toFixed(1);
    txtTemp.textContent = turbineTemp.toFixed(0);
    txtEff.textContent = efficiency.toFixed(1);

    if (turbineTemp > matLimit) {
        txtTempStatus.textContent = "CRITICAL";
        txtTempStatus.style.color = "#ef4444";
        warning.style.display = 'block';
        if (turbineTemp > matLimit + 100) {
            txtThrustStatus.textContent = "ENGINE FAILURE";
            isRunning = false;
            btnStart.textContent = 'Engine Failed';
            btnStart.disabled = true;
        }
    } else {
        txtTempStatus.textContent = "SAFE";
        txtTempStatus.style.color = "#22c55e";
        txtThrustStatus.textContent = "OPTIMAL";
        warning.style.display = 'none';
    }
}

function createParticle() {
    if (!isRunning) return;
    particles.push({
        x: 50,
        y: canvas.height / 2 + (Math.random() - 0.5) * 60,
        v: 5 + (fuelFlow * 2),
        life: 1.0,
        stage: 'intake'
    });
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const w = canvas.width;
    const h = canvas.height;
    const cy = h / 2;

    // Draw Engine Housing (Sectional)
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 3;
    
    // Top shell
    ctx.beginPath();
    ctx.moveTo(100, cy - 80);
    ctx.lineTo(250, cy - 60); // Compressor
    ctx.lineTo(400, cy - 70); // Combustor
    ctx.lineTo(550, cy - 60); // Turbine
    ctx.lineTo(700, cy - 90); // Nozzle
    ctx.stroke();

    // Bottom shell
    ctx.beginPath();
    ctx.moveTo(100, cy + 80);
    ctx.lineTo(250, cy + 60);
    ctx.lineTo(400, cy + 70);
    ctx.lineTo(550, cy + 60);
    ctx.lineTo(700, cy + 90);
    ctx.stroke();

    // Internal components
    ctx.fillStyle = '#334155';
    // Shaft
    ctx.fillRect(150, cy - 5, 450, 10);
    
    // Compressor Blades
    for(let i=0; i<5; i++) {
        ctx.fillRect(160 + i*15, cy - 50, 4, 100);
    }

    // Turbine Blades
    ctx.fillStyle = '#94a3b8';
    for(let i=0; i<3; i++) {
        ctx.fillRect(500 + i*20, cy - 55, 6, 110);
    }

    // Combustor (Glow)
    if (isRunning) {
        const t = parseFloat(txtTemp.textContent);
        const glow = Math.min(0.8, (t / 2500));
        const gradient = ctx.createRadialGradient(400, cy, 10, 400, cy, 60);
        gradient.addColorStop(0, `rgba(245, 158, 11, ${glow})`); // #f59e0b Amber
        gradient.addColorStop(1, 'transparent');
        ctx.fillStyle = gradient;
        ctx.fillRect(320, cy - 60, 150, 120);
    }


    // Draw Particles
    particles.forEach((p, i) => {
        p.x += p.v;
        if (p.x > 350 && p.stage === 'intake') {
            p.stage = 'combustion';
            p.v *= 1.5;
        }
        
        let color = '#38bdf8'; // Blue for intake
        if (p.x > 350) color = '#fb923c'; // Orange for combustion
        if (p.x > 550) color = '#f87171'; // Red for exhaust

        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
        ctx.fill();

        if (p.x > w) particles.splice(i, 1);
    });

    // Section Labels
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px sans-serif';
    ctx.fillText("COMPRESSOR", 160, cy + 100);
    ctx.fillText("COMBUSTOR", 360, cy + 110);
    ctx.fillText("TURBINE", 510, cy + 100);
    ctx.fillText("NOZZLE", 650, cy + 120);
}

function step() {
    if (!isRunning) return;

    time++;
    if (time % 3 === 0) createParticle();
    
    updatePhysics();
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
        btnStart.textContent = 'Shut Down';
        animationId = requestAnimationFrame(step);
    }
});

btnReset.addEventListener('click', () => {
    cancelAnimationFrame(animationId);
    init();
});

[inputFuel, inputAlt, selectMat].forEach(input => {
    input.addEventListener('input', () => {
        init(false);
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
