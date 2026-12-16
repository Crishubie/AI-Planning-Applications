import { PLANNING_STATES } from './planning-states.js';

export const state = {
    currentStepIndex: 0,
    isPlaying: false,
    obstacleInjected: false,
    loopCycleIndex: 0,
    // Interpolated ego pose for smooth animation
    renderEgo: { ...PLANNING_STATES[0].ego },
    pulsePhase: 0
};
