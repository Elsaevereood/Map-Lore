'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  Sparkles,
  Send,
  ChevronDown,
  ChevronUp,
  Loader2,
  X,
  Check,
  AlertCircle,
} from 'lucide-react';
import { parseCommand } from './CommandParser';
import { useMapStore } from '@/stores/useMapStore';

/* ─────────────────────────────────────────────
 *  CommandInput — AI command text input panel.
 *  Glassmorphism floating panel with command
 *  history, quick-command chips, and feedback.
 * ───────────────────────────────────────────── */

interface CommandHistoryItem {
  id: number;
  text: string;
  status: 'success' | 'error';
  timestamp: number;
}

const QUICK_COMMANDS = [
  'highlight India in red',
  'zoom to Europe',
  'add label "ROME" at Rome',
  'draw arrow from Athens to Rome',
  'highlight China in blue',
  'zoom to Middle East',
];

export default function CommandInput() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [history, setHistory] = useState<CommandHistoryItem[]>([]);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const historyIdRef = useRef(0);

  /* ── Clear feedback after delay ── */
  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(null), 4000);
    return () => clearTimeout(timer);
  }, [feedback]);

  /* ── Execute command ── */
  const executeCommand = useCallback(
    async (commandText: string) => {
      if (!commandText.trim()) return;

      setIsLoading(true);
      setFeedback(null);

      try {
        const commands = await parseCommand(commandText.trim());

        // Execute each command
        for (const cmd of commands) {
          const store = useMapStore.getState();

          switch (cmd.action) {
            case 'highlight': {
              if (cmd.target && cmd.color) {
                const id = Math.random().toString(36).substr(2, 9);
                store.addElement({
                  id,
                  type: 'highlight',
                  name: `${cmd.target} Highlight`,
                  visible: true,
                  locked: false,
                  countryCode: cmd.target.toUpperCase().slice(0, 3),
                  countryName: cmd.target,
                  fillColor: cmd.color,
                  fillOpacity: cmd.opacity ?? 0.7,
                  borderColor: '#ffffff',
                  borderWidth: 1,
                  borderStyle: 'solid',
                  opacity: 1,
                  zIndex: 1,
                  createdAt: Date.now(),
                  featureId: '',
                  blendMode: 'normal',
                  dropShadow: false,
                });
              }
              break;
            }

            case 'remove-highlight': {
              if (cmd.target) {
                const el = store.elements.find(
                  (e) =>
                    e.type === 'highlight' &&
                    e.name.toLowerCase().includes(cmd.target!.toLowerCase())
                );
                if (el) store.removeElement(el.id);
              }
              break;
            }

            case 'zoom': {
              if (store.mapInstance && cmd.zoom) {
                store.mapInstance.flyTo({
                  zoom: cmd.zoom,
                  duration: 1500,
                });
              }
              break;
            }

            case 'label': {
              if (cmd.text && cmd.target) {
                const id = Math.random().toString(36).substr(2, 9);
                store.addElement({
                  id,
                  type: 'label',
                  name: `Label: ${cmd.text}`,
                  visible: true,
                  locked: false,
                  text: cmd.text,
                  opacity: 1,
                  zIndex: 2,
                  createdAt: Date.now(),
                  labelType: 'text',
                  coordinates: [0, 0],
                  letterSpacing: 0,
                  textShadow: true,
                  padding: 4,
                  animation: null,
                  fontFamily: "'EB Garamond', serif",
                  fontSize: 18,
                  fontWeight: 'bold',
                  color: cmd.color || '#ffffff',
                  rotation: 0,
                  backgroundColor: null,
                });
              }
              break;
            }

            case 'arrow': {
              if (cmd.from && cmd.to) {
                const id = Math.random().toString(36).substr(2, 9);
                store.addElement({
                  id,
                  type: 'arrow',
                  name: `Arrow: ${cmd.from} → ${cmd.to}`,
                  visible: true,
                  locked: false,
                  points: [
                    [0, 0],
                    [10, 10],
                  ],
                  arrowStyle: (cmd.style as 'straight' | 'dashed' | 'multi-point') || 'straight',
                  color: cmd.color || '#c2652a',
                  width: 2,
                  lineStyle: 'solid',
                  opacity: 1,
                  zIndex: 1,
                  createdAt: Date.now(),
                  arrowheadStyle: 'filled',
                  glowEffect: false,
                  drawProgress: 100,
                });
              }
              break;
            }

            case 'camera': {
              if (store.mapInstance) {
                const opts: Record<string, number> = {};
                if (cmd.rotation !== undefined) opts.bearing = cmd.rotation;
                if (cmd.pitch !== undefined) opts.pitch = cmd.pitch;
                store.mapInstance.flyTo({
                  ...opts,
                  duration: 1200,
                });
              }
              break;
            }

            default:
              break;
          }
        }

        // Success
        historyIdRef.current += 1;
        setHistory((prev) => [
          {
            id: historyIdRef.current,
            text: commandText,
            status: 'success' as const,
            timestamp: Date.now(),
          },
          ...prev.slice(0, 9),
        ]);
        setFeedback({
          type: 'success',
          message: `Executed ${commands.length} command${commands.length > 1 ? 's' : ''}`,
        });
        setInput('');
      } catch (err) {
        historyIdRef.current += 1;
        setHistory((prev) => [
          {
            id: historyIdRef.current,
            text: commandText,
            status: 'error' as const,
            timestamp: Date.now(),
          },
          ...prev.slice(0, 9),
        ]);
        setFeedback({
          type: 'error',
          message: err instanceof Error ? err.message : 'Command failed',
        });
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  /* ── Submit handler ── */
  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      executeCommand(input);
    },
    [input, executeCommand]
  );

  /* ── Quick command click ── */
  const handleQuickCommand = useCallback(
    (cmd: string) => {
      setInput(cmd);
      executeCommand(cmd);
    },
    [executeCommand]
  );

  return (
    <div style={styles.container}>
      {/* ── Header ── */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        style={styles.header}
      >
        <div style={styles.headerLeft}>
          <Sparkles size={14} style={{ color: '#c2652a' }} />
          <span style={styles.headerTitle}>AI Commands</span>
        </div>
        {isCollapsed ? (
          <ChevronDown size={14} style={{ opacity: 0.5 }} />
        ) : (
          <ChevronUp size={14} style={{ opacity: 0.5 }} />
        )}
      </button>

      {!isCollapsed && (
        <div style={styles.body}>
          {/* ── Input ── */}
          <form onSubmit={handleSubmit} style={styles.inputRow}>
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type a command... (e.g., 'highlight India in red')"
              style={styles.input}
              disabled={isLoading}
            />
            <button
              type="submit"
              style={{
                ...styles.sendBtn,
                opacity: isLoading || !input.trim() ? 0.4 : 1,
              }}
              disabled={isLoading || !input.trim()}
            >
              {isLoading ? (
                <Loader2
                  size={14}
                  style={{ animation: 'spin 1s linear infinite' }}
                />
              ) : (
                <Send size={14} />
              )}
            </button>
          </form>

          {/* ── Feedback Toast ── */}
          {feedback && (
            <div
              style={{
                ...styles.feedback,
                ...(feedback.type === 'success'
                  ? styles.feedbackSuccess
                  : styles.feedbackError),
              }}
            >
              {feedback.type === 'success' ? (
                <Check size={12} />
              ) : (
                <AlertCircle size={12} />
              )}
              <span>{feedback.message}</span>
            </div>
          )}

          {/* ── Quick Commands ── */}
          <div style={styles.quickSection}>
            <span style={styles.quickLabel}>Quick:</span>
            <div style={styles.chipGrid}>
              {QUICK_COMMANDS.map((cmd) => (
                <button
                  key={cmd}
                  onClick={() => handleQuickCommand(cmd)}
                  style={styles.chip}
                  disabled={isLoading}
                >
                  {cmd}
                </button>
              ))}
            </div>
          </div>

          {/* ── History ── */}
          {history.length > 0 && (
            <div style={styles.historySection}>
              <span style={styles.historyLabel}>History</span>
              <div style={styles.historyList}>
                {history.map((item) => (
                  <button
                    key={item.id}
                    style={{
                      ...styles.historyItem,
                      borderLeftColor:
                        item.status === 'success' ? '#2ecc71' : '#e74c3c',
                    }}
                    onClick={() => {
                      setInput(item.text);
                      inputRef.current?.focus();
                    }}
                  >
                    <span style={styles.historyText}>{item.text}</span>
                    <X
                      size={10}
                      style={{ opacity: 0.3, flexShrink: 0 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setHistory((prev) =>
                          prev.filter((h) => h.id !== item.id)
                        );
                      }}
                    />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Spin animation */}
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

/* ─── Styles ─── */

const styles: Record<string, React.CSSProperties> = {
  container: {
    background: 'rgba(22,22,26,0.85)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    border: '1px solid rgba(194,101,42,0.15)',
    borderRadius: 10,
    overflow: 'hidden',
    fontFamily: "'Inter', sans-serif",
  },

  /* Header */
  header: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '10px 12px',
    background: 'rgba(255,255,255,0.03)',
    border: 'none',
    borderBottom: '1px solid rgba(255,255,255,0.05)',
    cursor: 'pointer',
    color: '#e8e8e8',
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 12,
    fontWeight: 600,
    letterSpacing: '0.3px',
  },

  /* Body */
  body: {
    padding: 12,
    display: 'flex',
    flexDirection: 'column' as const,
    gap: 10,
  },

  /* Input */
  inputRow: {
    display: 'flex',
    gap: 6,
  },
  input: {
    flex: 1,
    height: 34,
    padding: '0 10px',
    background: 'rgba(0,0,0,0.3)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: 6,
    color: '#e0e0e0',
    fontSize: 12,
    fontFamily: "'Inter', sans-serif",
    outline: 'none',
    transition: 'border-color 0.2s ease',
  },
  sendBtn: {
    width: 34,
    height: 34,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: '#c2652a',
    border: 'none',
    borderRadius: 6,
    color: '#fff',
    cursor: 'pointer',
    transition: 'opacity 0.15s ease, transform 0.15s ease',
  },

  /* Feedback */
  feedback: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    padding: '6px 10px',
    borderRadius: 6,
    fontSize: 11,
    fontWeight: 500,
    animation: 'fadeIn 0.2s ease',
  },
  feedbackSuccess: {
    background: 'rgba(46,204,113,0.12)',
    color: '#2ecc71',
    border: '1px solid rgba(46,204,113,0.2)',
  },
  feedbackError: {
    background: 'rgba(231,76,60,0.12)',
    color: '#e74c3c',
    border: '1px solid rgba(231,76,60,0.2)',
  },

  /* Quick Commands */
  quickSection: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: 6,
  },
  quickLabel: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.3)',
    textTransform: 'uppercase' as const,
    letterSpacing: '0.5px',
  },
  chipGrid: {
    display: 'flex',
    flexWrap: 'wrap' as const,
    gap: 4,
  },
  chip: {
    padding: '4px 8px',
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: 12,
    color: 'rgba(255,255,255,0.55)',
    fontSize: 10,
    cursor: 'pointer',
    transition: 'all 0.15s ease',
    fontFamily: "'Inter', sans-serif",
    whiteSpace: 'nowrap' as const,
  },

  /* History */
  historySection: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: 4,
    borderTop: '1px solid rgba(255,255,255,0.05)',
    paddingTop: 8,
  },
  historyLabel: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.25)',
    textTransform: 'uppercase' as const,
    letterSpacing: '0.5px',
  },
  historyList: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: 3,
    maxHeight: 120,
    overflowY: 'auto' as const,
  },
  historyItem: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
    padding: '4px 8px',
    background: 'rgba(255,255,255,0.03)',
    border: 'none',
    borderLeft: '2px solid',
    borderRadius: 3,
    cursor: 'pointer',
    color: 'rgba(255,255,255,0.5)',
    fontSize: 11,
    textAlign: 'left' as const,
    fontFamily: "'Inter', sans-serif",
    transition: 'background 0.15s ease',
  },
  historyText: {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap' as const,
    flex: 1,
  },
};
