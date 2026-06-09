import React, { useState } from 'react';
import { useEEGStore } from '../store/eeg';

export const ShareSummary: React.FC = () => {
  const { brainState, shareCreating, shareLink, createShare, clearShareLink } = useEEGStore();
  const [copied, setCopied] = useState(false);
  const [showPanel, setShowPanel] = useState(false);
  const [summary, setSummary] = useState('');

  if (!brainState) return null;

  const handleCreate = async () => {
    await createShare(summary.trim() || undefined);
  };

  const handleCopy = async () => {
    if (!shareLink) return;
    try {
      await navigator.clipboard.writeText(shareLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const handleClose = () => {
    setShowPanel(false);
    setCopied(false);
    setSummary('');
    clearShareLink();
  };

  return (
    <>
      <button
        onClick={() => setShowPanel(true)}
        style={{
          width: '100%',
          padding: '10px',
          background: 'linear-gradient(135deg, #1565c0, #0d47a1)',
          color: '#fff',
          border: 'none',
          borderRadius: '8px',
          fontSize: '13px',
          fontWeight: 600,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '6px',
          marginTop: '12px',
          transition: 'transform 0.2s',
        }}
        onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.02)')}
        onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
      >
        <span>🔗</span>
        分享脑状态摘要
      </button>

      {showPanel && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
        }}>
          <div style={{
            background: '#fff',
            padding: '24px',
            borderRadius: '12px',
            width: '380px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h4 style={{ margin: 0, fontSize: '16px', color: '#333', display: 'flex', alignItems: 'center', gap: '8px' }}>
                🔗 分享脑状态摘要
              </h4>
              <button
                onClick={handleClose}
                style={{ background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', color: '#999' }}
              >
                ✕
              </button>
            </div>

            <div style={{
              padding: '14px',
              borderRadius: '10px',
              background: `linear-gradient(135deg, ${brainState.statusColor}12, ${brainState.statusColor}06)`,
              border: `1px solid ${brainState.statusColor}40`,
              marginBottom: '16px',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '11px', color: '#666', marginBottom: '4px' }}>当前脑状态</div>
                  <div style={{ fontSize: '24px', fontWeight: 800, color: brainState.statusColor }}>
                    {brainState.statusLabel}
                  </div>
                </div>
                <div style={{ textAlign: 'right', fontSize: '12px', color: '#666' }}>
                  <div>🎯 专注 {brainState.focus.toFixed(1)}</div>
                  <div>🍃 放松 {brainState.relaxation.toFixed(1)}</div>
                  <div>😴 疲劳 {brainState.fatigue.toFixed(1)}</div>
                </div>
              </div>
            </div>

            <textarea
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="添加备注（可选）"
              style={{
                width: '100%',
                padding: '10px 12px',
                border: '1px solid #e0e0e0',
                borderRadius: '8px',
                fontSize: '13px',
                marginBottom: '16px',
                boxSizing: 'border-box',
                resize: 'vertical',
                minHeight: '60px',
                fontFamily: 'inherit',
              }}
            />

            {!shareLink ? (
              <button
                onClick={handleCreate}
                disabled={shareCreating}
                style={{
                  width: '100%',
                  padding: '12px',
                  background: shareCreating ? '#ccc' : 'linear-gradient(135deg, #1565c0, #0d47a1)',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: 600,
                  cursor: shareCreating ? 'not-allowed' : 'pointer',
                }}
              >
                {shareCreating ? '生成中...' : '生成分享链接'}
              </button>
            ) : (
              <div>
                <div style={{
                  padding: '10px 12px',
                  background: '#f5f7fa',
                  border: '1px solid #e0e0e0',
                  borderRadius: '8px',
                  fontSize: '12px',
                  color: '#333',
                  wordBreak: 'break-all',
                  marginBottom: '10px',
                  fontFamily: 'monospace',
                }}>
                  {shareLink}
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    onClick={handleCopy}
                    style={{
                      flex: 1,
                      padding: '10px',
                      background: copied ? '#388e3c' : '#1565c0',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '8px',
                      fontSize: '13px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {copied ? '✓ 已复制' : '📋 复制链接'}
                  </button>
                  <button
                    onClick={handleClose}
                    style={{
                      padding: '10px 16px',
                      background: '#f5f5f5',
                      color: '#666',
                      border: 'none',
                      borderRadius: '8px',
                      fontSize: '13px',
                      cursor: 'pointer',
                    }}
                  >
                    关闭
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
