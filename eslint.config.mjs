import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const eslintConfig = [
  {
    ignores: [
      "node_modules/**",
      ".next/**",
      "out/**",
      "supabase/functions/**",
    ],
  },
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    rules: {
      // Gambar dimuat dari URL eksternal (Supabase Storage) — <img> memang disengaja.
      "@next/next/no-img-element": "off",
    },
  },
];

export default eslintConfig;
