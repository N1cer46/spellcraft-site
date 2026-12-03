import { useLayoutEffect, useRef } from "react";
import type { OrderSceneId } from "@/data/atelier-orders";

function paintScene(
  ctx: CanvasRenderingContext2D,
  scene: OrderSceneId,
  progress: number
) {
  const ink = "#35493c",
    brass = "#a9864d",
    paper = "#efe3c1";
  const water = "#7ca9a5",
    fire = "#d27b46",
    honey = "#f3ca74";
  const outside = ["campfire", "crossing", "beacon"].includes(scene);
  const w = 640,
    h = 360;
  const wash = ctx.createLinearGradient(0, 0, 0, h);
  wash.addColorStop(0, outside ? "#263e43" : "#dfd9b7");
  wash.addColorStop(1, outside ? "#617069" : "#f1e7cb");
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  const path = (
    points: number[][],
    fill?: string,
    stroke = ink,
    close = Boolean(fill)
  ) => {
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    if (close) ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    ctx.strokeStyle = stroke;
    ctx.stroke();
  };
  const oval = (
    x: number,
    y: number,
    rx: number,
    ry: number,
    fill: string,
    stroke = ink
  ) => {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.stroke();
  };
  const glow = (x: number, y: number, radius: number, color: string) => {
    const light = ctx.createRadialGradient(x, y, 0, x, y, radius);
    light.addColorStop(0, color);
    light.addColorStop(1, color.slice(0, 7) + "00");
    ctx.fillStyle = light;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  };
  const star = (x: number, y: number, size: number, color = honey) =>
    path(
      [
        [x, y - size],
        [x + size / 4, y - size / 4],
        [x + size, y],
        [x + size / 4, y + size / 4],
        [x, y + size],
        [x - size / 4, y + size / 4],
        [x - size, y],
        [x - size / 4, y - size / 4],
      ],
      color,
      color
    );
  const droplet = (x: number, y: number, color = water) =>
    path(
      [
        [x - 3, y + 6],
        [x + 3, y - 6],
      ],
      undefined,
      color
    );
  const layer = (opacity: number, draw: () => void) => {
    if (opacity <= 0) return;
    ctx.save();
    ctx.globalAlpha *= opacity;
    draw();
    ctx.restore();
  };
  const mix = (from: number, to: number) => from + (to - from) * progress;

  if (outside) {
    oval(506, 69, 23, 23, "#e1c98f", "#e1c98f");
    [
      [85, 60],
      [143, 111],
      [229, 48],
      [418, 88],
      [556, 122],
    ].forEach(([x, y]) => star(x, y, 2, "#c8bf90"));
    path(
      [
        [0, 219],
        [91, 126],
        [154, 198],
        [242, 123],
        [343, 218],
        [448, 149],
        [535, 205],
        [640, 151],
        [640, 360],
        [0, 360],
      ],
      "#52645d"
    );
    path(
      [
        [0, 251],
        [129, 222],
        [268, 248],
        [383, 222],
        [521, 250],
        [640, 223],
        [640, 360],
        [0, 360],
      ],
      "#3e5447"
    );
  } else {
    ctx.strokeStyle = "#b8ab80";
    ctx.strokeRect(84, 36, 472, 221);
    for (let x = 132; x < 555; x += 94)
      path(
        [
          [x, 38],
          [x, 252],
        ],
        undefined,
        "#c1b68e"
      );
    path(
      [
        [0, 263],
        [640, 263],
        [640, 360],
        [0, 360],
      ],
      "#c7b083"
    );
    path(
      [
        [0, 289],
        [640, 289],
      ],
      undefined,
      "#a68d62"
    );
  }

  switch (scene) {
    case "campfire":
      layer(progress, () => glow(321, 211, 210, "#ffd287ae"));
      oval(320, 291, 124, 26, "#4b5040");
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        oval(320 + Math.cos(a) * 114, 288 + Math.sin(a) * 26, 13, 7, "#88917b");
      }
      path(
        [
          [244, 265],
          [377, 294],
          [394, 281],
          [260, 252],
        ],
        "#805c43"
      );
      path(
        [
          [251, 291],
          [382, 265],
          [368, 253],
          [237, 278],
        ],
        "#a27850"
      );
      layer(progress, () => {
        ctx.translate(320, 279);
        ctx.scale(mix(0.55, 1), progress);
        ctx.translate(-320, -279);
        path(
          [
            [273, 274],
            [259, 244],
            [277, 207],
            [293, 228],
            [310, 196],
            [313, 143],
            [347, 176],
            [349, 218],
            [365, 202],
            [386, 235],
            [370, 272],
            [329, 289],
          ],
          fire,
          "#f5b27a"
        );
        path(
          [
            [300, 266],
            [310, 239],
            [318, 249],
            [334, 212],
            [353, 255],
            [341, 276],
          ],
          honey,
          "#f5b27a"
        );
      });
      layer(progress, () => {
        [
          [269, 178],
          [366, 166],
          [327, 114],
          [381, 216],
        ].forEach(([x, y]) => star(mix(320, x), mix(270, y), mix(1, 5)));
      });
      break;
    case "basin":
      oval(320, 285, 125, 19, "#ab926d");
      path(
        [
          [196, 209],
          [221, 260],
          [261, 282],
          [380, 282],
          [419, 260],
          [444, 209],
        ],
        "#b9855a"
      );
      oval(320, 207, 123, 27, "#927657");
      layer(progress, () => {
        oval(320, mix(214, 207), mix(23, 123), mix(5, 27), "#74a7aa");
        for (const r of [33, 56, 86])
          oval(
            320,
            mix(214, 206),
            r * progress,
            (r / 6) * progress,
            "#86b6b7",
            "#d4e4cc"
          );
        const height = mix(68, 130);
        oval(320, height, 38, 38, "#9ac9c4", "#e7f2ce");
        star(307, height - 14, 10, "#e7f2ce");
        droplet(326, mix(104, 177));
        layer(Math.sin(Math.PI * progress), () => {
          droplet(316, mix(118, 212));
          droplet(322, mix(114, 195));
        });
      });
      break;
    case "garden": {
      const soil = [
        [115, 257],
        [215, 187],
        [430, 187],
        [525, 257],
        [464, 303],
        [171, 303],
      ];
      path(soil, "#9c7951");
      layer(progress, () => path(soil, "#6d624a"));
      for (const x of [214, 287, 360, 433]) {
        const stem = mix(35, 76);
        path(
          [
            [x, 272],
            [x - 3, 272 - stem],
            [x - 27, 278 - stem],
          ],
          undefined,
          "#526f4f"
        );
        oval(x - 24, 268 - stem, 15, 7, "#9a9066");
        layer(progress, () => {
          oval(x - 24, 268 - stem, 15, 7, "#8ba376");
          oval(x + 10, 294 - stem, 16 * progress, 8 * progress, "#8ba376");
        });
      }
      layer(progress, () => {
        for (let i = 0; i < 20; i++)
          droplet(164 + i * 16, mix(72, 114) + (i % 4) * 19, "#517f83");
      });
      layer(1 - progress, () => {
        for (const x of [170, 261, 344, 444])
          path(
            [
              [x, 277],
              [x + 12, 267],
              [x + 5, 253],
            ],
            undefined,
            "#674d38"
          );
      });
      break;
    }
    case "window": {
      path(
        [
          [196, 269],
          [196, 121],
          [219, 80],
          [271, 57],
          [371, 57],
          [421, 80],
          [444, 121],
          [444, 269],
        ],
        "#6e7661"
      );
      const recess = [
        [219, 251],
        [219, 130],
        [242, 91],
        [280, 76],
        [360, 76],
        [400, 91],
        [421, 130],
        [421, 251],
      ];
      path(recess, "#354341");
      layer(progress, () => path(recess, "#c4b686"));
      path(
        [
          [187, 252],
          [453, 252],
          [469, 275],
          [170, 275],
        ],
        "#aaa07f"
      );
      layer(progress, () => {
        glow(319, 179, mix(25, 113), "#ffe8a0a9");
        ctx.lineWidth = 5;
        oval(298, 198, 15, 15, "#77724b", "#fff0a3");
        path(
          [
            [311, 205],
            [351, 222],
            [356, 211],
            [367, 217],
          ],
          undefined,
          "#fff0a3"
        );
        star(367, 152, mix(2, 12));
      });
      break;
    }
    case "crossing":
      path(
        [
          [0, 259],
          [146, 247],
          [232, 285],
          [262, 360],
          [0, 360],
        ],
        "#637a54"
      );
      path(
        [
          [640, 245],
          [505, 242],
          [411, 288],
          [383, 360],
          [640, 360],
        ],
        "#637a54"
      );
      path(
        [
          [215, 266],
          [415, 257],
          [382, 360],
          [261, 360],
        ],
        "#527879"
      );
      for (let i = 0; i < 4; i++)
        path(
          [
            [253 + i * 6, 285 + i * 17],
            [302, 280 + i * 17],
            [359, 285 + i * 17],
          ],
          undefined,
          "#93b7a5"
        );
      for (let i = 0; i < 3; i++) {
        const lift = Math.max(0, Math.min(1, (progress - i * 0.13) / 0.72));
        layer(lift, () => {
          const x = 239 + i * 82;
          const y = 269 - lift * (49 + (i % 2) * 19);
          oval(x, y, 51 * lift, 13, "#a2b8a6", "#dce4ba");
          oval(x, y + 7, 36 * lift, 8, "#839b8d", "#c5daba");
        });
      }
      break;
    case "feather":
      path(
        [
          [151, 129],
          [434, 113],
          [501, 255],
          [200, 281],
        ],
        paper
      );
      path(
        [
          [184, 145],
          [414, 132],
          [470, 240],
          [216, 259],
        ],
        undefined,
        brass,
        true
      );
      oval(310, 195, 91, 28, "#a89f7f", brass);
      layer(progress, () => {
        oval(310, 195, 91, 28, "#d9c790", brass);
        path(
          [
            [217, 232],
            [267, 213],
            [292, 226],
            [332, 179],
            [394, 161],
          ],
          undefined,
          "#79553c"
        );
        star(394, 161, 11, "#8a6b36");
        ctx.translate(mix(-132, 0), 0);
        for (const y of [146, 165, 187])
          path(
            [
              [464, y],
              [507, y - 9],
              [551, y - 11],
            ],
            undefined,
            "#8ba397"
          );
      });
      layer(1 - progress, () => {
        for (let i = 0; i < 11; i++)
          oval(
            215 + i * 18 + progress * 186,
            175 + (i % 3) * 20 - progress * (38 + i * 2),
            12,
            3,
            "#b0a182",
            "#b0a182"
          );
      });
      break;
    case "shield":
      path(
        [
          [174, 235],
          [240, 218],
          [319, 231],
          [413, 216],
          [473, 235],
          [445, 278],
          [319, 275],
          [194, 279],
        ],
        paper
      );
      path(
        [
          [319, 231],
          [319, 275],
        ],
        undefined,
        brass
      );
      for (const y of [244, 255, 266]) {
        path(
          [
            [210, y],
            [251, y - 4],
            [304, y + 1],
          ],
          undefined,
          brass
        );
        path(
          [
            [333, y],
            [380, y - 4],
            [431, y],
          ],
          undefined,
          brass
        );
      }
      for (let i = 0; i < 16; i++) {
        const x = 111 + i * 27,
          y = 110 + (i % 4) * 36;
        const deflect = x > 169 && x < 475 ? progress : 0;
        droplet(
          x + Math.sign(x - 322) * 77 * deflect,
          y - 20 * deflect,
          "#507d83"
        );
      }
      layer(progress, () => {
        ctx.beginPath();
        ctx.ellipse(322, 252, mix(28, 163), 128 * progress, 0, Math.PI, 0);
        ctx.fillStyle = "#a9c5b85c";
        ctx.fill();
        ctx.strokeStyle = "#598e90";
        ctx.lineWidth = 4;
        ctx.stroke();
        star(322, mix(252, 124), mix(2, 10), "#598e90");
      });
      break;
    case "flower":
      oval(319, 293, 97, 16, "#a78c67");
      path(
        [
          [252, 226],
          [266, 293],
          [373, 293],
          [387, 226],
        ],
        "#b38564"
      );
      oval(319, 227, 67, 14, "#78644e");
      path(
        [
          [320, 225],
          [312, 189],
          [319, 132],
        ],
        undefined,
        "#43674e"
      );
      oval(292, 182, 24, 9, "#788d66");
      oval(340, 166, 25, 9, "#90a37a");
      layer(progress, () => {
        glow(319, 114, mix(25, 92), "#ffebaa9d");
        for (let i = 0; i < 7; i++) {
          const a = (i * Math.PI * 2) / 7;
          oval(
            319 + Math.cos(a) * 33 * progress,
            111 + Math.sin(a) * 33 * progress,
            mix(4, 22),
            mix(7, 16),
            "#d3948c",
            "#94655a"
          );
        }
        oval(319, 111, mix(2, 21), mix(2, 21), honey, brass);
      });
      layer(1 - progress, () => {
        path(
          [
            [319, 145],
            [298, 124],
            [301, 102],
            [319, 87],
            [337, 105],
            [342, 126],
          ],
          "#b3857b",
          "#94655a"
        );
      });
      break;
    case "beacon":
      layer(progress, () => {
        glow(320, mix(155, 116), mix(40, 190), "#ffd287bd");
        path(
          [
            [294, 180],
            [306, mix(180, 12)],
            [334, mix(180, 12)],
            [346, 180],
          ],
          "#ffdf8b70",
          "#f7e4b7"
        );
        star(320, mix(162, 82), mix(3, 18));
      });
      path(
        [
          [255, 301],
          [278, 166],
          [362, 166],
          [385, 301],
        ],
        "#a09c81"
      );
      path(
        [
          [267, 170],
          [267, 147],
          [285, 147],
          [285, 157],
          [306, 157],
          [306, 147],
          [332, 147],
          [332, 157],
          [355, 157],
          [355, 147],
          [373, 147],
          [373, 170],
        ],
        "#b1a687"
      );
      path(
        [
          [307, 261],
          [307, 222],
          [320, 207],
          [333, 222],
          [333, 261],
        ],
        "#4d5f55"
      );
      layer(progress, () => oval(320, 238, 9, 15, honey, brass));
      path(
        [
          [281, 284],
          [358, 284],
        ],
        undefined,
        "#6a7262"
      );
      break;
    case "prism":
      path(
        [
          [197, 271],
          [222, 245],
          [313, 245],
          [338, 271],
        ],
        "#a68d62"
      );
      layer(progress, () => {
        glow(469, 133, mix(18, 100), "#ffe9a8b8");
        path(
          [
            [284, 193],
            [mix(284, 466), mix(193, 107)],
            [mix(284, 466), mix(222, 159)],
            [284, 222],
          ],
          "#f8d18c80",
          "#cca468"
        );
      });
      path(
        [
          [224, 240],
          [265, 150],
          [308, 240],
        ],
        "#a3b5a6"
      );
      path(
        [
          [265, 150],
          [272, 217],
          [224, 240],
        ],
        "#d3d8b7"
      );
      path(
        [
          [272, 217],
          [290, 240],
          [308, 240],
        ],
        "#8cb6b6"
      );
      layer(1 - progress, () => star(469, 133, 12, "#aa9e79"));
      layer(progress, () => star(469, 133, mix(12, 32), "#fff0a5"));
      break;
  }
  ctx.strokeStyle = "#e9c89298";
  ctx.lineWidth = 1;
  ctx.strokeRect(13, 13, w - 26, h - 26);
  for (const [x, y] of [
    [22, 22],
    [618, 22],
    [22, 338],
    [618, 338],
  ])
    star(x, y, 4, "#e2c491");
}

export default function OrderIllustration({
  scene,
  solved,
  animate = false,
  label,
}: {
  scene: OrderSceneId;
  solved: boolean;
  animate?: boolean;
  label: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const context = ref.current?.getContext("2d");
    if (!context) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!solved || !animate || motion.matches) {
      paintScene(context, scene, solved ? 1 : 0);
      return;
    }

    let frame = 0;
    let started: number | undefined;
    const finish = () => {
      cancelAnimationFrame(frame);
      paintScene(context, scene, 1);
      motion.removeEventListener("change", onMotionChange);
    };
    const onMotionChange = () => {
      if (motion.matches) finish();
    };
    const draw = (now: number) => {
      started ??= now;
      const progress = Math.min(1, (now - started) / 380);
      if (progress === 1) {
        finish();
      } else {
        const eased = progress * progress * (3 - 2 * progress);
        paintScene(context, scene, eased);
        frame = requestAnimationFrame(draw);
      }
    };

    paintScene(context, scene, 0);
    motion.addEventListener("change", onMotionChange);
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      motion.removeEventListener("change", onMotionChange);
    };
  }, [scene, solved, animate]);
  return (
    <canvas
      ref={ref}
      className="order-illustration"
      width={640}
      height={360}
      role="img"
      aria-label={label}
    />
  );
}
