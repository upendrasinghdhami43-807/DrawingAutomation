"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";

import { SHEET, type View } from "@/lib/lesson/geometry";

const whole: View = { x: 0, y: 0, width: SHEET.width, height: SHEET.height };

/** Zoom and pan of the sheet, expressed as the SVG viewBox in millimetres. */
export function useZoom(initial: View | null) {
  const svg = useRef<SVGSVGElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  // Null until the student zooms or pans.
  const [chosen, setView] = useState<View | null>(null);
  const home = initial ?? whole;
  const view = chosen ?? home;
  const homeRef = useRef(home);
  useEffect(() => {
    homeRef.current = home;
  });

  const toSheet = (clientX: number, clientY: number) => {
    const matrix = svg.current?.getScreenCTM();
    return matrix ? new DOMPoint(clientX, clientY).matrixTransform(matrix.inverse()) : null;
  };

  const zoom = useCallback((factor: number, at?: { x: number; y: number }) => {
    setView((previous) => {
      const current = previous ?? homeRef.current;
      const width = Math.min(SHEET.width * 1.5, Math.max(40, current.width / factor));
      const ratio = width / current.width;
      const center = at ?? { x: current.x + current.width / 2, y: current.y + current.height / 2 };
      return {
        x: center.x - (center.x - current.x) * ratio,
        y: center.y - (center.y - current.y) * ratio,
        width,
        height: current.height * ratio,
      };
    });
  }, []);

  useEffect(() => {
    const element = svg.current;
    if (!element) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      zoom(event.deltaY < 0 ? 1.15 : 1 / 1.15, toSheet(event.clientX, event.clientY) ?? undefined);
    };
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  }, [zoom]);

  const handlers = {
    onPointerDown: (event: PointerEvent<SVGSVGElement>) => {
      drag.current = { x: event.clientX, y: event.clientY };
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    onPointerMove: (event: PointerEvent<SVGSVGElement>) => {
      const from = drag.current;
      const scale = svg.current?.getScreenCTM()?.a;
      if (!from || !scale) return;
      const dx = (event.clientX - from.x) / scale;
      const dy = (event.clientY - from.y) / scale;
      drag.current = { x: event.clientX, y: event.clientY };
      setView((previous) => {
        const current = previous ?? homeRef.current;
        return { ...current, x: current.x - dx, y: current.y - dy };
      });
    },
    onPointerUp: () => {
      drag.current = null;
    },
  };

  return {
    svg,
    viewBox: `${view.x} ${view.y} ${view.width} ${view.height}`,
    zoom,
    fit: () => setView(whole),
    handlers,
  };
}
