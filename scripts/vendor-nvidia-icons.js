// Vendors the NVIDIA GUI Icons this site uses as inline React components.
// Usage: node gen-icons.js <assets/line dir> <out.tsx> <commit sha>
const fs = require("fs");
const path = require("path");

const [, , assetsDir, outPath, sha = "main"] = process.argv;
const ICONS = {
  "chat-single": "ChatSingle",
  "magnifying-glass": "MagnifyingGlass",
  pen: "Pen",
  wrench: "Wrench",
  "checkmark-badge": "CheckmarkBadge",
  shield: "Shield",
  "account-check": "AccountCheck",
  crosshair: "Crosshair",
  blackboard: "Blackboard",
  "document-checkmark": "DocumentCheckmark",
  "check-circle": "CheckCircle",
  bank: "Bank",
  briefcase: "Briefcase",
  "scale-balance": "ScaleBalance",
  eye: "Eye",
  "hand-open": "HandOpen",
  world: "World",
  sliders: "Sliders",
  "list-checkmark": "ListCheckmark",
  "lock-closed": "LockClosed",
  envelope: "Envelope",
  "chevron-down": "ChevronDown",
  "arrow-up-right": "ArrowUpRight",
  check: "Check",
  menu: "Menu",
  close: "Close",
};

const entries = Object.entries(ICONS).map(([file, name]) => {
  const svg = fs.readFileSync(path.join(assetsDir, `${file}.svg`), "utf8");
  const d = [...svg.matchAll(/<path fill="currentColor" d="([^"]+)"/g)].map((m) => m[1]);
  if (!d.length) throw new Error(`no path data in ${file}`);
  if (/<(circle|rect|line|polygon|polyline|ellipse)\b/.test(svg)) throw new Error(`${file} has non-path shapes`);
  return { file, name, d };
});

const lines = [];
lines.push(`// GENERATED FILE — do not edit by hand.
//
// NVIDIA GUI Icons, vendored from https://github.com/NVIDIA/icons (commit ${sha}).
// Copyright (c) 2026 NVIDIA CORPORATION & AFFILIATES. All rights reserved.
// SPDX-License-Identifier: CC-BY-4.0
//
// Only the icons this site uses are copied, as inline path data, so they render
// in server HTML with no runtime sprite or dependency. Regenerate with the
// script noted in docs/INTEGRATIONS.md. Icon artwork is licensed CC-BY-4.0 and
// must keep this attribution. "NVIDIA" is a trademark of NVIDIA Corporation;
// this file does not grant any right to use it.

import type { SVGProps } from "react";

export type NIconName = ${entries.map((e) => JSON.stringify(e.name)).join(" | ")};

/** Path data per icon, in a 16 by 16 viewBox. */
const PATHS: Record<NIconName, string[]> = {`);
for (const e of entries) {
  lines.push(`  ${e.name}: [${e.d.map((d) => JSON.stringify(d)).join(", ")}],`);
}
lines.push(`};

type IconProps = Omit<SVGProps<SVGSVGElement>, "name"> & {
  /** Defaults to 16, the size the icons are drawn for. */
  size?: number;
};

/** Decorative by default. Give an icon-only control its own text label. */
export function NIcon({ name, size = 16, className, ...rest }: IconProps & { name: NIconName }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size}
      height={size}
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      className={className}
      {...rest}
    >
      {PATHS[name].map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  );
}
`);
for (const e of entries) {
  lines.push(`
export const ${e.name} = (props: IconProps) => <NIcon name="${e.name}" {...props} />;`);
}
fs.writeFileSync(outPath, lines.join("\n") + "\n");
console.log("icons", entries.length, "paths", entries.reduce((n, e) => n + e.d.length, 0));
