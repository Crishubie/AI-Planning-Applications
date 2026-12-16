import test from 'node:test';
import assert from 'node:assert/strict';
import { PLANNING_STATES as S } from '../src/planning-states.js';

const corners = ({ x, y, angle }, w, h) => {
    const r = (angle * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
    return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [
        x + (i * w / 2) * c - (j * h / 2) * s,
        y + (i * w / 2) * s + (j * h / 2) * c
    ]);
};

// Separating-axis test for two rectangles
function overlap(a, b) {
    for (const p of [a, b]) {
        for (let i = 0; i < 4; i++) {
            const [u, v] = [p[i], p[(i + 1) % 4]];
            const n = [v[1] - u[1], u[0] - v[0]];
            const proj = (q) => q.map((c) => c[0] * n[0] + c[1] * n[1]);
            const pa = proj(a), pb = proj(b);
            if (Math.max(...pa) < Math.min(...pb) || Math.max(...pb) < Math.min(...pa)) return false;
        }
    }
    return true;
}

const path = S.slice(0, -1).flatMap((a, i) => Array.from({ length: 51 }, (_, k) => {
    const b = S[i + 1], t = k / 50, mix = (key) => a.ego[key] + (b.ego[key] - a.ego[key]) * t;
    return { leg: `${a.code} to ${b.code}`, pose: { x: mix('x'), y: mix('y'), angle: mix('angle') } };
}));

test('the planned path never touches a parked car or the curb', () => {
    const parked = { Car_R: { x: 675, y: 174, angle: 0 }, Car_F: { x: 325, y: 174, angle: 0 } };
    for (const { leg, pose } of path) {
        const ego = corners(pose, 124, 46);
        for (const [name, car] of Object.entries(parked)) {
            assert.ok(!overlap(ego, corners(car, 126, 46)), `${leg} hits ${name}`);
        }
        assert.ok(Math.min(...ego.map((c) => c[1])) > 138, `${leg} crosses the curb`);
    }
});

test('in reverse the car backs up, rear first, toward a curb on its right', () => {
    S.slice(0, -1).filter((n) => n.gear === 'R').forEach((n) => {
        const next = S[n.id + 1], r = (n.ego.angle * Math.PI) / 180;
        const heading = [-Math.cos(r), -Math.sin(r)];
        const travel = [next.ego.x - n.ego.x, next.ego.y - n.ego.y];
        assert.ok(heading[0] * travel[0] + heading[1] * travel[1] < 0, `${n.code} moves forward in reverse`);
        assert.ok(heading[1] > 0, `${n.code} points its nose at the curb`);
        assert.ok(heading[0] < 0, `${n.code} has the curb on its left`);
    });
});

test('the error breakdown adds up to the total each state reports', () => {
    for (const n of S) {
        const stated = n.agent6.match(/VisualError (?:= |reduced to )(\d+\.\d)/);
        assert.ok(stated, n.code);
        assert.equal(n.errors.pos + n.errors.orient + n.errors.clear, Number(stated[1]), n.code);
    }
});

test('VisualError falls at every step and the goal state meets its constraints', () => {
    const total = S.map((n) => n.errors.pos + n.errors.orient + n.errors.clear);
    total.slice(1).forEach((e, i) => assert.ok(e < total[i], S[i + 1].code));
    const goal = S.at(-1);
    assert.equal(goal.ego.angle, 0);
    assert.ok(goal.curbCm < 30);
});
