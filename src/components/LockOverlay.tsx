
import React, { useState, useEffect } from 'react';
import { Droplets, Eye, Wind, ShieldAlert } from 'lucide-react';

interface LockOverlayProps {
    isVisible: boolean;
    onOverride: () => void;
}

export const LockOverlay: React.FC<LockOverlayProps> = ({ isVisible, onOverride }) => {
    const [timeLeft, setTimeLeft] = useState(300); // 5 minutes
    const [showOverride, setShowOverride] = useState(false);

    useEffect(() => {
        if (!isVisible) {
            setTimeLeft(300);
            return;
        }

        const timer = setInterval(() => {
            setTimeLeft(prev => Math.max(0, prev - 1));
        }, 1000);

        return () => clearInterval(timer);
    }, [isVisible]);

    if (!isVisible) return null;

    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;

    return (
        <div className="lock-overlay pulse" style={{ pointerEvents: 'auto' }}>
            <div className="lock-content glass-panel" style={{ userSelect: 'none' }}>
                <div className="lock-header">
                    <ShieldAlert size={48} color="var(--accent-red)" />
                    <h2>MANDATORY COGNITIVE REST</h2>
                    <p>Critical fatigue levels detected. Your safety is our priority.</p>
                </div>

                <div className="timer-display">
                    <span className="timer-value">{minutes}:{seconds.toString().padStart(2, '0')}</span>
                    <span className="timer-label">REMAINING REST TIME</span>
                </div>

                <div className="intervention-tips">
                    <div className="tip">
                        <Droplets size={24} color="var(--accent-cyan)" />
                        <span>Hydrate your body with a glass of water.</span>
                    </div>
                    <div className="tip">
                        <Eye size={24} color="var(--accent-cyan)" />
                        <span>Look at an object 20 feet away for 20 seconds.</span>
                    </div>
                    <div className="tip">
                        <Wind size={24} color="var(--accent-cyan)" />
                        <span>Take five deep, slow breaths.</span>
                    </div>
                </div>

                {!showOverride ? (
                    <button className="emergency-trigger" onClick={() => setShowOverride(true)}>
                        EMERGENCY OVERRIDE
                    </button>
                ) : (
                    <div className="override-confirm">
                        <p>Are you sure? Continuous operation may lead to burnout.</p>
                        <div className="override-btns">
                            <button className="confirm-btn" onClick={onOverride}>YES, CONTINUE</button>
                            <button className="cancel-btn" onClick={() => setShowOverride(false)}>STAY IN REST</button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
