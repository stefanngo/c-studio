import React from 'react';

/**
 * Shared editorial SVG tokens mapped directly to C Studio's Warm Editorial Paper & Graphite CSS variables.
 * Follows /diagram-design rules: 4px grid, orthogonal r=8 elbows, paper-masked arrow labels, 1 focal accent.
 */
export const SVG_TOKENS = {
  paper: 'var(--bg-surface)',
  paper2: 'var(--bg-subtle)',
  ink: 'var(--text-primary)',
  muted: 'var(--text-secondary)',
  soft: 'var(--text-muted)',
  rule: 'var(--border)',
  ruleStrong: 'var(--border-strong)',
  accent: 'var(--accent)',
  accentTint: 'var(--accent-soft)',
  pass: 'var(--pass)',
  passTint: 'var(--pass-soft)',
  warn: 'var(--warn)',
  warnTint: 'var(--warn-soft)',
  fail: 'var(--fail)',
  failTint: 'var(--fail-soft)',
  link: 'var(--violet)',
  linkTint: 'var(--violet-soft)',
  sans: '"Geist", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  mono: '"Geist Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
  serif: '"Instrument Serif", Georgia, serif',
} as const;

export const SvgMarkerDefs: React.FC<{ prefix: string }> = ({ prefix }) => (
  <defs>
    <marker
      id={`${prefix}-arrow`}
      viewBox="0 0 10 10"
      refX="9"
      refY="5"
      markerWidth="6"
      markerHeight="6"
      orient="auto-start-reverse"
    >
      <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill={SVG_TOKENS.muted} />
    </marker>
    <marker
      id={`${prefix}-arrow-accent`}
      viewBox="0 0 10 10"
      refX="9"
      refY="5"
      markerWidth="6"
      markerHeight="6"
      orient="auto-start-reverse"
    >
      <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill={SVG_TOKENS.accent} />
    </marker>
    <marker
      id={`${prefix}-arrow-fail`}
      viewBox="0 0 10 10"
      refX="9"
      refY="5"
      markerWidth="6"
      markerHeight="6"
      orient="auto-start-reverse"
    >
      <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill={SVG_TOKENS.fail} />
    </marker>
    <marker
      id={`${prefix}-arrow-pass`}
      viewBox="0 0 10 10"
      refX="9"
      refY="5"
      markerWidth="6"
      markerHeight="6"
      orient="auto-start-reverse"
    >
      <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill={SVG_TOKENS.pass} />
    </marker>
  </defs>
);

/**
 * Orthogonal rounded-elbow path builder (4px grid friendly, r=8 default).
 * Accepts an array of [x, y] waypoints that move strictly horizontally or vertically.
 */
export function buildOrthoPath(points: [number, number][], radius = 8): string {
  if (points.length < 2) return '';
  if (points.length === 2) {
    return `M ${points[0][0]} ${points[0][1]} L ${points[1][0]} ${points[1][1]}`;
  }

  let d = `M ${points[0][0]} ${points[0][1]}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [px, py] = points[i - 1];
    const [cx, cy] = points[i];
    const [nx, ny] = points[i + 1];

    const dx1 = cx - px;
    const dy1 = cy - py;
    const len1 = Math.hypot(dx1, dy1);
    const dx2 = nx - cx;
    const dy2 = ny - cy;
    const len2 = Math.hypot(dx2, dy2);

    const r = Math.min(radius, len1 / 2, len2 / 2);
    if (r <= 0.5) {
      d += ` L ${cx} ${cy}`;
      continue;
    }

    const bx = cx - (dx1 / len1) * r;
    const by = cy - (dy1 / len1) * r;
    const ax = cx + (dx2 / len2) * r;
    const ay = cy + (dy2 / len2) * r;

    d += ` L ${bx} ${by} Q ${cx} ${cy} ${ax} ${ay}`;
  }

  const last = points[points.length - 1];
  d += ` L ${last[0]} ${last[1]}`;
  return d;
}

/** Opaque paper-masked arrow label (per /diagram-design §6 rule 2 & 6) */
export const SvgArrowLabel: React.FC<{
  x: number;
  y: number;
  text: string;
  accent?: boolean;
  fail?: boolean;
}> = ({ x, y, text, accent, fail }) => {
  const width = Math.max(36, Math.ceil((text.length * 5.6 + 12) / 4) * 4);
  const height = 16;
  const fill = fail ? SVG_TOKENS.fail : accent ? SVG_TOKENS.accent : SVG_TOKENS.soft;
  return (
    <g>
      <rect
        x={x - width / 2}
        y={y - height / 2}
        width={width}
        height={height}
        rx={3}
        fill={SVG_TOKENS.paper}
      />
      <text
        x={x}
        y={y + 3}
        textAnchor="middle"
        fontFamily={SVG_TOKENS.mono}
        fontSize={8.5}
        fontWeight={500}
        letterSpacing="0.06em"
        fill={fill}
      >
        {text.toUpperCase()}
      </text>
    </g>
  );
};

/** Clean editorial node box with opaque paper mask behind it */
export const SvgNodeBox: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  tag?: string;
  title: string;
  sublabel?: string;
  variant?: 'default' | 'focal' | 'store' | 'pass' | 'fail' | 'dashed';
  onClick?: () => void;
}> = ({ x, y, w, h, tag, title, sublabel, variant = 'default', onClick }) => {
  let fill: string = SVG_TOKENS.paper;
  let stroke: string = SVG_TOKENS.ink;
  let strokeWidth = 1;
  let strokeDasharray: string | undefined;
  let tagFill: string = SVG_TOKENS.paper2;
  let tagInk: string = SVG_TOKENS.soft;

  if (variant === 'focal') {
    fill = SVG_TOKENS.accentTint;
    stroke = SVG_TOKENS.accent;
    strokeWidth = 1.4;
    tagFill = SVG_TOKENS.accent;
    tagInk = '#F9FAF7';
  } else if (variant === 'store') {
    fill = SVG_TOKENS.paper2;
    stroke = SVG_TOKENS.ruleStrong;
  } else if (variant === 'pass') {
    fill = SVG_TOKENS.passTint;
    stroke = SVG_TOKENS.pass;
    strokeWidth = 1.2;
    tagFill = SVG_TOKENS.pass;
    tagInk = '#F9FAF7';
  } else if (variant === 'fail') {
    fill = SVG_TOKENS.failTint;
    stroke = SVG_TOKENS.fail;
    strokeWidth = 1.4;
    tagFill = SVG_TOKENS.fail;
    tagInk = '#F9FAF7';
  } else if (variant === 'dashed') {
    fill = SVG_TOKENS.paper;
    stroke = SVG_TOKENS.ruleStrong;
    strokeDasharray = '4 3';
  }

  const tagWidth = tag ? Math.max(36, Math.ceil((tag.length * 5.2 + 12) / 4) * 4) : 0;

  return (
    <g
      onClick={onClick}
      style={onClick ? { cursor: 'pointer' } : undefined}
    >
      {/* Opaque paper mask prevents underlying arrows from bleeding through */}
      <rect x={x} y={y} width={w} height={h} rx={6} fill={SVG_TOKENS.paper} />
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={6}
        fill={fill}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeDasharray={strokeDasharray}
      />
      {tag && (
        <g>
          <rect x={x + 10} y={y + 8} width={tagWidth} height={15} rx={2} fill={tagFill} />
          <text
            x={x + 10 + tagWidth / 2}
            y={y + 18.5}
            textAnchor="middle"
            fontFamily={SVG_TOKENS.mono}
            fontSize={7.5}
            fontWeight={600}
            letterSpacing="0.08em"
            fill={tagInk}
          >
            {tag.toUpperCase()}
          </text>
        </g>
      )}
      <text
        x={x + 10}
        y={tag ? y + 40 : y + Math.round(h / 2) - (sublabel ? 2 : -4)}
        fontFamily={SVG_TOKENS.sans}
        fontSize={12}
        fontWeight={600}
        fill={SVG_TOKENS.ink}
      >
        {title}
      </text>
      {sublabel && (
        <text
          x={x + 10}
          y={tag ? y + 55 : y + Math.round(h / 2) + 13}
          fontFamily={SVG_TOKENS.mono}
          fontSize={9.5}
          fill={SVG_TOKENS.muted}
        >
          {sublabel}
        </text>
      )}
    </g>
  );
};
