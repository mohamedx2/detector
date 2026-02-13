
import { useEffect, useRef, useState } from 'react';

export interface FatigueMetrics {
    typingSpeed: number;
    errorRate: number;
    latencyVariance: number;
    mousePrecision: number;
    reactionDelay: number;
    fatigueIndex: number;
    tremorRate?: number;
    rhythmEntropy?: number;
    explanation?: string;
    isCalibrating?: boolean;
    baseline?: Partial<FatigueMetrics>;
}

export const useFatigueMonitor = () => {
    const [metrics, setMetrics] = useState<FatigueMetrics>({
        typingSpeed: 0,
        errorRate: 0,
        latencyVariance: 0,
        mousePrecision: 100,
        reactionDelay: 200,
        fatigueIndex: 0
    });

    const workerRef = useRef<Worker | null>(null);

    useEffect(() => {
        // Initialize Worker
        // Note: In Vite, we use ?worker or new URL()
        workerRef.current = new Worker(new URL('../workers/FatigueWorker.ts', import.meta.url), { type: 'module' });

        workerRef.current.onmessage = (e) => {
            if (e.data.type === 'METRICS') {
                setMetrics(e.data.payload);
            }
        };

        const handleKeyDown = (e: KeyboardEvent) => {
            workerRef.current?.postMessage({
                type: 'EVENT',
                payload: {
                    type: 'keydown',
                    timestamp: Date.now(),
                    data: { key: e.key, code: e.code }
                }
            });
        };

        const handleMouseMove = (e: MouseEvent) => {
            workerRef.current?.postMessage({
                type: 'EVENT',
                payload: {
                    type: 'mousemove',
                    timestamp: Date.now(),
                    data: { x: e.clientX, y: e.clientY }
                }
            });
        };

        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('mousemove', handleMouseMove);

        const interval = setInterval(() => {
            workerRef.current?.postMessage({ type: 'CALCULATE' });
        }, 2000);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('mousemove', handleMouseMove);
            clearInterval(interval);
            workerRef.current?.terminate();
        };
    }, []);

    return metrics;
};
