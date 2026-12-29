import { formatSeasonLabel } from "./fixtures";
import type { Standing } from "./types";
import { formatEuro } from "./utils";

const WIDTH = 1080;
const HEIGHT = 1350;

const COLORS = {
  background: "#090D12",
  card: "#141920",
  elevated: "#1C2026",
  border: "rgba(240, 246, 252, 0.14)",
  text: "#DFE2EB",
  secondary: "#A8B0BA",
  muted: "#889487",
  gold: "#F59E0B",
  green: "#008744",
  red: "#C4122D",
  orange: "#F26A2E",
};

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function drawText(
  ctx: CanvasRenderingContext2D,
  value: string,
  x: number,
  y: number,
  font: string,
  color: string,
  align: CanvasTextAlign = "left",
  maxWidth?: number
) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.fillText(value, x, y, maxWidth);
}

function truncate(ctx: CanvasRenderingContext2D, value: string, maxWidth: number) {
  if (ctx.measureText(value).width <= maxWidth) {
    return value;
  }

  let text = value;
  while (text.length > 1 && ctx.measureText(`${text}…`).width > maxWidth) {
    text = text.slice(0, -1);
  }

  return `${text}…`;
}

export type InfographicData = {
  standings: Standing[];
  potCents: number;
  activeRound: number;
};

export async function renderStandingsInfographic({
  standings,
  potCents,
  activeRound,
}: InfographicData): Promise<Blob> {
  if (typeof document !== "undefined" && "fonts" in document) {
    await document.fonts.ready.catch(() => undefined);
  }

  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas no disponible");
  }

  ctx.fillStyle = COLORS.background;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Banda de colores del club
  ctx.fillStyle = COLORS.red;
  ctx.fillRect(0, 0, WIDTH / 3, 10);
  ctx.fillStyle = COLORS.green;
  ctx.fillRect(WIDTH / 3, 0, WIDTH / 3, 10);
  ctx.fillStyle = COLORS.orange;
  ctx.fillRect((WIDTH * 2) / 3, 0, WIDTH / 3, 10);

  // Marca
  const logoScale = 1;
  ctx.fillStyle = COLORS.secondary;
  ctx.fillRect(72, 66, 14 * logoScale, 32 * logoScale);
  ctx.fillStyle = COLORS.orange;
  ctx.fillRect(88, 98, 14 * logoScale, 8 * logoScale);
  ctx.fillStyle = COLORS.secondary;
  ctx.fillRect(104, 66, 14 * logoScale, 32 * logoScale);
  drawText(ctx, "PORRA ARGOS", 140, 95, '700 38px "Space Grotesk", sans-serif', COLORS.text);
  drawText(
    ctx,
    `Temporada ${formatSeasonLabel()} · Jornada ${activeRound}`,
    140,
    126,
    '500 22px "Inter", sans-serif',
    COLORS.muted
  );

  drawText(ctx, "CLASIFICACIÓN", 72, 210, '700 60px "Space Grotesk", sans-serif', COLORS.text);
  drawText(ctx, "Sevilla FC · Real Betis", 72, 250, '500 24px "Inter", sans-serif', COLORS.secondary);

  // Bote
  roundedRect(ctx, 72, 286, WIDTH - 144, 132, 24);
  ctx.fillStyle = COLORS.elevated;
  ctx.fill();
  ctx.strokeStyle = "rgba(245, 158, 11, 0.35)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(132, 352, 30, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(245, 158, 11, 0.16)";
  ctx.fill();
  drawText(ctx, "€", 132, 363, '700 34px "Space Grotesk", sans-serif', COLORS.gold, "center");

  drawText(ctx, "BOTE ACUMULADO", 186, 336, '600 20px "Inter", sans-serif', COLORS.muted);
  drawText(
    ctx,
    formatEuro(potCents),
    186,
    386,
    '700 48px "Space Grotesk", sans-serif',
    COLORS.gold
  );
  drawText(ctx, "Al boleto perfecto", WIDTH - 108, 370, '500 22px "Inter", sans-serif', COLORS.secondary, "right");

  // Podio
  const podium = standings.slice(0, 3);
  const medals = ["#F59E0B", "#C8D0DC", "#C9824B"];
  const cardWidth = 296;
  const gap = 24;
  const cardY = 458;

  podium.forEach((entry, index) => {
    const x = 72 + index * (cardWidth + gap);
    roundedRect(ctx, x, cardY, cardWidth, 204, 20);
    ctx.fillStyle = COLORS.card;
    ctx.fill();
    ctx.strokeStyle = index === 0 ? "rgba(245, 158, 11, 0.5)" : COLORS.border;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x + 48, cardY + 52, 26, 0, Math.PI * 2);
    ctx.fillStyle = index === 0 ? "rgba(245, 158, 11, 0.22)" : COLORS.elevated;
    ctx.fill();
    drawText(
      ctx,
      `${index + 1}`,
      x + 48,
      cardY + 61,
      '700 26px "Space Grotesk", sans-serif',
      medals[index],
      "center"
    );

    ctx.font = '600 24px "Inter", sans-serif';
    drawText(
      ctx,
      truncate(ctx, entry.name, cardWidth - 40),
      x + cardWidth / 2,
      cardY + 126,
      '600 24px "Inter", sans-serif',
      COLORS.text,
      "center"
    );
    drawText(
      ctx,
      `${entry.points} pts`,
      x + cardWidth / 2,
      cardY + 170,
      '700 34px "Space Grotesk", sans-serif',
      index === 0 ? COLORS.gold : COLORS.text,
      "center"
    );
  });

  // Tabla
  drawText(ctx, "TABLA GENERAL", 72, 718, '600 20px "Inter", sans-serif', COLORS.muted);
  const rowStart = 738;
  const rowHeight = 62;
  const rows = standings.slice(0, 9);

  rows.forEach((entry, index) => {
    const y = rowStart + index * rowHeight;

    roundedRect(ctx, 72, y, WIDTH - 144, rowHeight - 8, 12);
    ctx.fillStyle = index % 2 === 0 ? COLORS.card : "rgba(28, 32, 38, 0.55)";
    ctx.fill();

    drawText(
      ctx,
      `${index + 1}`,
      104,
      y + 35,
      '700 22px "Space Grotesk", sans-serif',
      index < 3 ? medals[index] : COLORS.muted
    );
    ctx.font = '600 24px "Inter", sans-serif';
    drawText(
      ctx,
      truncate(ctx, entry.name, 540),
      160,
      y + 35,
      '600 24px "Inter", sans-serif',
      COLORS.text
    );
    drawText(
      ctx,
      `${entry.exact} exact · ${entry.sign} sign`,
      760,
      y + 35,
      '500 20px "Inter", sans-serif',
      COLORS.muted
    );
    drawText(
      ctx,
      `${entry.points}`,
      WIDTH - 104,
      y + 36,
      '700 28px "Space Grotesk", sans-serif',
      COLORS.text,
      "right"
    );
  });

  if (standings.length > rows.length) {
    drawText(
      ctx,
      `+ ${standings.length - rows.length} jugadores más`,
      WIDTH / 2,
      rowStart + rows.length * rowHeight + 24,
      '500 20px "Inter", sans-serif',
      COLORS.muted,
      "center"
    );
  }

  // Pie
  ctx.strokeStyle = COLORS.border;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(72, HEIGHT - 96);
  ctx.lineTo(WIDTH - 72, HEIGHT - 96);
  ctx.stroke();

  drawText(ctx, "PORRA ARGOS", 72, HEIGHT - 52, '700 22px "Space Grotesk", sans-serif', COLORS.orange);
  drawText(
    ctx,
    "Pronostica · suma · presume",
    WIDTH - 72,
    HEIGHT - 52,
    '500 20px "Inter", sans-serif',
    COLORS.muted,
    "right"
  );

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error("No se pudo generar la imagen"));
      }
    }, "image/png");
  });
}
