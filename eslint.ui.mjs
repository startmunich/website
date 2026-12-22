// START Munich UI guardrails — installed by
//   pnpm dlx shadcn@latest add startmunich/ui/eslint-config
// Do not edit in an app: change it in startmunich/ui and re-run the
// command above, so every project enforces the same rules.
//
// Usage (eslint.config.js / .mjs):
//   import { startUi } from './eslint.ui.mjs';
//   export default [...yourConfig, ...startUi({ css: 'src/app/globals.css' })];
// Your own `no-restricted-syntax` / `no-restricted-imports` entries: pass them as
// `restrictedSyntax` / `restrictedImports` instead of a separate config block. ESLint does
// not merge a rule across blocks (the last block wins), so a second block would silently
// drop either your entries or these.
// `.mjs` so Node loads it as ESM in repos without "type": "module".
//
// What it enforces, outside the files the registry installs (`startUi.vendored`):
//   - only classes Tailwind knows about (typos and invented utilities fail);
//   - colours come from semantic tokens (`bg-primary`, `text-muted-foreground`),
//     never from Tailwind's palette, hex/rgb/oklch literals or inline styles;
//   - corners come from the radius scale, fonts from the font tokens, text sizes
//     from the type scale (`text-heading-32`, `text-copy-14`, …);
//   - the brand's rejected habits: `transition-all`, uppercase tracked eyebrows,
//     black/extrabold headings, gradient text, bouncing;
//   - UI is built from the START Munich UI components (Base UI) and Lucide icons,
//     not Radix, other icon sets or hand-styled native controls.
import betterTailwindcss from "eslint-plugin-better-tailwindcss"

const PALETTE =
  "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose"
const COLOR_UTILITIES =
  "bg|text|border(?:-[xytrbl])?|ring|ring-offset|outline|fill|stroke|from|via|to|decoration|divide|placeholder|caret|accent|shadow|inset-shadow|inset-ring"

// White and black are colours too: use `bg-background` / `text-foreground` (or a token's
// `-foreground` pair), which follow light/dark mode and the sub-brand themes. Text on a fixed
// `bg-brand-*` surface that must stay white in both modes may disable the line with a reason.
const ABSOLUTE = "white|black"

/**
 * Files the START Munich UI registry installs into an app. They are overwritten by
 * `shadcn add … --overwrite`, so they are neither linted here nor formatted by the
 * app (add the same globs to .prettierignore) nor edited by hand.
 */
export const VENDORED = [
  "**/components/ui/**",
  "**/components/logo.tsx",
  "**/components/mode-toggle.tsx",
  "**/components/theme-provider.tsx",
  "**/lib/fonts.ts",
  "**/lib/utils.ts",
  "**/lib/highlighter.tsx",
  "**/hooks/use-mobile.ts",
  "**/hooks/use-highlighted-code.ts",
  "**/components/blocks/**",
  "**/eslint.ui.mjs",
]

// Class names Tailwind cannot know: the next-themes `dark` class and the sub-brand
// theme classes, which the theme-* items define as plain CSS.
const KNOWN_NON_UTILITIES = [
  "^dark$",
  "^theme-(?:global|hack|summit|fellowship)$",
]

// Class strings outside className/cn(): constants (`const dot = "bg-emerald-500"`) and
// object values (`{ dot: "bg-emerald-500" }`). Used only by no-restricted-classes, whose
// patterns are specific enough that plain prose strings never match; the correctness
// rules (unknown classes, …) keep the plugin's default selectors.
const EVERY_STRING = {
  extends: [
    {
      kind: "variable",
      name: ".*",
      match: [{ type: "strings" }, { type: "objectValues" }],
    },
    {
      kind: "callee",
      name: ".*",
      match: [{ type: "objectValues" }],
    },
  ],
}

const TOKENS =
  "background, foreground, card, popover, primary, secondary, muted, accent, destructive, success, warning, info, link, surface-subtle, border, border-strong, input, ring, chart-1…5, sidebar-*"

// The type scale's role names (`text-heading-32`, `text-copy-14`, `text-label-13-mono`, …).
const TYPE_ROLE = "(?:heading|display|copy|label|button)-\\d+(?:-mono)?"

const ICONS_MESSAGE =
  "START uses Lucide icons: import from `lucide-react`. Brand logos Lucide lacks (LinkedIn, Slack, …) go in a local SVG component under `components/brand-icons/`, or use `simple-icons` (path data only)."

const LINK_BUTTON =
  'Style the link itself: `<Link href="/x" className={buttonVariants({ variant, size })}>Go</Link>`. Rendering a link through `Button` (`render={<Link />}`) gives it `role="button"`, which Base UI advises against.'

/** START's `no-restricted-imports` entries (also exported as `startUi.restrictedImports`). */
export const RESTRICTED_IMPORTS = {
  paths: [
    {
      name: "radix-ui",
      message:
        "START Munich UI is built on Base UI. Use the components in `@/components/ui`.",
    },
    {
      name: "@tabler/icons-react",
      message: ICONS_MESSAGE,
    },
  ],
  patterns: [
    {
      group: ["@radix-ui/*"],
      message:
        "START Munich UI is built on Base UI. Use the components in `@/components/ui`.",
    },
    {
      group: [
        "react-icons",
        "react-icons/*",
        "@tabler/icons-react/*",
        "@heroicons/*",
        "@phosphor-icons/*",
        "@hugeicons/*",
        "@fortawesome/*",
        "@mui/icons-material",
        "@mui/icons-material/*",
      ],
      message: ICONS_MESSAGE,
    },
  ],
}

/** START's `no-restricted-syntax` selectors (also exported as `startUi.restrictedSyntax`). */
export const RESTRICTED_SYNTAX = [
  {
    selector: "JSXAttribute[name.name='asChild']",
    message:
      'Base UI has no `asChild`. Pass the element to `render` (`<DialogTrigger render={<Button variant="outline" />}>Open</DialogTrigger>`). A link that looks like a button: `<Link href="/x" className={buttonVariants()}>Go</Link>`.',
  },
  {
    selector:
      "JSXOpeningElement[name.name='Button'] > JSXAttribute[name.name='render'] > JSXExpressionContainer > JSXElement > JSXOpeningElement[name.name=/^(Link|a|NextLink)$/]",
    message: LINK_BUTTON,
  },
  {
    selector:
      "JSXAttribute[name.name='style'] Property[key.name=/^(color|background|backgroundColor|borderColor|outlineColor|fill|stroke|fontFamily|borderRadius)$/]:not([value.type='Literal'][value.value=/^var\\(--/]):not([value.type='TemplateLiteral'][value.quasis.0.value.raw=/^var\\(--/])",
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
    // Base UI's GroupLabel throws at runtime outside its Group.
    selector:
      "JSXElement[openingElement.name.name=/^(DropdownMenu|ContextMenu|Menubar|Select|Combobox)Label$/]:not(JSXElement[openingElement.name.name=/^(DropdownMenu|ContextMenu|Menubar|Select|Combobox)Group$/] JSXElement)",
    message:
      "Base UI labels must sit inside their group: wrap it in `<DropdownMenuGroup>` (or `SelectGroup`, `ComboboxGroup`, …), otherwise it throws at runtime.",
  },
  {
    // Eyebrows, kickers and overlines in tracked capitals are a rejected habit.
    selector:
      "JSXAttribute[name.name=/^(className|class)$/] Literal[value=/(^|\\s)uppercase(\\s|$)/][value=/(^|\\s)tracking-(wide|wider|widest|\\[)/]",
    message:
      "No uppercase tracked eyebrows or labels: write a sentence-case label (`text-label-14 text-muted-foreground`), or drop it if the heading says enough. Keyboard keys use `Kbd`.",
  },
  {
    // Registry components merge classes with the stock `cn`, which reads type-scale
    // classes as text colours and drops the component's own colour.
    selector: `JSXOpeningElement[name.name=/^(Button|Badge|Toggle|ToggleGroupItem|TabsTrigger|Input|Textarea|SelectTrigger|NativeSelect|DropdownMenuItem|NavigationMenuTrigger|NavigationMenuLink|SidebarMenuButton)$/] > JSXAttribute[name.name='className'] Literal[value=/(^|\\s|:)text-${TYPE_ROLE}(\\s|$)/]`,
    message:
      'Registry components cannot take a type-scale class: their class merging reads it as a colour. Use the component\'s `size` (e.g. `<Button size="xl">`), or wrap the text in an element that has the class.',
  },
  {
    selector: "JSXOpeningElement[name.name=/^(button|select|textarea)$/]",
    message:
      "Use the START Munich UI component (`Button`, `Select`/`NativeSelect`, `Textarea`) instead of a hand-styled native control.",
  },
  {
    selector:
      "JSXOpeningElement[name.name='input']:not(:has(JSXAttribute[name.name='type'][value.value=/^(hidden|color|file)$/]))",
    message:
      "Use the START Munich UI `Input` (or `Checkbox`, `Switch`, `RadioGroup`) instead of a native `<input>`.",
  },
]

/**
 * @param {{
 *   css: string,
 *   files?: string[],
 *   ignores?: string[],
 *   ignore?: string[],
 *   restrictedSyntax?: object[],
 *   restrictedImports?: { paths?: object[], patterns?: object[] },
 * }} options `ignore`: extra class-name regexes `no-unknown-classes` should accept
 *   (app-defined CSS classes), on top of `dark` and the `theme-*` classes.
 *   `restrictedSyntax` / `restrictedImports`: the app's own `no-restricted-syntax` selectors and
 *   `no-restricted-imports` paths/patterns, merged into the same rules as START's.
 */
export function startUi({
  css,
  files = ["**/*.{ts,tsx,js,jsx}"],
  ignores = VENDORED,
  ignore = [],
  restrictedSyntax = [],
  restrictedImports = {},
}) {
  return [
    {
      name: "start-ui/tailwind",
      files,
      ignores,
      plugins: { "better-tailwindcss": betterTailwindcss },
      settings: { "better-tailwindcss": { entryPoint: css } },
      rules: {
        ...betterTailwindcss.configs["correctness-error"].rules,
        "better-tailwindcss/no-unknown-classes": [
          "error",
          { ignore: [...KNOWN_NON_UTILITIES, ...ignore] },
        ],
        "better-tailwindcss/no-restricted-classes": [
          "error",
          {
            selectors: EVERY_STRING,
            restrict: [
              {
                pattern: `^(?:.*:)?!?-?(?:${COLOR_UTILITIES})-(?:${PALETTE})-\\d+(?:/\\d+)?$`,
                message: `Raw palette colour. Use a semantic token instead (${TOKENS}), e.g. \`bg-primary\`, \`text-muted-foreground\`.`,
              },
              {
                pattern: `^(?:.*:)?!?(?:${COLOR_UTILITIES})-(?:${ABSOLUTE})(?:/\\d+)?$`,
                message: `Absolute colour. Use a semantic token that follows light/dark mode instead (${TOKENS}), e.g. \`bg-background\`, \`text-foreground\`, \`text-primary-foreground\`.`,
              },
              {
                pattern: `^(?:.*:)?-?(?:${COLOR_UTILITIES})-\\[(?:#|rgb|hsl|oklch|oklab|lab|lch|color)`,
                message: `Arbitrary colour. Use a semantic token instead (${TOKENS}).`,
              },
              {
                pattern: "^(?:.*:)?rounded(?:-[a-z]{1,2})?-\\[(?!inherit\\])",
                message:
                  "Arbitrary radius. Use the radius scale (`rounded-sm` … `rounded-4xl`), which derives from `--radius`.",
              },
              {
                pattern: "^(?:.*:)?font-\\[",
                message:
                  "Arbitrary font. Use `font-sans`, `font-heading` or `font-mono`.",
              },
              {
                pattern: "^(?:.*:)?text-\\[(?:\\d|calc|clamp)",
                message:
                  "Arbitrary text size. Use the type scale: `text-heading-*` (apps), `text-display-*` (marketing), `text-copy-*`, `text-label-*`, `text-button-*`.",
              },
              {
                pattern: "^(?:.*:)?transition-all$",
                message:
                  "Never `transition-all`: it animates layout and colour you did not mean to. Use `transition` (colour, opacity, shadow, transform), `transition-colors` or `transition-opacity`.",
              },
              {
                pattern: "^(?:.*:)?font-(?:black|extrabold)$",
                message:
                  "START headings are 450 (marketing, `text-display-*`) or 600 (apps, `text-heading-*`). No black or extrabold weights.",
              },
              {
                pattern: "^(?:.*:)?bg-clip-text$",
                message:
                  "No gradient text: hierarchy comes from size, weight and `text-muted-foreground`.",
              },
              {
                pattern: "^(?:.*:)?animate-(?:bounce|ping)$",
                message:
                  "Default to stillness: no bouncing or pinging. Motion explains a state change (see the start-brand skill).",
              },
            ],
          },
        ],
      },
    },
    {
      name: "start-ui/components",
      files,
      ignores,
      rules: {
        "no-restricted-imports": [
          "error",
          {
            paths: [
              ...RESTRICTED_IMPORTS.paths,
              ...(restrictedImports.paths ?? []),
            ],
            patterns: [
              ...RESTRICTED_IMPORTS.patterns,
              ...(restrictedImports.patterns ?? []),
            ],
          },
        ],
        "no-restricted-syntax": [
          "error",
          ...RESTRICTED_SYNTAX,
          ...restrictedSyntax,
        ],
      },
    },
  ]
}

/** Globs of the files the registry installs; see VENDORED. */
startUi.vendored = VENDORED
/** START's selectors and import restrictions, for configs that must compose them by hand. */
startUi.restrictedSyntax = RESTRICTED_SYNTAX
startUi.restrictedImports = RESTRICTED_IMPORTS
