import { PLANNING_STATES } from './planning-states.js';
import { state } from './state.js';

const canvas = document.getElementById('parkingCanvas');
const ctx = canvas.getContext('2d');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

new ResizeObserver(resizeCanvas).observe(canvas);

function drawVehicle(ctx, x, y, angleDeg, width, height, color, label, isEgo = false, showBBox = true) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((angleDeg * Math.PI) / 180);

    // The body is drawn facing +x, then mirrored: cars in this scene face left
    ctx.save();
    ctx.scale(-1, 1);

    // Drop shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.roundRect(-width / 2 - 3, -height / 2 + 4, width, height, 8);
    ctx.fill();

    // Car Body
    ctx.fillStyle = color;
    ctx.strokeStyle = isEgo ? '#22d3ee' : '#64748b';
    ctx.lineWidth = isEgo ? 2 : 1.5;
    ctx.beginPath();
    ctx.roundRect(-width / 2, -height / 2, width, height, 8);
    ctx.fill();
    ctx.stroke();

    // Windshield & Rear Window (indicates heading direction)
    ctx.fillStyle = '#0f172a';
    // Front windshield
    ctx.beginPath();
    ctx.roundRect(width * 0.12, -height * 0.36, width * 0.18, height * 0.72, 3);
    ctx.fill();
    // Rear window
    ctx.beginPath();
    ctx.roundRect(-width * 0.34, -height * 0.34, width * 0.13, height * 0.68, 2);
    ctx.fill();

    // Headlights (front = +x)
    ctx.fillStyle = isEgo ? '#fef08a' : '#cbd5e1';
    ctx.fillRect(width / 2 - 3, -height * 0.35, 3, 6);
    ctx.fillRect(width / 2 - 3, height * 0.35 - 6, 3, 6);

    // Taillights / Reverse lights (rear = -x)
    const currentNode = PLANNING_STATES[state.currentStepIndex];
    ctx.fillStyle = isEgo && currentNode.gear === 'R' ? '#ffffff' : '#ef4444';
    ctx.fillRect(-width / 2, -height * 0.35, 3, 6);
    ctx.fillRect(-width / 2, height * 0.35 - 6, 3, 6);

    ctx.restore();

    // Semantic Bounding Box Overlay
    if (showBBox) {
        ctx.strokeStyle = isEgo ? 'rgba(6, 182, 212, 0.85)' : 'rgba(245, 158, 11, 0.65)';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 3]);
        ctx.strokeRect(-width / 2 - 5, -height / 2 - 5, width + 10, height + 10);
        ctx.setLineDash([]);

        // Label tag
        ctx.fillStyle = isEgo ? 'rgba(6, 182, 212, 0.9)' : 'rgba(15, 23, 42, 0.85)';
        ctx.fillRect(-width / 2 - 5, -height / 2 - 19, label.length * 6.2 + 8, 13);
        ctx.fillStyle = isEgo ? '#070B14' : '#fbbf24';
        ctx.font = 'bold 9px "JetBrains Mono Variable", "JetBrains Mono", monospace';
        ctx.fillText(label, -width / 2 - 1, -height / 2 - 9);
    }

    ctx.restore();
}

export function renderSceneLoop() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    ctx.clearRect(0, 0, w, h);

    // Smooth interpolation of Ego Pose toward target node pose
    const targetNode = PLANNING_STATES[state.currentStepIndex];
    state.renderEgo.x += (targetNode.ego.x - state.renderEgo.x) * 0.12;
    state.renderEgo.y += (targetNode.ego.y - state.renderEgo.y) * 0.12;
    state.renderEgo.angle += (targetNode.ego.angle - state.renderEgo.angle) * 0.12;
    if (!reducedMotion) state.pulsePhase += 0.05;

    // Scale factor to map logical 1000x380 street coordinates responsively to any canvas width
    const scaleX = w / 1000;
    const scaleY = h / 380;

    ctx.save();
    ctx.scale(scaleX, scaleY);

    const showBBoxes = document.getElementById('chkSemanticBoxes').checked;
    const showGhost = document.getElementById('chkPredictiveGhost').checked;
    const showLidar = document.getElementById('chkLidarRays').checked;

    // 1. SIDEWALK & BUILDING ZONE (Top y: 0..135)
    ctx.fillStyle = '#0B1120';
    ctx.fillRect(0, 0, 1000, 135);

    // Building Footprint (From PDF Page 1 diagram: | Building |)
    ctx.fillStyle = '#131C31';
    ctx.strokeStyle = '#263859';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(140, 14, 720, 74, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#64748b';
    ctx.font = '600 12px "JetBrains Mono Variable", "JetBrains Mono", monospace';
    ctx.fillText('BUILDING // URBAN FACADE (SEMANTIC STATIC STRUCTURE)', 325, 55);

    // Curb Edge (y = 135)
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, 130, 1000, 8);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 138);
    ctx.lineTo(1000, 138);
    ctx.stroke();

    // 2. ASPHALT ROADWAY & LANE MARKINGS (y: 138..380)
    ctx.fillStyle = '#090E1A';
    ctx.fillRect(0, 138, 1000, 242);

    // Parking Bay Dashed Boundary Lines (x: 415..585, y: 138..210)
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 6]);
    ctx.strokeRect(415, 140, 170, 68);
    ctx.setLineDash([]);

    // Center Road Dashed Lane Divider (y = 325)
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.35)';
    ctx.lineWidth = 2;
    ctx.setLineDash([22, 18]);
    ctx.beginPath();
    ctx.moveTo(0, 325);
    ctx.lineTo(1000, 325);
    ctx.stroke();
    ctx.setLineDash([]);

    // 3. VISUAL GOAL TARGET ZONE (S_Goal Highlight inside Empty Parking Spot)
    const goalPulse = 0.5 + 0.3 * Math.sin(state.pulsePhase);
    const isGoalReached = state.currentStepIndex === 8 && !state.obstacleInjected;
    ctx.fillStyle = state.obstacleInjected
        ? 'rgba(239, 68, 68, 0.14)'
        : isGoalReached
        ? 'rgba(16, 185, 129, 0.22)'
        : `rgba(6, 182, 212, ${0.08 + goalPulse * 0.08})`;
    ctx.strokeStyle = state.obstacleInjected
        ? '#ef4444'
        : isGoalReached
        ? '#10b981'
        : '#06b6d4';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.roundRect(425, 146, 150, 56, 8);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = state.obstacleInjected ? '#fca5a5' : isGoalReached ? '#6ee7b7' : '#67e8f9';
    ctx.font = 'bold 10px "JetBrains Mono Variable", "JetBrains Mono", monospace';
    ctx.fillText(state.obstacleInjected ? 'GOAL S_Goal [BLOCKED]' : 'TARGET GOAL SCENE (S_Goal)', 432, 178);

    // 4. VRAG PREDICTIVE GHOST ROLLOUT (Next State S_{i+1})
    if (showGhost && state.currentStepIndex < PLANNING_STATES.length - 1 && !state.obstacleInjected) {
        const nextNode = PLANNING_STATES[state.currentStepIndex + 1];
        ctx.save();
        ctx.translate(nextNode.ego.x, nextNode.ego.y);
        ctx.rotate((nextNode.ego.angle * Math.PI) / 180);
        ctx.strokeStyle = 'rgba(168, 85, 247, 0.65)';
        ctx.fillStyle = 'rgba(168, 85, 247, 0.12)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.roundRect(-62, -23, 124, 46, 8);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Connector arrow from Ego to Ghost
        ctx.strokeStyle = 'rgba(168, 85, 247, 0.5)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(state.renderEgo.x, state.renderEgo.y);
        ctx.lineTo(nextNode.ego.x, nextNode.ego.y);
        ctx.stroke();
    }

    // 5. PARKED VEHICLES (Rear Car & Front Car)
    drawVehicle(ctx, 675, 174, 0, 126, 46, '#1e293b', 'Car_R [PARKED]', false, showBBoxes);
    drawVehicle(ctx, 325, 174, 0, 126, 46, '#1e293b', 'Car_F [PARKED]', false, showBBoxes);

    // 6. DYNAMIC INJECTED PEDESTRIAN (If toggled)
    if (state.obstacleInjected) {
        const pedX = 500;
        const pedY = 172 + Math.sin(state.pulsePhase * 1.5) * 6;

        // Danger radius
        ctx.fillStyle = 'rgba(239, 68, 68, 0.22)';
        ctx.beginPath();
        ctx.arc(pedX, pedY, 24 + Math.sin(state.pulsePhase * 2) * 4, 0, Math.PI * 2);
        ctx.fill();

        // Pedestrian marker
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(pedX, pedY, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Semantic BBox
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(pedX - 16, pedY - 16, 32, 32);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(pedX - 32, pedY - 31, 78, 13);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 9px "JetBrains Mono Variable", "JetBrains Mono", monospace';
        ctx.fillText('PEDESTRIAN!', pedX - 28, pedY - 21);
    }

    // 7. ULTRASONIC / LIDAR SENSOR RAYS AROUND EGO VEHICLE
    if (showLidar) {
        ctx.save();
        ctx.translate(state.renderEgo.x, state.renderEgo.y);
        ctx.rotate(((state.renderEgo.angle + 180) * Math.PI) / 180);

        const rayAngles = [-150, -120, -90, -45, 0, 45, 90, 120, 150];
        rayAngles.forEach((deg) => {
            const rad = (deg * Math.PI) / 180;
            const rayLen = 78 + Math.sin(state.pulsePhase + deg) * 6;
            const grad = ctx.createLinearGradient(0, 0, Math.cos(rad) * rayLen, Math.sin(rad) * rayLen);
            grad.addColorStop(0, state.obstacleInjected ? 'rgba(239, 68, 68, 0.45)' : 'rgba(6, 182, 212, 0.35)');
            grad.addColorStop(1, 'rgba(6, 182, 212, 0)');

            ctx.strokeStyle = grad;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(Math.cos(rad) * rayLen, Math.sin(rad) * rayLen);
            ctx.stroke();
        });
        ctx.restore();
    }

    // 8. EGO AUTONOMOUS VEHICLE
    drawVehicle(
        ctx,
        state.renderEgo.x,
        state.renderEgo.y,
        state.renderEgo.angle,
        124,
        46,
        '#0e7490',
        'EGO_AI [VRAG]',
        true,
        showBBoxes
    );

    // 9. CURB DISTANCE MEASUREMENT LINE
    ctx.strokeStyle = targetNode.curbCm < 30 ? '#10b981' : '#f59e0b';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(state.renderEgo.x, 138);
    ctx.lineTo(state.renderEgo.x, state.renderEgo.y - 22);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = targetNode.curbCm < 30 ? '#10b981' : '#fbbf24';
    ctx.font = 'bold 10px "JetBrains Mono Variable", "JetBrains Mono", monospace';
    ctx.fillText(`d_curb: ${targetNode.curbCm}cm`, state.renderEgo.x + 6, (138 + state.renderEgo.y - 22) / 2);

    ctx.restore();
    requestAnimationFrame(renderSceneLoop);
}
