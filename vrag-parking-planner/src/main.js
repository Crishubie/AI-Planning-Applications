import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
import './style.css';
import { PLANNING_STATES, CLOSED_LOOP_STEPS } from './planning-states.js';
import { state } from './state.js';
import { renderPlanningTree, renderClosedLoopStepper, pushAgentLog, updateTelemetryUI } from './telemetry.js';
import { resizeCanvas, renderSceneLoop } from './scene.js';

let autoPlayTimer = null;

function selectStep(idx) {
    stopAutoPark();
    goToStep(idx);
    document.getElementById('planningTreeContainer').children[idx].focus();
}

function goToStep(index) {
    state.currentStepIndex = Math.max(0, Math.min(PLANNING_STATES.length - 1, index));
    const current = PLANNING_STATES[state.currentStepIndex];

    renderPlanningTree(selectStep);
    updateTelemetryUI(current);

    // Emit semantic inter-agent logs
    pushAgentLog('SceneAgent', `State ${current.code} (${current.shortName}) observed.`, 'info');
    pushAgentLog('VRAGMemory', `Matched episode #EP-4092 (${current.vragMatch}).`, 'rag');
    if (state.obstacleInjected) {
        pushAgentLog('SafetyAgent', `VETO! Pedestrian detected in parking space. Halting ${current.action}.`, 'veto');
    } else {
        pushAgentLog('SafetyAgent', `Action ${current.action} verified safe. Approved for controller.`, 'safe');
    }
}

// --- 6. SIMULATION CONTROLS ---
function startAutoPark() {
    if (state.obstacleInjected) {
        showHudAlert('Cannot engage Autonomous Park while Pedestrian Hazard is active! Clear obstacle first.');
        return;
    }
    if (state.currentStepIndex >= PLANNING_STATES.length - 1) {
        goToStep(0);
    }
    state.isPlaying = true;
    document.getElementById('btnAutoParkText').textContent = 'Pause Autonomy';

    autoPlayTimer = setInterval(() => {
        if (state.obstacleInjected) {
            stopAutoPark();
            return;
        }
        if (state.currentStepIndex < PLANNING_STATES.length - 1) {
            goToStep(state.currentStepIndex + 1);
        } else {
            stopAutoPark();
        }
    }, 1500);
}

function stopAutoPark() {
    state.isPlaying = false;
    document.getElementById('btnAutoParkText').textContent = 'Run Autonomous Park';
    if (autoPlayTimer) {
        clearInterval(autoPlayTimer);
        autoPlayTimer = null;
    }
}

function showHudAlert(msg) {
    const banner = document.getElementById('hudAlertBanner');
    document.getElementById('hudAlertMessage').textContent = msg;
    banner.classList.remove('hidden');
}

function hideHudAlert() {
    document.getElementById('hudAlertBanner').classList.add('hidden');
}

document.getElementById('btnAutoPark').addEventListener('click', () => {
    if (state.isPlaying) {
        stopAutoPark();
    } else {
        startAutoPark();
    }
});

document.getElementById('btnStep').addEventListener('click', () => {
    stopAutoPark();
    if (state.obstacleInjected) {
        showHudAlert('Safety Agent VETO active: Step execution blocked until pedestrian clears bay.');
        return;
    }
    const nextIdx = (state.currentStepIndex + 1) % PLANNING_STATES.length;
    goToStep(nextIdx);
});

document.getElementById('btnToggleObstacle').addEventListener('click', () => {
    state.obstacleInjected = !state.obstacleInjected;
    const btnText = document.getElementById('btnObstacleText');
    const badge = document.getElementById('systemStatusBadge');

    if (state.obstacleInjected) {
        stopAutoPark();
        btnText.textContent = 'Clear Pedestrian';
        badge.className = 'text-[11px] font-mono px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 border border-red-500/40 flex items-center gap-1.5';
        badge.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping"></span>SAFETY VETO HALT';
        showHudAlert('Agent 5 (Safety Arbiter) VETOED motion! Dynamic pedestrian injected into target parking bay.');
    } else {
        btnText.textContent = 'Inject Pedestrian';
        badge.className = 'text-[11px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5';
        badge.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>AGENTIC LOOP ACTIVE';
        hideHudAlert();
    }
    goToStep(state.currentStepIndex);
});

document.getElementById('btnReset').addEventListener('click', () => {
    stopAutoPark();
    state.obstacleInjected = false;
    document.getElementById('btnObstacleText').textContent = 'Inject Pedestrian';
    const badge = document.getElementById('systemStatusBadge');
    badge.className = 'text-[11px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5';
    badge.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>AGENTIC LOOP ACTIVE';
    hideHudAlert();
    goToStep(0);
});

document.getElementById('btnDismissAlert').addEventListener('click', hideHudAlert);

resizeCanvas();
renderClosedLoopStepper();
goToStep(0);

// Advance the closed-loop cycle indicator continuously
setInterval(() => {
    state.loopCycleIndex = (state.loopCycleIndex + 1) % CLOSED_LOOP_STEPS.length;
    renderClosedLoopStepper();
}, 650);

requestAnimationFrame(renderSceneLoop);
