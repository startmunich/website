// START Munich design system guardrails — installed by
//   pnpm dlx shadcn@latest add startmunich/design-system/eslint-config
// Do not edit in an app: change it in startmunich/design-system and re-run the
// command above, so every project enforces the same rules.
//
// Usage (eslint.config.js):
//   import { designSystem } from './eslint.design-system.js';
//   export default [...yourConfig, ...designSystem({ css: 'src/app/globals.css' })];
//
// What it enforces, outside `components/ui` (vendored registry code):
//   - only classes Tailwind knows about (typos and invented utilities fail);
//   - colours come from semantic tokens (`bg-primary`, `text-muted-foreground`),
//     never from Tailwind's palette, hex/rgb/oklch literals or inline styles;
//   - corners come from the radius scale, fonts from the font tokens;
//   - UI is built from the design-system components (Base UI) and Lucide icons,
//     not Radix, other icon sets or hand-styled native controls.
import betterTailwindcss from "eslint-plugin-better-tailwindcss"

const PALETTE =
  "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose"
const COLOR_UTILITIES =
  "bg|text|border(?:-[xytrbl])?|ring|ring-offset|outline|fill|stroke|from|via|to|decoration|divide|placeholder|caret|accent|shadow|inset-shadow|inset-ring"

const TOKENS =
  "background, foreground, card, popover, primary, secondary, muted, accent, destructive, border, input, ring, chart-1…5, sidebar-*"

/** @param {{ css: string, files?: string[], ignores?: string[] }} options */
export function designSystem({
  css,
  files = ["**/*.{ts,tsx,js,jsx}"],
  ignores = ["**/components/ui/**"],
}) {
  return [
    {
      name: "start-design-system/tailwind",
      files,
      ignores,
      plugins: { "better-tailwindcss": betterTailwindcss },
      settings: { "better-tailwindcss": { entryPoint: css } },
      rules: {
        ...betterTailwindcss.configs["correctness-error"].rules,
        "better-tailwindcss/no-restricted-classes": [
          "error",
          {
            restrict: [
              {
                pattern: `^(?:.*:)?!?-?(?:${COLOR_UTILITIES})-(?:${PALETTE})-\\d+(?:/\\d+)?$`,
                message: `Raw palette colour. Use a semantic token instead (${TOKENS}), e.g. \`bg-primary\`, \`text-muted-foreground\`.`,
              },
              {
                pattern: `^(?:.*:)?-?(?:${COLOR_UTILITIES})-\\[(?:#|rgb|hsl|oklch|oklab|lab|lch|color)`,
                message: `Arbitrary colour. Use a semantic token instead (${TOKENS}).`,
              },
              {
                pattern: "^(?:.*:)?rounded(?:-[a-z]{1,2})?-\\[",
                message:
                  "Arbitrary radius. Use the radius scale (`rounded-sm` … `rounded-4xl`), which derives from `--radius`.",
              },
              {
                pattern: "^(?:.*:)?font-\\[",
                message:
                  "Arbitrary font. Use `font-sans`, `font-heading` or `font-mono`.",
              },
            ],
          },
        ],
      },
    },
    {
      name: "start-design-system/components",
      files,
      ignores,
      rules: {
        "no-restricted-imports": [
          "error",
          {
            paths: [
              {
                name: "radix-ui",
                message:
                  "The design system is built on Base UI. Use the components in `@/components/ui`.",
              },
              {
                name: "@tabler/icons-react",
                message: "START uses Lucide icons: import from `lucide-react`.",
              },
              {
                name: "react-icons",
                message: "START uses Lucide icons: import from `lucide-react`.",
              },
            ],
            patterns: [
              {
                group: ["@radix-ui/*"],
                message:
                  "The design system is built on Base UI. Use the components in `@/components/ui`.",
              },
              {
                group: ["@heroicons/*", "@phosphor-icons/*", "@hugeicons/*"],
                message: "START uses Lucide icons: import from `lucide-react`.",
              },
            ],
          },
        ],
        "no-restricted-syntax": [
          "error",
          {
            selector: "JSXAttribute[name.name='asChild']",
            message:
              'Base UI has no `asChild`. Pass the element to `render`: `<Button nativeButton={false} render={<Link href="/x" />}>Go</Button>`.',
          },
          {
            selector:
              "JSXAttribute[name.name='style'] Property[key.name=/^(color|background|backgroundColor|borderColor|outlineColor|fill|stroke|fontFamily|borderRadius)$/]",
            message:
              "Inline colours, fonts and radii bypass the design tokens. Use classes (`bg-primary`, `rounded-lg`), or `var(--…)` for data-driven values.",
          },
          {
            selector:
              "Literal[value=/^#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/]",
            message:
              "Hard-coded hex colour. Use a token (`var(--primary)`, `var(--chart-1)`). Data that is genuinely a colour (a user-picked swatch) may disable this line with a reason.",
          },
          {
            selector:
              "JSXOpeningElement[name.name=/^(button|select|textarea)$/]",
            message:
              "Use the design-system component (`Button`, `Select`/`NativeSelect`, `Textarea`) instead of a hand-styled native control.",
          },
          {
            selector:
              "JSXOpeningElement[name.name='input']:not(:has(JSXAttribute[name.name='type'][value.value=/^(hidden|color|file)$/]))",
            message:
              "Use the design-system `Input` (or `Checkbox`, `Switch`, `RadioGroup`) instead of a native `<input>`.",
          },
        ],
      },
    },
  ]
}
