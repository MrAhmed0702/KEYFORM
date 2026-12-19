import { memo, useId } from "react";
import styles from "./Board.module.css";

const rows = [
  "Esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 Del",
  "~ 1 2 3 4 5 6 7 8 9 0 - + Back:2",
  "Tab:1.5 Q W E R T Y U I O P [ ] |:1.5",
  "Caps:1.8 A S D F G H J K L ; ’ Enter:2.2",
  "Shift:2.25 Z X C V B N M , . / Shift:1.75 ↑",
  "Ctrl:1.25 ◆:1.25 Alt:1.25 _:6.25 Alt Fn ← ↓ →",
];
function ink(hex) {
  return parseInt(hex.slice(1, 3), 16) + parseInt(hex.slice(3, 5), 16) > 300
    ? "#242425"
    : "#eee";
}
export default memo(function Board({ p }) {
  const uid = useId();
  const tall = p.size >= 75,
    wide = p.size === 80,
    compact = p.size === 60;
  const w = compact ? 632 : wide ? 770 : 672,
    h = tall ? 282 : 235;
  function key(text, x, y, units = 1, modifier = false) {
    const fill = ["Esc", "Enter"].includes(text)
      ? p.accent
      : modifier
        ? p.mod
        : p.base;
    const width = units * 40 - 2;
    return (
      <g key={x + "-" + y} transform={"translate(" + x + " " + y + ")"}>
        <rect width={width} height="40" rx="5" fill="#080808" />
        <rect width={width} height="38" rx="5" fill={fill} />
        <rect width={width} height="38" rx="5" fill={"url(#" + uid + ")"} />
        <rect
          x="3"
          y="1"
          width={width - 6}
          height="31"
          rx="4"
          fill={fill}
          stroke="#ffffff32"
        />
        <rect
          x="3"
          y="1"
          width={width - 6}
          height="31"
          rx="4"
          fill={"url(#face" + uid + ")"}
        />
        <text
          x={width / 2}
          y="20"
          fill={ink(fill)}
          fontSize={text.length > 1 ? 9 : 12}
          textAnchor="middle"
        >
          {text === "_" ? "" : text}
        </text>
      </g>
    );
  }
  return (
    <svg
      className={`board ${styles.board}`}
      viewBox={"0 0 " + w + " " + (h + 10)}
      role="img"
      aria-label={p.name + " in " + p.finish}
    >
      <defs>
        <linearGradient id={uid} x2="0" y2="1">
          <stop stopColor="#ffffff" stopOpacity=".25" />
          <stop offset=".8" stopOpacity=".5" />
          <stop offset="1" stopOpacity=".25" />
        </linearGradient>
        <linearGradient id={"face" + uid} x2=".3" y2="1">
          <stop stopColor="white" stopOpacity=".15" />
          <stop offset=".6" stopOpacity=".06" />
          <stop offset="1" stopColor="white" stopOpacity=".06" />
        </linearGradient>
      </defs>
      <rect y="8" width={w} height={h} rx="14" fill={p.mod} />
      <rect y="8" width={w} height={h} rx="14" opacity=".55" />
      <rect width={w} height={h} rx="13" fill={p.mod} />
      <rect width={w} height={h} rx="13" fill={"url(#face" + uid + ")"} />
      <rect
        x="12"
        y="12"
        width={w - 24}
        height={h - 24}
        rx="6"
        fill="#181819"
      />
      {rows.map((row, r) => {
        if (!tall && !r) return null;
        let x = 17;
        const y = 16 + (tall ? 47 : 0) + (r - 1) * 40 + (r === 0 ? -7 : 0);
        if (compact && r === 4) row = row.replace("1.75 ↑", "2.75");
        if (compact && r === 5)
          row = row.replace(
            "Alt Fn ← ↓ →",
            "Alt:1.25 Fn:1.25 ◆:1.25 Ctrl:1.25",
          );
        return row.split(" ").map((token, i) => {
          const [label, n] = token.split(":");
          if (!r && [1, 5, 9, 13].includes(i)) x += 10;
          if (wide && label === "↑") x += 135;
          if (wide && label === "←") x += 95;
          const k = key(
            !tall && label === "~" ? "Esc" : label,
            x,
            y,
            +n || 1,
            !r || (!!n && label !== "_") || (r === 5 && label !== "_"),
          );
          x += (+n || 1) * 40;
          return k;
        });
      })}
      {!compact &&
        ["Home", "PgUp", "PgDn", "End"].map((l, i) =>
          key(l, 617, 16 + (tall ? 47 : 0) + 40 * i, 1, true),
        )}
      {wide &&
        ["Ins", "Del", "Prt", "Scr"].map((l, i) =>
          key(l, 670 + (i % 2) * 40, 63 + 40 * Math.floor(i / 2), 1, true),
        )}
      {tall && (
        <g transform={"translate(" + (wide ? 728 : 636) + " 35)"}>
          <circle r="22" fill="#090909" />
          <circle r="19" stroke={p.accent} strokeWidth="3" fill="#333" />
          <circle r="18" fill={"url(#" + uid + ")"} />
          <path d="M0 -16v7" stroke="white" strokeWidth="2" />
        </g>
      )}
    </svg>
  );
});
