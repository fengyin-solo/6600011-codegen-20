import React, { useEffect } from 'react';
import { useEEGStore } from '../store/eeg';

const CHANNEL_NAMES: Record<string, string> = {
  Fp1: '左前额', Fp2: '右前额', F3: '左额', F4: '右额',
  C3: '左中央', C4: '右中央', P3: '左顶', P4: '右顶',
  O1: '左枕', O2: '右枕'
};

const BAND_LABELS: Record<string, { label: string; color: string }> = {
  delta: { label: 'Delta', color: '#1565c0' },
  theta: { label: 'Theta', color: '#2e7d32' },
  alpha: { label: 'Alpha', color: '#f9a825' },
  beta: { label: 'Beta', color: '#e53935' },
  gamma: { label: 'Gamma', color: '#6a1b9a' },
};

const ScoreRing: React.FC<{ label: string; value: number; color: string; icon: string; size?: number }> = ({ label, value, color, icon, size = 90 }) => {
  const radius = (size - 10) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(100, Math.max(0, value)) / 100;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
      <div style={{ position: 'relative', width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#e8e8e8" strokeWidth="6" />
          <circle
            cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={color} strokeWidth="6"
            strokeDasharray={circumference} strokeDashoffset={circumference * (1 - progress)}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 1s ease-out' }}
          />
        </svg>
        <div style={{
          position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
          display: 'flex', flexDirection: 'column', alignItems: 'center',
        }}>
          <span style={{ fontSize: '16px' }}>{icon}</span>
          <span style={{ fontSize: '16px', fontWeight: 800, color }}>{value.toFixed(0)}</span>
        </div>
      </div>
      <span style={{ fontSize: '12px', fontWeight: 500, color: '#555' }}>{label}</span>
    </div>
  );
};

export const SharedSummaryView: React.FC = () => {
  const { sharedSnapshot, sharedLoading, fetchSharedSnapshot } = useEEGStore();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const shareId = params.get('share');
    if (shareId) {
      fetchSharedSnapshot(shareId);
    }
  }, [fetchSharedSnapshot]);

  if (sharedLoading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #0d1b2a 0%, #1a237e 50%, #0d47a1 100%)',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      }}>
        <div style={{ textAlign: 'center', color: '#fff' }}>
          <div style={{ fontSize: '40px', marginBottom: '16px' }}>🧠</div>
          <div style={{ fontSize: '16px', opacity: 0.8 }}>加载中...</div>
        </div>
      </div>
    );
  }

  if (!sharedSnapshot) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #0d1b2a 0%, #1a237e 50%, #0d47a1 100%)',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      }}>
        <div style={{
          textAlign: 'center',
          background: 'rgba(255,255,255,0.95)',
          padding: '40px',
          borderRadius: '16px',
          boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
        }}>
          <div style={{ fontSize: '40px', marginBottom: '16px' }}>🔍</div>
          <h2 style={{ margin: '0 0 8px', color: '#333', fontSize: '18px' }}>未找到分享内容</h2>
          <p style={{ margin: 0, color: '#999', fontSize: '14px' }}>该链接可能已过期或无效</p>
        </div>
      </div>
    );
  }

  const { brainState, channel, bands, summary, createdAt } = sharedSnapshot;
  const channelName = CHANNEL_NAMES[channel] || channel;
  const createdStr = createdAt
    ? new Date(createdAt).toLocaleString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
    : '';

  const maxBandValue = bands ? Math.max(...Object.values(bands), 1) : 1;

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0d1b2a 0%, #1a237e 50%, #0d47a1 100%)',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
    }}>
      <div style={{
        width: '420px',
        maxWidth: '100%',
        background: '#fff',
        borderRadius: '20px',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
        overflow: 'hidden',
      }}>
        <div style={{
          padding: '28px 24px 20px',
          background: `linear-gradient(135deg, ${brainState.statusColor}, ${brainState.statusColor}cc)`,
          color: '#fff',
          textAlign: 'center',
        }}>
          <div style={{ fontSize: '12px', opacity: 0.85, marginBottom: '6px' }}>脑状态摘要</div>
          <div style={{ fontSize: '36px', fontWeight: 900, letterSpacing: '3px', marginBottom: '4px' }}>
            {brainState.statusLabel}
          </div>
          <div style={{ fontSize: '13px', opacity: 0.85 }}>
            {channel} · {channelName}
          </div>
          <div style={{
            width: '70px', height: '70px', borderRadius: '50%', background: 'rgba(255,255,255,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '36px', margin: '16px auto 0',
            boxShadow: `0 0 30px rgba(255,255,255,0.15)`,
          }}>
            {brainState.status === 'focused' ? '🎯' : brainState.status === 'relaxed' ? '🍃' : brainState.status === 'fatigued' ? '😴' : '🧘'}
          </div>
        </div>

        <div style={{ padding: '24px' }}>
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '24px',
            marginBottom: '24px',
          }}>
            <ScoreRing label="专注度" value={brainState.focus} color="#1976d2" icon="🎯" />
            <ScoreRing label="放松度" value={brainState.relaxation} color="#388e3c" icon="🍃" />
            <ScoreRing label="疲劳度" value={brainState.fatigue} color="#d32f2f" icon="😴" />
          </div>

          {bands && (
            <div style={{
              padding: '16px',
              background: '#f8f9fa',
              borderRadius: '12px',
              marginBottom: '20px',
            }}>
              <div style={{ fontSize: '12px', fontWeight: 600, color: '#555', marginBottom: '12px' }}>
                频段能量分布
              </div>
              {Object.entries(BAND_LABELS).map(([key, { label, color }]) => {
                const value = (bands as any)[key] || 0;
                const pct = (value / maxBandValue) * 100;
                return (
                  <div key={key} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                    <span style={{ fontSize: '11px', color: '#666', width: '46px', textAlign: 'right' }}>{label}</span>
                    <div style={{ flex: 1, height: '8px', background: '#e0e0e0', borderRadius: '4px', overflow: 'hidden' }}>
                      <div style={{
                        height: '100%',
                        width: `${Math.min(100, pct)}%`,
                        background: color,
                        borderRadius: '4px',
                        transition: 'width 0.8s ease-out',
                      }} />
                    </div>
                    <span style={{ fontSize: '11px', color: '#333', fontWeight: 600, width: '44px' }}>
                      {value.toFixed(2)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {summary && (
            <div style={{
              padding: '14px',
              background: '#fff8e1',
              borderRadius: '10px',
              border: '1px solid #ffe082',
              marginBottom: '20px',
              fontSize: '13px',
              color: '#5d4037',
              lineHeight: 1.6,
            }}>
              💬 {summary}
            </div>
          )}

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingTop: '16px',
            borderTop: '1px solid #eee',
          }}>
            <div style={{ fontSize: '11px', color: '#999' }}>
              📅 {createdStr}
            </div>
            <div style={{ fontSize: '11px', color: '#bbb', display: 'flex', alignItems: 'center', gap: '4px' }}>
              🧠 EEG Lab
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
