const canvas = document.getElementById('simCanvas');
const ctx = canvas.getContext('2d');

const inputMass = document.getElementById('input-mass');
const inputDist = document.getElementById('input-dist');

const valMass = document.getElementById('val-mass');
const valDist = document.getElementById('val-dist');

const txtForce = document.getElementById('txt-force');
const txtStatus = document.getElementById('txt-status');

let moonAngle = 0;
const earthRadius = 60;

function resize() {
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
}

window.addEventListener('resize', resize);
resize();

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

    const mass = parseFloat(inputMass.value);
    const dist = parseFloat(inputDist.value);

    valMass.textContent = mass.toFixed(1);
    valDist.textContent = dist;

    // Relative tidal force: F ~ M/d^3
    // Standardize at mass=1, dist=384
    const force = (mass / Math.pow(dist / 384, 3));
    txtForce.textContent = force.toFixed(2);

    // Update moon position
    moonAngle += 0.005; // Circular orbit
    const orbitRadius = dist * 0.5; // Scale for display

    const moonX = centerX + orbitRadius * Math.cos(moonAngle);
    const moonY = centerY + orbitRadius * Math.sin(moonAngle);

    // Draw Water Envelope (Bulge)
    // Bulge height proportional to force
    const bulgeSize = 20 * force;
    const semiMajor = earthRadius + bulgeSize;
    const semiMinor = earthRadius - bulgeSize / 2;

    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(moonAngle);
    ctx.beginPath();
    ctx.ellipse(0, 0, semiMajor, semiMinor, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(45, 212, 191, 0.4)'; // Water color
    ctx.fill();
    ctx.strokeStyle = '#2dd4bf';
    ctx.lineWidth = 2;
    ctx.stroke();

    // High/Low tide labels
    ctx.fillStyle = '#f59e0b'; // Amber
    ctx.font = 'bold 12px Inter';
    ctx.textAlign = 'center';
    ctx.fillText('HIGH TIDE', semiMajor - 25, 0);
    ctx.fillText('HIGH TIDE', -semiMajor + 25, 0);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = 'white';
    ctx.fillText('LOW TIDE', semiMinor - 20, 0);
    ctx.fillText('LOW TIDE', -semiMinor + 20, 0);
    ctx.restore();

    // Draw Earth
    ctx.beginPath();
    ctx.arc(centerX, centerY, earthRadius, 0, Math.PI * 2);
    const earthGradient = ctx.createRadialGradient(centerX-10, centerY-10, 10, centerX, centerY, earthRadius);
    earthGradient.addColorStop(0, '#2dd4bf');
    earthGradient.addColorStop(1, '#0d9488');
    ctx.fillStyle = earthGradient;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
    ctx.stroke();

    // Draw Moon
    ctx.beginPath();
    ctx.arc(moonX, moonY, 15, 0, Math.PI * 2);
    ctx.fillStyle = '#94a3b8';
    ctx.shadowBlur = 10;
    ctx.shadowColor = 'white';
    ctx.fill();
    ctx.shadowBlur = 0;

    // Draw line to moon
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(moonX, moonY);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.setLineDash([5, 5]);
    ctx.stroke();
    ctx.setLineDash([]);

    requestAnimationFrame(draw);
}

draw();
