import React, { useEffect, useRef, useState } from "react";
import { PixelRatio, StyleSheet } from "react-native";
import { Canvas, type CanvasRef } from "react-native-wgpu";
import type { SharedValue } from "react-native-reanimated";
import { tgpu, d, std, common } from "typegpu";

interface DoorLightGPUProps {
  /** 0 → 1 as light starts leaking through the seam. */
  seam: SharedValue<number>;
  /** 0 → 1 as the doors swing open. */
  open: SharedValue<number>;
  /** Called once if WebGPU is unavailable, so the caller can rely on its own fallback. */
  onUnavailable?: () => void;
  /** Called after the first GPU frame, so the caller can hide its fallback light. */
  onReady?: () => void;
}

const Params = d.struct({
  time: d.f32,
  seam: d.f32,
  open: d.f32,
  aspect: d.f32,
});

/**
 * GPU light for the temple doors, written in TypeGPU: god rays pouring out of
 * the seam, a molten line of light down the middle, and gold dust drifting up
 * through the beams. Drawn on a transparent WebGPU canvas over the door art.
 */
export function DoorLightGPU({
  seam,
  open,
  onUnavailable,
  onReady,
}: DoorLightGPUProps) {
  const ref = useRef<CanvasRef>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let raf = 0;
    let cancelled = false;
    let destroy: (() => void) | undefined;

    (async () => {
      try {
        const root = await tgpu.init();
        if (cancelled) {
          root.destroy();
          return;
        }
        destroy = () => root.destroy();

        const ctx = ref.current?.getContext("webgpu");
        if (!ctx) throw new Error("no webgpu context");
        const canvas = ctx.canvas as unknown as {
          width: number;
          height: number;
          clientWidth: number;
          clientHeight: number;
        };
        const scale = Math.min(2, PixelRatio.get());
        canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale));
        canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale));
        const format = navigator.gpu.getPreferredCanvasFormat();
        ctx.configure({
          device: root.device,
          format,
          alphaMode: "premultiplied",
        });
        // Release the canvas before the device goes away.
        destroy = () => {
          try {
            ctx.unconfigure();
          } catch {
            // already released
          }
          root.destroy();
        };

        const params = root.createUniform(Params);

        const hash = (c: d.v2f) => {
          "use gpu";
          return std.fract(
            std.sin(std.dot(c, d.vec2f(12.9898, 78.233))) * 43758.5453,
          );
        };

        const pipeline = root.createRenderPipeline({
          vertex: common.fullScreenTriangle,
          fragment: ({ uv }) => {
            "use gpu";
            const t = params.$.time;
            const seamAmt = params.$.seam;
            const openAmt = params.$.open;

            // Centre of the light: the seam, a little above the middle.
            const p = d.vec2f((uv.x - 0.5) * params.$.aspect, uv.y - 0.5);
            const r = std.length(p);
            const angle = std.atan2(p.y, p.x);

            // Door height mask so the seam light fades at the top and bottom.
            const doorMask =
              std.smoothstep(0.05, 0.22, uv.y) *
              (1 - std.smoothstep(0.88, 1, uv.y));

            // Molten seam: razor thin while closed, widening as it opens.
            const width = std.mix(90, 10, openAmt);
            const seamLine =
              std.exp(-std.abs(uv.x - 0.5) * width) * doorMask * seamAmt;
            const flicker = 0.85 + 0.15 * std.sin(t * 7 + uv.y * 24);

            // God rays: two interfering fans, slowly turning.
            const fanA = 0.5 + 0.5 * std.sin(angle * 18 + t * 0.7);
            const fanB = 0.5 + 0.5 * std.sin(angle * 31 - t * 1.1);
            const rays = std.pow(fanA * fanB, 2.2) * std.exp(-r * 2.4);
            const rayAmt = rays * (seamAmt * 0.9 + openAmt * 1.8);

            // Gold dust drifting upward through the beams.
            const grid = d.vec2f(46, 90);
            const drifted = d.vec2f(uv.x, uv.y + t * 0.035);
            const scaled = std.mul(drifted, grid);
            const cell = std.floor(scaled);
            const local = std.sub(std.fract(scaled), d.vec2f(0.5));
            const h = hash(cell);
            const jx = (hash(std.add(cell, d.vec2f(3.1))) - 0.5) * 0.6;
            const jy = (hash(std.add(cell, d.vec2f(7.7))) - 0.5) * 0.6;
            const dist = std.length(std.sub(local, d.vec2f(jx, jy)));
            const twinkle = 0.5 + 0.5 * std.sin(t * 3 + h * 40);
            const near = std.exp(-std.abs(uv.x - 0.5) * (6 - openAmt * 4.5));
            const dust =
              std.smoothstep(0.22, 0, dist) *
              twinkle *
              std.step(0.82, h) *
              near *
              (seamAmt + openAmt);

            const gold = d.vec3f(1, 0.72, 0.36);
            const white = d.vec3f(1, 0.96, 0.86);
            const col = std.add(
              std.mul(gold, rayAmt + dust * 1.4),
              std.mul(white, seamLine * flicker * 1.6 + dust * 0.4),
            );
            const a = std.clamp(std.max(col.x, std.max(col.y, col.z)), 0, 1);
            const premul = std.min(col, d.vec3f(a));
            return d.vec4f(premul.x, premul.y, premul.z, a);
          },
          targets: { format },
        });

        const aspect = canvas.width / canvas.height;
        const start = Date.now();
        let first = true;
        const frame = () => {
          if (cancelled) return;
          params.write({
            time: (Date.now() - start) / 1000,
            seam: seam.value,
            open: open.value,
            aspect,
          });
          pipeline
            .withColorAttachment({
              view: ctx,
              clearValue: [0, 0, 0, 0],
              loadOp: "clear",
              storeOp: "store",
            })
            .draw(3);
          (ctx as { present?: () => void }).present?.();
          if (first) {
            first = false;
            onReady?.();
          }
          // Once the doors are fully open there is nothing left to light.
          if (open.value < 1) raf = requestAnimationFrame(frame);
        };
        frame();
      } catch (e) {
        console.warn(
          "[DoorLightGPU] WebGPU light unavailable:",
          (e as Error)?.message,
        );
        if (!cancelled) {
          setFailed(true);
          onUnavailable?.();
        }
      }
    })();

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      destroy?.();
    };
  }, [seam, open, onUnavailable, onReady]);

  if (failed) return null;
  return (
    <Canvas
      ref={ref}
      transparent
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
    />
  );
}
