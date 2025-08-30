"use client";

import React, { useRef, useEffect } from "react";

const WaterReveal: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    const img = new Image();
    img.src = "/images/me.jpg"; // ✅ from public/images/me.jpg
    img.onload = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;

      ctx.filter = "blur(12px) brightness(0.8)";
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      const rippleCanvas = document.createElement("canvas");
      rippleCanvas.width = canvas.width;
      rippleCanvas.height = canvas.height;
      const rippleCtx = rippleCanvas.getContext("2d")!;

      let mouseX = -9999,
        mouseY = -9999;

      window.addEventListener("mousemove", (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
      });

      function draw() {
        ctx.filter = "blur(12px) brightness(0.8)";
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        rippleCtx.clearRect(0, 0, canvas.width, canvas.height);

        const gradient = rippleCtx.createRadialGradient(
          mouseX,
          mouseY,
          0,
          mouseX,
          mouseY,
          300
        );
        gradient.addColorStop(0, "rgba(255,255,255,0.3)");
        gradient.addColorStop(1, "rgba(255,255,255,0)");

        rippleCtx.fillStyle = gradient;
        rippleCtx.beginPath();
        rippleCtx.arc(mouseX, mouseY, 300, 0, Math.PI * 2);
        rippleCtx.fill();

        rippleCtx.globalCompositeOperation = "source-in";
        rippleCtx.drawImage(img, 0, 0, canvas.width, canvas.height);
        rippleCtx.globalCompositeOperation = "source-over";

        ctx.drawImage(rippleCanvas, 0, 0);

        requestAnimationFrame(draw);
      }

      draw();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed top-0 left-0 w-screen h-screen -z-10 pointer-events-none"
      style={{ display: "block" }}
    />
  );
};

export default WaterReveal;
