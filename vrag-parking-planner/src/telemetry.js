import { PLANNING_STATES, CLOSED_LOOP_STEPS } from './planning-states.js';
import { state } from './state.js';

// Build Visual Planning Tree Nodes
export function renderPlanningTree(onSelect) {
    const container = document.getElementById('planningTreeContainer');
    container.innerHTML = '';

    PLANNING_STATES.forEach((node, idx) => {
        const isActive = idx === state.currentStepIndex;
        const isPast = idx < state.currentStepIndex;

        const btn = document.createElement('button');
        btn.className = `p-2 rounded-xl border text-left transition-all flex flex-col justify-between cursor-pointer ${
            isActive
                ? 'bg-cyan-500/20 border-cyan-400 shadow-lg shadow-cyan-950/60 scale-[1.03]'
                : isPast
                ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200 hover:border-emerald-400'
                : 'bg-obsidian border-borderline text-slate-400 hover:border-slate-600'
        }`;

        btn.innerHTML = `
            <div class="flex items-center justify-between w-full mb-1">
                <span class="font-mono text-[10px] font-bold px-1.5 py-0.2 rounded ${
                    isActive ? 'bg-cyan-400 text-obsidian' : isPast ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'
                }">${node.code}</span>
                <span class="text-[10px] font-mono ${isActive ? 'text-cyan-300' : isPast ? 'text-emerald-400' : 'text-slate-600'}">
                    ${isPast ? '✓' : isActive ? '●' : '○'}
                </span>
            </div>
            <div class="text-[11px] font-semibold leading-tight truncate w-full ${isActive ? 'text-white' : ''}">
                ${node.shortName}
            </div>
        `;

        btn.addEventListener('click', () => {
            onSelect(idx);
        });

        container.appendChild(btn);
    });
}

// Build Closed-Loop Stepper
export function renderClosedLoopStepper() {
    const container = document.getElementById('closedLoopStepper');
    container.innerHTML = '';
    CLOSED_LOOP_STEPS.forEach((stepName, idx) => {
        const isCurrent = idx === state.loopCycleIndex;
        const el = document.createElement('div');
        el.className = `px-2 py-1 rounded-lg border transition-all flex items-center gap-1 ${
            isCurrent
                ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200 font-bold'
                : 'bg-obsidian/80 border-borderline text-slate-400'
        }`;
        el.innerHTML = `<span>${stepName}</span>${idx < CLOSED_LOOP_STEPS.length - 1 ? '<span class="text-slate-600 ml-1">→</span>' : ''}`;
        container.appendChild(el);
    });
}

// Log Symbolic Agent Message
export function pushAgentLog(sender, msg, type = 'info') {
    const logContainer = document.getElementById('agentMessageLog');
    const colorMap = {
        info: 'text-cyan-400',
        rag: 'text-purple-400',
        safe: 'text-emerald-400',
        veto: 'text-red-400 font-bold'
    };
    const time = new Date().toTimeString().split(' ')[0];
    const entry = document.createElement('div');
    entry.className = 'flex items-start gap-2 border-b border-slate-900/80 pb-1';
    entry.innerHTML = `
        <span class="text-slate-500 shrink-0">[${time}]</span>
        <span class="${colorMap[type] || 'text-cyan-400'} shrink-0">${sender}:</span>
        <span class="text-slate-300">${msg}</span>
    `;
    logContainer.prepend(entry);
    while (logContainer.children.length > 12) {
        logContainer.removeChild(logContainer.lastChild);
    }
}

export function updateTelemetryUI(node) {
    // Top HUD bar
    document.getElementById('hudGear').textContent = state.obstacleInjected ? 'P' : node.gear;
    document.getElementById('hudSteer').textContent = `${node.steerDeg > 0 ? '+' : ''}${node.steerDeg.toFixed(1)}°`;
    document.getElementById('hudVelocity').textContent = state.obstacleInjected ? '0.0 km/h' : `${node.velKmh.toFixed(1)} km/h`;
    document.getElementById('hudProofStep').textContent = `${node.code} ⊢ S_Goal`;

    // Deductive Rules & Morph-Gentzen
    document.getElementById('activeDeductiveRule').textContent = node.rule;
    document.getElementById('activeMorphismText').textContent = state.obstacleInjected
        ? `${node.code} [${node.shortName}] ⊢ VETO(PedestrianHazard) ⊢ HALT_SAFE`
        : node.morphism;

    const morphismTag = document.getElementById('morphismTag');
    if (state.obstacleInjected) {
        morphismTag.textContent = 'SAFETY VETO HALT';
        morphismTag.className = 'text-red-400 font-bold';
    } else {
        morphismTag.textContent = node.id === 8 ? 'PROOF COMPLETE (Q.E.D.)' : 'VALID PROOF STEP';
        morphismTag.className = 'text-emerald-400';
    }

    // Visual Error Calculation
    const obsPenalty = state.obstacleInjected ? 85.0 : 0.0;
    const totalErr = node.errors.pos + node.errors.orient + node.errors.clear + obsPenalty;

    document.getElementById('totalVisualErrorVal').textContent = totalErr.toFixed(1);
    document.getElementById('totalVisualErrorVal').className = totalErr === 0
        ? 'text-emerald-400 font-bold text-sm'
        : state.obstacleInjected
        ? 'text-red-400 font-bold text-sm'
        : 'text-cyan-400 font-bold text-sm';

    document.getElementById('errPosVal').textContent = node.errors.pos.toFixed(1);
    document.getElementById('errPosBar').style.width = `${(node.errors.pos / 45) * 100}%`;

    document.getElementById('errOrientVal').textContent = node.errors.orient.toFixed(1);
    document.getElementById('errOrientBar').style.width = `${(node.errors.orient / 30) * 100}%`;

    document.getElementById('errClearVal').textContent = node.errors.clear.toFixed(1);
    document.getElementById('errClearBar').style.width = `${(node.errors.clear / 50) * 100}%`;

    document.getElementById('errObsVal').textContent = obsPenalty.toFixed(1);
    document.getElementById('errObsBar').style.width = state.obstacleInjected ? '100%' : '0%';

    // Goal Predicates Checklist
    const isGoal = node.id === 8 && !state.obstacleInjected;
    const isNearlyParallel = Math.abs(node.ego.angle) <= 3;
    const isNearCurb = node.curbCm < 30;

    setConditionStatus('condOccupy', node.id >= 7 && !state.obstacleInjected);
    setConditionStatus('condParallel', isNearlyParallel && node.id >= 6);
    setConditionStatus('condCurb', isNearCurb);
    setConditionStatus('condCollision', !state.obstacleInjected);

    const goalStatusTag = document.getElementById('goalStatusTag');
    if (state.obstacleInjected) {
        goalStatusTag.textContent = 'BLOCKED (VETO)';
        goalStatusTag.className = 'text-[10px] px-1.5 py-0.2 rounded bg-red-500/20 text-red-300 font-bold';
    } else if (isGoal) {
        goalStatusTag.textContent = 'GOAL ACHIEVED';
        goalStatusTag.className = 'text-[10px] px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 font-bold';
    } else {
        goalStatusTag.textContent = 'SEEKING S_GOAL';
        goalStatusTag.className = 'text-[10px] px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300';
    }

    // Visual Blackboard Readouts
    document.getElementById('bbParkingSpot').textContent = state.obstacleInjected ? 'OBSTRUCTED!' : 'FREE BAY (6.2m)';
    document.getElementById('bbParkingSpot').className = state.obstacleInjected ? 'text-red-400 font-bold mt-0.5' : 'text-emerald-400 font-semibold mt-0.5';

    const relX = ((node.ego.x - 500) / 45).toFixed(2);
    const relY = ((node.ego.y - 174) / 45).toFixed(2);
    document.getElementById('bbEgoPos').textContent = `Δx:${relX}m, Δy:${relY}m`;
    document.getElementById('bbVehicleAngle').textContent = `${Math.abs(node.ego.angle).toFixed(1)}° ${node.ego.angle === 0 ? '(Parallel)' : '(Yaw)'}`;
    document.getElementById('bbCurbDist').textContent = `${node.curbCm} cm ${node.curbCm < 30 ? '✓' : ''}`;
    document.getElementById('bbCurbDist').className = node.curbCm < 30 ? 'text-emerald-400 font-semibold mt-0.5' : 'text-amber-300 font-semibold mt-0.5';

    document.getElementById('bbSafetyStatus').textContent = state.obstacleInjected ? 'VETO // HALT' : 'CLEAR / APPROVED';
    document.getElementById('bbSafetyStatus').className = state.obstacleInjected ? 'text-red-400 font-bold mt-0.5 animate-pulse-fast' : 'text-emerald-400 font-bold mt-0.5';

    document.getElementById('bbConfidence').textContent = state.obstacleInjected ? '12.0% (UNSAFE)' : node.vragMatch;
    document.getElementById('bbCandidateAction').textContent = state.obstacleInjected ? 'EMERGENCY_HOLD' : node.action;
    document.getElementById('bbObstacles').textContent = state.obstacleInjected ? '[PEDESTRIAN, Car_F, Car_R]' : '[Car_F, Car_R, Curb]';

    // Update 6 Agents Cards
    document.getElementById('agent1Msg').textContent = state.obstacleInjected
        ? 'ALERT: Dynamic human pedestrian class detected inside target bay bounds!'
        : node.agent1;
    document.getElementById('agent2Msg').textContent = node.agent2;
    document.getElementById('vragMatchBadge').textContent = `${node.vragMatch} MATCH`;
    document.getElementById('agent3Msg').textContent = node.agent3;
    document.getElementById('agent4Msg').textContent = state.obstacleInjected
        ? 'Predictive rollout predicts collision trajectory if motion continues. Rejecting.'
        : node.agent4;
    document.getElementById('agent6Msg').textContent = state.obstacleInjected
        ? 'Proof construction suspended: Safety invariant Collision=False violated.'
        : node.agent6;

    // Agent 5 Safety Card Styling
    const agentCard5 = document.getElementById('agentCard5');
    const safetyBadge = document.getElementById('safetyAgentBadge');
    const agent5Msg = document.getElementById('agent5Msg');
    const safetyMinDist = document.getElementById('safetyMinDist');

    if (state.obstacleInjected) {
        agentCard5.className = 'bg-red-950/40 border border-red-500 rounded-xl p-3 flex flex-col justify-between transition-all glow-border-red';
        safetyBadge.textContent = 'VETO ACTIVE';
        safetyBadge.className = 'text-[10px] font-mono px-1.5 py-0.5 rounded bg-red-600 text-white font-bold animate-pulse-fast';
        agent5Msg.textContent = 'VETO TRIGGERED: Pedestrian in bay! Overriding Motion Controller to full brake.';
        agent5Msg.className = 'text-[11px] text-red-200 font-medium leading-snug';
        safetyMinDist.textContent = 'HAZARD: 0.35m';
        safetyMinDist.className = 'text-red-400 font-bold';
    } else {
        agentCard5.className = 'bg-obsidian border border-emerald-500/40 rounded-xl p-3 flex flex-col justify-between transition-all';
        safetyBadge.textContent = 'APPROVED';
        safetyBadge.className = 'text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold';
        agent5Msg.textContent = 'Clearance OK, velocity within limits, zero pedestrian or traffic conflict.';
        agent5Msg.className = 'text-[11px] text-slate-300 leading-snug';
        safetyMinDist.textContent = `MinDist: ${node.rearDistM.toFixed(2)}m`;
        safetyMinDist.className = 'text-emerald-400';
    }

    // Update Rear Camera Mini-Feed
    document.getElementById('rearCamDistLabel').textContent = state.obstacleInjected ? 'PED 0.4m!' : `${node.rearDistM.toFixed(1)}m`;
    const rearBox = document.getElementById('rearCamObstacleBox');
    rearBox.setAttribute('stroke', state.obstacleInjected ? '#ef4444' : '#f59e0b');
    rearBox.setAttribute('fill', state.obstacleInjected ? 'rgba(239,68,68,0.45)' : 'rgba(245,158,11,0.25)');
}

function setConditionStatus(elementId, isSatisfied) {
    const li = document.getElementById(elementId);
    const dot = li.querySelector('span:first-child');
    if (isSatisfied) {
        dot.className = 'w-2 h-2 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400';
        li.className = 'flex items-center gap-1.5 text-emerald-300 font-medium';
    } else {
        dot.className = 'w-2 h-2 rounded-full bg-slate-600';
        li.className = 'flex items-center gap-1.5 text-slate-400';
    }
}
