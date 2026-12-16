import React from 'react';

/**
 * SimpleBarChart
 * -------------------------------------------------------------
 * Beginner-friendly horizontal/vertical bar chart built using
 * clean React + CSS + SVG (no heavy external chart libraries).
 * Easy for college students to understand and explain in viva.
 *
 * Props:
 * - title: Chart heading
 * - items: Array of { label, value, maxValue (default 100), color, subtitle }
 */
export function SimpleBarChart({ title, subtitle, items = [], unit = '%' }) {
  return (
    <div className="card">
      {title && (
        <div style={{ marginBottom: '16px' }}>
          <h3 style={{ margin: 0, color: 'var(--primary-dark)', fontSize: '1.15rem' }}>{title}</h3>
          {subtitle && (
            <p style={{ margin: '4px 0 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              {subtitle}
            </p>
          )}
        </div>
      )}

      {items.length === 0 ? (
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No chart data available yet.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {items.map((item, index) => {
            const max = item.maxValue || 100;
            const percent = Math.max(0, Math.min(100, Math.round((item.value / max) * 100)));
            const barColor =
              item.color ||
              (percent >= 85 ? '#16a34a' : percent >= 75 ? '#2563eb' : percent >= 60 ? '#f59e0b' : '#dc2626');

            return (
              <div key={item.label + index}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', marginBottom: '5px', gap: '8px' }}>
                  <span style={{ fontWeight: '600', color: 'var(--primary-dark)' }}>
                    {item.label}
                    {item.subtitle && (
                      <span style={{ fontWeight: '400', color: 'var(--text-muted)', marginLeft: '6px', fontSize: '0.8rem' }}>
                        ({item.subtitle})
                      </span>
                    )}
                  </span>
                  <span style={{ fontWeight: '700', color: barColor, whiteSpace: 'nowrap' }}>
                    {item.value}{unit}
                  </span>
                </div>
                <div
                  style={{
                    width: '100%',
                    height: '12px',
                    backgroundColor: 'var(--bg-cream)',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    border: '1px solid var(--border-color)',
                  }}
                >
                  <div
                    style={{
                      width: `${percent}%`,
                      height: '100%',
                      backgroundColor: barColor,
                      borderRadius: '8px',
                      transition: 'width 0.4s ease',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/**
 * SimpleTrendChart
 * -------------------------------------------------------------
 * Clean SVG line/area chart to show semester-wise improvement trends
 * or quiz score progression over time.
 *
 * Props:
 * - title: Chart heading
 * - points: Array of { label, value, tooltip }
 * - maxValue: Maximum Y-axis value (default 100)
 */
export function SimpleTrendChart({ title, subtitle, points = [], maxValue = 100, unit = '%' }) {
  if (points.length === 0) {
    return (
      <div className="card">
        {title && <h3 style={{ margin: '0 0 8px 0', color: 'var(--primary-dark)' }}>{title}</h3>}
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No trend data available yet.</p>
      </div>
    );
  }

  const width = 560;
  const height = 210;
  const padX = 44;
  const padTop = 24;
  const padBottom = 38;
  const chartW = width - padX * 2;
  const chartH = height - padTop - padBottom;

  const coords = points.map((p, idx) => {
    const x = points.length === 1 ? padX + chartW / 2 : padX + (idx / (points.length - 1)) * chartW;
    const ratio = Math.max(0, Math.min(1, p.value / maxValue));
    const y = padTop + chartH - ratio * chartH;
    return { ...p, x, y };
  });

  const polylinePoints = coords.map((c) => `${c.x},${c.y}`).join(' ');
  const areaPoints =
    coords.length > 0
      ? `${coords[0].x},${padTop + chartH} ${polylinePoints} ${coords[coords.length - 1].x},${padTop + chartH}`
      : '';

  return (
    <div className="card">
      {title && (
        <div style={{ marginBottom: '12px' }}>
          <h3 style={{ margin: 0, color: 'var(--primary-dark)', fontSize: '1.15rem' }}>{title}</h3>
          {subtitle && (
            <p style={{ margin: '4px 0 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              {subtitle}
            </p>
          )}
        </div>
      )}

      <div style={{ width: '100%', overflowX: 'auto' }}>
        <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', minWidth: '340px', height: 'auto', display: 'block' }}>
          {/* Horizontal grid lines (0%, 50%, 100%) */}
          {[0, 0.5, 1].map((step) => {
            const yPos = padTop + chartH - step * chartH;
            const labelVal = Math.round(step * maxValue);
            return (
              <g key={step}>
                <line x1={padX} y1={yPos} x2={width - padX} y2={yPos} stroke="#e2e8f0" strokeDasharray="4 4" />
                <text x={padX - 8} y={yPos + 4} textAnchor="end" fontSize="11" fill="#64748b">
                  {labelVal}
                </text>
              </g>
            );
          })}

          {/* Subtle shaded area */}
          {coords.length > 1 && <polygon points={areaPoints} fill="rgba(37, 99, 235, 0.1)" />}

          {/* Trend line */}
          {coords.length > 1 && (
            <polyline fill="none" stroke="#2563eb" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" points={polylinePoints} />
          )}

          {/* Data points & labels */}
          {coords.map((pt, idx) => (
            <g key={pt.label + idx}>
              <circle cx={pt.x} cy={pt.y} r="5.5" fill="#2563eb" stroke="#ffffff" strokeWidth="2" />
              <text x={pt.x} y={pt.y - 11} textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">
                {pt.value}{unit}
              </text>
              <text x={pt.x} y={height - 12} textAnchor="middle" fontSize="11" fill="#475569" fontWeight="600">
                {pt.label}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}
