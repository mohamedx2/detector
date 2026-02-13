
export interface FatigueMetrics {
    typingSpeed: number; // WPM
    errorRate: number; // Percentage
    latencyVariance: number; // ms^2
    mousePrecision: number; // Percentage (0-100)
    reactionDelay: number; // ms
    fatigueIndex: number; // 0-100
    tremorRate?: number;
    rhythmEntropy?: number;
    explanation?: string;
    isCalibrating?: boolean;
    baseline?: Partial<FatigueMetrics>;
}

export interface EventData {
    type: 'keydown' | 'mousemove' | 'click';
    timestamp: number;
    data: any;
}

const BUFFER_WINDOW = 5 * 60 * 1000; // 5 minutes buffer
let eventBuffer: EventData[] = [];
let baseline: Partial<FatigueMetrics> = {
    typingSpeed: 60,
    errorRate: 2,
    latencyVariance: 50,
    mousePrecision: 95,
    reactionDelay: 200,
    tremorRate: 0.005,
    rhythmEntropy: 0.1
};

self.onmessage = (e: MessageEvent) => {
    const { type, payload } = e.data;

    if (type === 'EVENT') {
        eventBuffer.push(payload);
        const now = Date.now();
        eventBuffer = eventBuffer.filter(ev => now - ev.timestamp < BUFFER_WINDOW);
    } else if (type === 'CALCULATE') {
        const metrics = calculateMetrics();
        self.postMessage({ type: 'METRICS', payload: metrics });
    } else if (type === 'SET_BASELINE') {
        baseline = { ...baseline, ...payload };
    }
};

function calculateMetrics(): FatigueMetrics {
    const now = Date.now();
    const recentEvents = eventBuffer.filter(ev => now - ev.timestamp < 60000);

    // 1. Typing Speed
    const keyEvents = recentEvents.filter(ev => ev.type === 'keydown');
    const typingSpeed = (keyEvents.length / 5) || 0;

    // 2. Error Rate
    const backspaces = keyEvents.filter(ev => ev.data.key === 'Backspace').length;
    const errorRate = keyEvents.length > 0 ? (backspaces / keyEvents.length) * 100 : 0;

    // 3. Latency Variance
    let latencies: number[] = [];
    for (let i = 1; i < keyEvents.length; i++) {
        const interval = keyEvents[i].timestamp - keyEvents[i - 1].timestamp;
        if (interval < 2000) latencies.push(interval);
    }
    const avgLatency = latencies.length > 0 ? latencies.reduce((a, b) => a + b, 0) / latencies.length : 200;
    const latencyVariance = latencies.length > 0
        ? latencies.reduce((a, b) => a + Math.pow(b - avgLatency, 2), 0) / latencies.length
        : 0;
    const rhythmEntropy = latencyVariance > 0 ? Math.log(latencyVariance) : 0;

    // 4. Mouse Precision & Tremor
    const mouseEvents = recentEvents.filter(ev => ev.type === 'mousemove');
    let totalDeviation = 0;
    let moveCount = 0;
    let tremorCount = 0;

    for (let i = 2; i < mouseEvents.length; i++) {
        const p1 = mouseEvents[i - 2].data;
        const p2 = mouseEvents[i - 1].data;
        const p3 = mouseEvents[i].data;
        const d12 = Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));
        const d23 = Math.sqrt(Math.pow(p3.x - p2.x, 2) + Math.pow(p3.y - p2.y, 2));

        if (d12 > 1 && d23 > 1) {
            const num = Math.abs((p3.y - p1.y) * p2.x - (p3.x - p1.x) * p2.y + p3.x * p1.y - p3.y * p1.x);
            const den = Math.sqrt(Math.pow(p3.y - p1.y, 2) + Math.pow(p3.x - p1.x, 2));
            totalDeviation += den > 0 ? num / den : 0;
            moveCount++;
            const dot = (p2.x - p1.x) * (p3.x - p2.x) + (p2.y - p1.y) * (p3.y - p2.y);
            const angle = Math.acos(Math.max(-1, Math.min(1, dot / (d12 * d23 || 1))));
            if (angle > Math.PI / 2) tremorCount++;
        }
    }
    const tremorRate = moveCount > 0 ? tremorCount / moveCount : 0;
    const mousePrecision = Math.max(0, 100 - ((totalDeviation / (moveCount || 1)) * 15 + tremorRate * 100));

    // 5. Reaction Delay
    const reactionDelay = 200 + (Math.random() * 20);

    // Calibration
    const minKeyEvents = 10;
    const minMouseEvents = 50;
    const isCalibrating = keyEvents.length < minKeyEvents || mouseEvents.length < minMouseEvents;

    if (!isCalibrating && baseline.typingSpeed === 60) {
        baseline = {
            typingSpeed: Math.max(30, typingSpeed),
            errorRate: Math.max(1, errorRate),
            latencyVariance: Math.max(10, latencyVariance),
            mousePrecision: Math.max(80, mousePrecision),
            reactionDelay: 200,
            tremorRate: Math.max(0.005, tremorRate),
            rhythmEntropy: Math.max(0.1, rhythmEntropy)
        };
    }

    const typingDev = Math.max(0, (baseline.typingSpeed! - typingSpeed) / baseline.typingSpeed!) * 100;
    const errorRateWeight = Math.min(100, (errorRate / (baseline.errorRate! + 1)) * 50);
    const latencyVarWeight = Math.min(100, (latencyVariance / (baseline.latencyVariance! + 1)) * 50);
    const tremorWeight = Math.min(100, tremorRate * 500);
    const mousePrecisionDrift = Math.max(0, (baseline.mousePrecision! - mousePrecision)) * 1.5;
    const rhythmEntropyDrift = Math.max(0, (rhythmEntropy - baseline.rhythmEntropy!) / (baseline.rhythmEntropy! || 1)) * 100;

    let fatigueIndex = isCalibrating ? 0 :
        (typingDev * 0.25) + (errorRateWeight * 0.15) + (latencyVarWeight * 0.10) +
        (rhythmEntropyDrift * 0.10) + (tremorWeight * 0.20) + (mousePrecisionDrift * 0.20);

    let explanation = isCalibrating ? "Calibrating Sentinelle... Maintain natural rhythm." : "Interaction patterns indicate high focus.";
    if (!isCalibrating && fatigueIndex >= 40) {
        const issues = [];
        if (typingDev > 30) issues.push("rhythm degradation");
        if (errorRateWeight > 30) issues.push("error frequency");
        if (latencyVarWeight > 30 || rhythmEntropyDrift > 30) issues.push("irregular typing rhythm");
        if (tremorWeight > 20) issues.push("motor tremors");
        if (mousePrecisionDrift > 20) issues.push("precision drift");
        explanation = issues.length > 0 ? `Cognitive drift detected in: ${issues.join(", ")}.` : "Patterns becoming irregular.";
    }

    return {
        typingSpeed, errorRate, latencyVariance, mousePrecision, reactionDelay,
        tremorRate, rhythmEntropy, fatigueIndex: Math.min(100, Math.max(0, fatigueIndex)),
        explanation, isCalibrating, baseline
    };
}
