
import React from 'react';
import { Activity, MousePointer2, Keyboard, Monitor } from 'lucide-react';
import type { FatigueMetrics } from '../hooks/useFatigueMonitor';

import { MouseCanvas } from './MouseCanvas';

interface DashboardProps {
    metrics: FatigueMetrics;
}

export const Dashboard: React.FC<DashboardProps> = ({ metrics }) => {
    const getStatus = (score: number) => {
        if (score < 40) return { label: 'Focused', color: '#00ff88', class: 'status-focused' };
        if (score < 60) return { label: 'Mild Fatigue', color: '#ffaa00', class: 'status-mild' };
        if (score < 80) return { label: 'Cognitive Overload', color: '#ff3300', class: 'status-overload' };
        return { label: 'Mandatory Break', color: '#ff0000', class: 'status-break' };
    };

    const status = getStatus(metrics.fatigueIndex);

    return (
        <div className="dashboard-container">
            <header className="dashboard-header">
                <div className="brand">
                    <Activity size={24} color="var(--accent-cyan)" />
                    <h1>SENTINELLE</h1>
                </div>
                <div className="status-badge" style={{ backgroundColor: `${status.color}22`, borderColor: status.color, color: status.color }}>
                    <div className="status-dot" style={{ backgroundColor: status.color }} />
                    {status.label.toUpperCase()}
                </div>
            </header>

            <div className="main-display">
                <div className="fatigue-gauge-container">
                    <div className={`fatigue-gauge ${metrics.isCalibrating ? 'pulse' : ''}`}>
                        <svg viewBox="0 0 100 100">
                            <circle cx="50" cy="50" r="45" fill="none" stroke="#222" strokeWidth="8" />
                            {!metrics.isCalibrating && (
                                <circle
                                    cx="50" cy="50" r="45"
                                    fill="none"
                                    stroke={status.color}
                                    strokeWidth="8"
                                    strokeDasharray={`${metrics.fatigueIndex * 2.82}, 282`}
                                    strokeLinecap="round"
                                    transform="rotate(-90 50 50)"
                                />
                            )}
                        </svg>
                        <div className="gauge-value">
                            <span className="index-number">
                                {metrics.isCalibrating ? '...' : Math.round(metrics.fatigueIndex)}
                            </span>
                            <span className="index-label">
                                {metrics.isCalibrating ? 'CALIBRATING' : 'FATIGUE INDEX'}
                            </span>
                        </div>
                    </div>
                </div>

                <MouseCanvas />
            </div>

            <div className="metrics-grid">
                <MetricCard
                    icon={<Keyboard size={20} />}
                    label="Typing Speed"
                    value={`${Math.round(metrics.typingSpeed)} WPM`}
                    subValue={metrics.isCalibrating ? 'Learning rhythm...' : `Session Baseline: ~${Math.round(metrics.baseline?.typingSpeed || 60)}`}
                />
                <MetricCard
                    icon={<Activity size={20} />}
                    label="Error Rate"
                    value={`${metrics.errorRate.toFixed(1)}%`}
                    subValue={metrics.isCalibrating ? 'Stability check...' : `Session Baseline: ${metrics.baseline?.errorRate?.toFixed(1)}%`}
                />
                <MetricCard
                    icon={<MousePointer2 size={20} />}
                    label="Mouse Precision"
                    value={`${metrics.mousePrecision.toFixed(1)}%`}
                    subValue={metrics.isCalibrating ? 'Tracking drifts...' : `Session Baseline: ${metrics.baseline?.mousePrecision?.toFixed(1)}%`}
                />
                <MetricCard
                    icon={<Monitor size={20} />}
                    label="Reaction Delay"
                    value={`${Math.round(metrics.reactionDelay)}ms`}
                    subValue="System Latency"
                />
            </div>

            <div className="explanation-panel glass-panel">
                <div className="test-input-area">
                    <h3>COGNITIVE TEST INPUT</h3>
                    <p>Type below to simulate keyboard dynamics and monitor rhythm variance.</p>
                    <textarea
                        placeholder="Start typing to analyze latency dynamics..."
                        className="test-textarea"
                        rows={3}
                    />
                </div>
                <div className="divider" />
                <div className="insights">
                    <h3>BEHAVIORAL INSIGHTS</h3>
                    <p>
                        {(metrics as any).explanation || "Steady interaction patterns detected."}
                    </p>
                </div>
            </div>
        </div>
    );
};

const MetricCard: React.FC<{ icon: React.ReactNode, label: string, value: string, subValue: string }> = ({ icon, label, value, subValue }) => (
    <div className="metric-card glass-panel">
        <div className="card-header">
            <span className="card-icon">{icon}</span>
            <span className="card-label">{label}</span>
        </div>
        <div className="card-value">{value}</div>
        <div className="card-sub">{subValue}</div>
    </div>
);
