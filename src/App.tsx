
import { useState } from 'react';
import { useFatigueMonitor } from './hooks/useFatigueMonitor';
import { Dashboard } from './components/Dashboard';
import { LockOverlay } from './components/LockOverlay';
import './index.css';
import './styles/Dashboard.css';
import './styles/LockOverlay.css';

function App() {
  const metrics = useFatigueMonitor();
  const [overrideActive, setOverrideActive] = useState(false);

  const showLock = metrics.fatigueIndex >= 80 && !overrideActive;

  return (
    <div className="App">
      <Dashboard metrics={metrics} />

      <LockOverlay
        isVisible={showLock}
        onOverride={() => setOverrideActive(true)}
      />

      {/* Decorative background elements */}
      <div className="bg-glow" style={{
        position: 'absolute',
        top: '20%',
        left: '30%',
        width: '40vw',
        height: '40vw',
        background: 'radial-gradient(circle, rgba(0, 242, 255, 0.05) 0%, transparent 70%)',
        zIndex: -1
      }} />
    </div>
  );
}

export default App;
