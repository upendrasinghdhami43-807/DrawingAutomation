import type { ComponentProps, Ref } from "react";

import { lerp, onSheet, polar, SHEET, type Placement } from "@/lib/lesson/geometry";
import type { Frame } from "@/lib/lesson/timeline";
import type { Action, Point } from "@/lib/lesson/types";

const INK = "#111827";
const GUIDE = "#6b7280";
const DIMENSION = "#1d4ed8";

type Project = (point: Point) => Point;

function arcPath(
  action: Extract<Action, { type: "draw.arc" }>,
  progress: number,
  project: Project,
  scale: number,
) {
  const sweep = (action.end_angle - action.start_angle) * progress;
  const [x1, y1] = project(polar(action.center, action.radius, action.start_angle));
  const [x2, y2] = project(polar(action.center, action.radius, action.start_angle + sweep));
  const radius = action.radius * scale;
  return `M ${x1} ${y1} A ${radius} ${radius} 0 ${sweep > 180 ? 1 : 0} 0 ${x2} ${y2}`;
}

function Shape({
  action,
  progress,
  project,
  scale,
}: {
  action: Action;
  progress: number;
  project: Project;
  scale: number;
}) {
  switch (action.type) {
    case "draw.segment": {
      const [x1, y1] = project(action.from);
      const [x2, y2] = project(lerp(action.from, action.to, progress));
      const guide = action.style === "construction";
      return (
        <line
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          stroke={guide ? GUIDE : INK}
          strokeWidth={guide ? 0.25 : 0.55}
          strokeLinecap="round"
        />
      );
    }
    case "draw.arc":
      return (
        <path d={arcPath(action, progress, project, scale)} fill="none" stroke={GUIDE} strokeWidth={0.25} />
      );
    case "draw.point": {
      const [x, y] = project(action.at);
      return (
        <g opacity={progress}>
          <circle cx={x} cy={y} r={0.6} fill={INK} />
          <text
            x={x + action.label_offset[0]}
            y={y - action.label_offset[1]}
            fontSize={3.8}
            fill={INK}
            textAnchor="middle"
            dominantBaseline="middle"
            fontFamily="sans-serif"
          >
            {action.label}
          </text>
        </g>
      );
    }
    case "draw.dimension": {
      const level: Project = ([x, y]) => project([x, y + action.offset]);
      const [x1, y] = level(action.from);
      const [full] = level(action.to);
      const x2 = x1 + (full - x1) * progress;
      return (
        <g stroke={DIMENSION} strokeWidth={0.2} fill={DIMENSION}>
          <line x1={x1} y1={project(action.from)[1] + 1} x2={x1} y2={y + 1.5} />
          <line x1={full} y1={project(action.to)[1] + 1} x2={full} y2={y + 1.5} opacity={progress} />
          <line x1={x1} y1={y} x2={x2} y2={y} />
          <path d={`M ${x1} ${y} l 2.4 -0.8 v 1.6 z M ${x2} ${y} l -2.4 -0.8 v 1.6 z`} stroke="none" />
          <text
            x={(x1 + full) / 2}
            y={y - 1.2}
            fontSize={3.2}
            textAnchor="middle"
            stroke="none"
            fontFamily="sans-serif"
            opacity={progress}
          >
            {action.text}
          </text>
        </g>
      );
    }
  }
}

const angleOf = ([x1, y1]: Point, [x2, y2]: Point) => (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;

function Pencil({ at: [x, y] }: { at: Point }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(35)`}>
      <path d="M0 0 L1.2 -4 H-1.2 Z" fill="#1f2937" />
      <rect x={-1.2} y={-20} width={2.4} height={16} fill="#f59e0b" />
    </g>
  );
}

/** Ruler, set square or compass shown beside the line being drawn. */
function Instrument({
  action,
  progress,
  project,
}: {
  action: Action;
  progress: number;
  project: Project;
}) {
  if (action.type === "draw.arc") {
    const center = project(action.center);
    const angle = action.start_angle + (action.end_angle - action.start_angle) * progress;
    const tip = project(polar(action.center, action.radius, angle));
    const [mx, my] = lerp(center, tip, 0.5);
    const hinge: Point = [mx, my - 16];
    return (
      <g data-tool stroke="#475569" strokeWidth={0.8} opacity={0.85}>
        <line x1={hinge[0]} y1={hinge[1]} x2={center[0]} y2={center[1]} />
        <line x1={hinge[0]} y1={hinge[1]} x2={tip[0]} y2={tip[1]} />
        <circle cx={hinge[0]} cy={hinge[1]} r={1.6} fill="#f59e0b" />
        <line x1={hinge[0]} y1={hinge[1]} x2={hinge[0]} y2={hinge[1] - 5} />
      </g>
    );
  }
  if (action.type !== "draw.segment") return null;

  const start = project(action.from);
  const end = project(action.to);
  const head = lerp(start, end, progress);
  const length = Math.hypot(end[0] - start[0], end[1] - start[1]);
  return (
    <g data-tool>
      <g transform={`translate(${start[0]} ${start[1]}) rotate(${angleOf(start, end)})`} opacity={0.55}>
        {action.tool === "set_square" ? (
          <path
            d="M0 0.8 H48 L0 28.5 Z M6 5 V19 L30 5 Z"
            fillRule="evenodd"
            fill="#7dd3fc"
            stroke="#0369a1"
            strokeWidth={0.3}
          />
        ) : (
          <g stroke="#92400e" strokeWidth={0.2}>
            <rect x={-4} y={0.8} width={length + 8} height={9} fill="#fde68a" />
            {Array.from({ length: Math.floor(length / 5) + 1 }, (_, i) => (
              <line key={i} x1={i * 5} y1={0.8} x2={i * 5} y2={i % 2 === 0 ? 4 : 2.8} />
            ))}
          </g>
        )}
      </g>
      <Pencil at={head} />
    </g>
  );
}

type BoardProps = ComponentProps<"svg"> & {
  ref?: Ref<SVGSVGElement>;
  frame: Frame;
  placement: Placement;
  showTools: boolean;
  title: string;
  scaleLabel: string;
};

export function Board({ frame, placement, showTools, title, scaleLabel, ...svg }: BoardProps) {
  const project: Project = (point) => {
    const [x, y] = onSheet(point, placement);
    return [x, SHEET.height - y];
  };
  const { border, width, height, titleBlock } = SHEET;
  const blockTop = height - border - titleBlock;

  return (
    <svg xmlns="http://www.w3.org/2000/svg" role="img" {...svg}>
      <rect width={width} height={height} fill="#fbfbf7" />
      <g stroke={INK} fill="none" strokeWidth={0.4}>
        <rect x={border} y={border} width={width - 2 * border} height={height - 2 * border} />
        <path d={`M ${border} ${blockTop} H ${width - border} M 200 ${blockTop} v ${titleBlock} M 250 ${blockTop} v ${titleBlock}`} />
      </g>
      <g fontSize={4.2} fill={INK} fontFamily="sans-serif">
        <text x={border + 4} y={blockTop + 10}>
          {title}
        </text>
        <text x={204} y={blockTop + 10}>
          DrawingAutomation
        </text>
        <text x={254} y={blockTop + 10}>
          {scaleLabel}
        </text>
      </g>
      {frame.done.map((action) => (
        <Shape key={action.id} action={action} progress={1} project={project} scale={placement.scale} />
      ))}
      {frame.current && (
        <g>
          {showTools && <Instrument {...frame.current} project={project} />}
          <Shape {...frame.current} project={project} scale={placement.scale} />
        </g>
      )}
    </svg>
  );
}
