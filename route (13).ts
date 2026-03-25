@import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&family=DM+Sans:wght@300;400;500;600&display=swap');

@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --ice: #00D4FF;
  --ice-dim: rgba(0,212,255,0.15);
  --amber: #F59E0B;
  --rink: #060B14;
  --rink-light: #0f1a2e;
  --glass: rgba(15,26,46,0.6);
  --glass-border: rgba(0,212,255,0.12);
}

* { box-sizing: border-box; margin: 0; padding: 0; }
html { scroll-behavior: smooth; }

body {
  background-color: #060B14;
  color: #e2e8f0;
  font-family: 'DM Sans', sans-serif;
  min-height: 100vh;
  background-image:
    radial-gradient(ellipse at 20% 0%, rgba(0,212,255,0.08) 0%, transparent 50%),
    radial-gradient(ellipse at 80% 100%, rgba(245,158,11,0.05) 0%, transparent 50%);
}

::-webkit-scrollbar { width: 6px; height: 6px; }
::-webkit-scrollbar-track { background: #060B14; }
::-webkit-scrollbar-thumb { background: rgba(0,212,255,0.3); border-radius: 3px; }
::-webkit-scrollbar-thumb:hover { background: rgba(0,212,255,0.5); }

.glass-card {
  background: rgba(15,26,46,0.6);
  border: 1px solid rgba(0,212,255,0.12);
  backdrop-filter: blur(12px);
  border-radius: 12px;
}
.glass-card-green { background: rgba(15,26,46,0.6); border: 1px solid rgba(16,185,129,0.2); backdrop-filter: blur(12px); border-radius: 12px; }
.glass-card-amber { background: rgba(15,26,46,0.6); border: 1px solid rgba(245,158,11,0.2); backdrop-filter: blur(12px); border-radius: 12px; }

.ice-text { color: #00D4FF; }
.amber-text { color: #F59E0B; }
.green-text { color: #10B981; }
.red-text { color: #EF4444; }
.font-display { font-family: 'Syne', sans-serif; }
.font-mono-custom { font-family: 'JetBrains Mono', monospace; }

.value-glow { box-shadow: 0 0 20px rgba(16,185,129,0.4); }
.ice-glow { box-shadow: 0 0 20px rgba(0,212,255,0.3); }
.amber-glow { box-shadow: 0 0 20px rgba(245,158,11,0.3); }

.stat-bar-track { height: 6px; background: rgba(255,255,255,0.08); border-radius: 3px; overflow: hidden; }
.stat-bar-fill { height: 100%; border-radius: 3px; transition: width 0.8s cubic-bezier(0.4,0,0.2,1); }

.live-dot { width: 8px; height: 8px; background: #10B981; border-radius: 50%; animation: livePulse 1.5s ease-in-out infinite; }

@keyframes livePulse {
  0%,100% { opacity:1; transform:scale(1); box-shadow:0 0 0 0 rgba(16,185,129,0.4); }
  50% { opacity:0.8; transform:scale(1.2); box-shadow:0 0 0 6px rgba(16,185,129,0); }
}

.odds-btn { transition: all 0.2s ease; cursor: pointer; }
.odds-btn:hover { transform: translateY(-2px); }
.odds-btn.selected { background: rgba(16,185,129,0.15); border-color: rgba(16,185,129,0.5); box-shadow: 0 0 12px rgba(16,185,129,0.2); }

@keyframes slideUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
@keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
@keyframes shimmer { 0% { background-position: -200px 0; } 100% { background-position: calc(200px + 100%) 0; } }

.page-enter { animation: slideUp 0.4s ease forwards; }
.skeleton {
  background: linear-gradient(90deg, rgba(255,255,255,0.03) 0%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.03) 100%);
  background-size: 200px 100%;
  animation: shimmer 1.5s infinite;
  border-radius: 6px;
}
