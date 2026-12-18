import next from "eslint-config-next/core-web-vitals";
import ts from "eslint-config-next/typescript";
export default [
  ...next, ...ts,
  { ignores: [".next/**", "out/**", "node_modules/**", "scripts/**", "e2e/**", "next-env.d.ts"] },
  { rules: { "@next/next/no-img-element": "off", "react-hooks/set-state-in-effect": "off", "react-hooks/refs": "off", "react-hooks/purity": "off", "react-hooks/immutability": "off", "react-hooks/exhaustive-deps": "warn" } },
];
