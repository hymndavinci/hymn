/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}"],
  theme: {
    extend: {
      colors: {
        light: {
          fondo: {
            primary: "#f8f9fb",
            secondary: "#ffffff",
          },
          texto: {
            primary: "#121417",
            secondary: "#3c424d",
          },
          gray: {
            primary: "#565e6c",
            secondary: "#d0d5dd",
          },
        },
        dark: {
          fondo: {
            primary: "#0e1014",
            secondary: "#161920",
          },
          texto: {
            primary: "#f2f4f8",
            secondary: "#c5ccd6",
          },
          gray: {
            primary: "#949eae",
            secondary: "#282d38",
          },
        },
        primary: {
          DEFAULT: "#006fff",
          light: "#3d94ff",
          dark: "#0058cc",
        },
      },
      gridTemplateColumns: {
        modal: "minmax(0, 1.35fr) minmax(300px, 23rem)",
      },
      transitionTimingFunction: {
        "out-expo": "cubic-bezier(0.16, 1, 0.3, 1)",
      },
    },
  },
  darkMode: "class",
  plugins: [],
};
