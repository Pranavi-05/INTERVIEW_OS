import { useEffect, useRef } from "react";

export function CanvasBoard() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) {
      return undefined;
    }

    const ctx = canvas.getContext("2d");
    let drawing = false;

    function getPoint(event) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top
      };
    }

    function handleDown(event) {
      drawing = true;
      const point = getPoint(event);
      ctx.beginPath();
      ctx.moveTo(point.x, point.y);
    }

    function handleMove(event) {
      if (!drawing) {
        return;
      }
      const point = getPoint(event);
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#7dd3fc";
      ctx.lineTo(point.x, point.y);
      ctx.stroke();
    }

    function handleUp() {
      drawing = false;
    }

    canvas.addEventListener("pointerdown", handleDown);
    canvas.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);

    return () => {
      canvas.removeEventListener("pointerdown", handleDown);
      canvas.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
    };
  }, []);

  return <canvas ref={ref} width={900} height={280} className="w-full rounded-3xl border border-white/10 bg-slate-950/70" />;
}
