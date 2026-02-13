
import React, { useEffect, useRef } from 'react';

export const MouseCanvas: React.FC = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const points = useRef<{ x: number, y: number, time: number }[]>([]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const handleMouseMove = (e: MouseEvent) => {
            const rect = canvas.getBoundingClientRect();
            points.current.push({
                x: e.clientX - rect.left,
                y: e.clientY - rect.top,
                time: Date.now()
            });
            if (points.current.length > 50) points.current.shift();
        };

        window.addEventListener('mousemove', handleMouseMove);

        let animationFrame: number;
        const render = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            if (points.current.length < 2) {
                animationFrame = requestAnimationFrame(render);
                return;
            }

            ctx.beginPath();
            ctx.strokeStyle = '#00f2ff';
            ctx.lineWidth = 2;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.globalAlpha = 0.5;

            ctx.moveTo(points.current[0].x, points.current[0].y);
            for (let i = 1; i < points.current.length; i++) {
                ctx.lineTo(points.current[i].x, points.current[i].y);
            }
            ctx.stroke();

            // Draw points with fading
            points.current.forEach((p) => {
                const age = Date.now() - p.time;
                const alpha = Math.max(0, 1 - age / 1000);
                ctx.fillStyle = '#00f2ff';
                ctx.globalAlpha = alpha * 0.5;
                ctx.beginPath();
                ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
                ctx.fill();
            });

            animationFrame = requestAnimationFrame(render);
        };

        render();

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            cancelAnimationFrame(animationFrame);
        };
    }, []);

    return (
        <div className="mouse-canvas-container glass-panel" style={{ marginTop: '20px', height: '150px', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: '10px', left: '15px', fontSize: '10px', color: 'var(--text-secondary)', letterSpacing: '1px' }}>
                PRECISION MAPPING
            </div>
            <canvas
                ref={canvasRef}
                width={900}
                height={150}
                style={{ width: '100%', height: '100%' }}
            />
        </div>
    );
};
