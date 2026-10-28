/**
 * Phase 0.1: a clean baseline.
 *
 * Takes the Expo "Default" template (copied from the camera experiment) down to an empty, correct starting point and puts
 * the project standards in place: no demo screens, components, hooks or web files; Prettier, ESLint and strict TypeScript
 * that all pass; one `validate` script. No feature code, no theme yet (that is 0.2).
 *
 * Decisions this plan applies (docs/PLAN.md, "Decisions"): Android and iOS only; Expo Router kept; plain React Native;
 * relative imports (the template's "@/" alias is dropped, like the table template); Jest via jest-expo.
 *
 * Needs: the kit committed first (.github/copilot-instructions.md, docs/PLAN.md, docs/PROGRESS.md, .phase-runner/),
 * a clean working tree, and npm access (npm install runs behind Netskope).
 *
 * Run from the repo root:
 *   node .phase-runner/run.mjs .phase-runner/plans/phase0.1-clean-baseline.plan.mjs --dry-run
 *   node .phase-runner/run.mjs .phase-runner/plans/phase0.1-clean-baseline.plan.mjs
 *
 * Read the dry run first: the "remove" step prints how many of the listed files it found. A path that is not there is
 * skipped, so a list that is a little wrong does not stop the run; the "leftover imports" step catches anything that still
 * points at something removed.
 */
const PROGRESS = "docs/PROGRESS.md";
const PACKAGE = "package.json";
const LOCK = "package-lock.json";

// Everything the Expo template put in for its demo. Kept on purpose: assets/images/icon, splash-icon and the android-icon
// files (the app identity phase replaces them), assets/expo.icon, and src/app/_layout.tsx and index.tsx (rewritten below).
const DEMO_FILES = [
  "src/app/explore.tsx",
  "src/components/animated-icon.module.css",
  "src/components/animated-icon.tsx",
  "src/components/animated-icon.web.tsx",
  "src/components/app-tabs.tsx",
  "src/components/app-tabs.web.tsx",
  "src/components/external-link.tsx",
  "src/components/hint-row.tsx",
  "src/components/themed-text.tsx",
  "src/components/themed-view.tsx",
  "src/components/web-badge.tsx",
  "src/components/ui",
  "src/hooks/use-color-scheme.ts",
  "src/hooks/use-color-scheme.web.ts",
  "src/hooks/use-theme.ts",
  "src/constants/theme.ts",
  "src/global.css",
  "global.css",
  "scripts/reset-project.js",
  "assets/images/expo-logo.png",
  "assets/images/expo-badge.png",
  "assets/images/expo-badge-white.png",
  "assets/images/logo-glow.png",
  "assets/images/react-logo.png",
  "assets/images/react-logo@2x.png",
  "assets/images/react-logo@3x.png",
  "assets/images/tutorial-web.png",
  "assets/images/tabIcons",
];

// Packages only the demo or the web target used. react-native-web and react-dom go with the web target.
const DROPPED_PACKAGES = [
  "react-dom",
  "react-native-web",
  "expo-device",
  "expo-image",
  "expo-symbols",
  "expo-web-browser",
  "expo-glass-effect",
  "expo-linear-gradient",
  "@expo/ui",
  "@expo-google-fonts/press-start-2p",
];

export default {
  name: "Phase 0.1: clean baseline (no demo, Prettier, ESLint, strict TypeScript, validate script)",
  steps: [
    {
      type: "note",
      title: "what this does",
      text: "Removes the Expo demo and the web target, rewrites the two route files to the smallest working app, adds Prettier + ESLint + strict tsc config and the typecheck/lint/format/validate scripts, fixes the jest-expo version, runs every check, makes two commits and records 0.1 in docs/PROGRESS.md.",
    },

    // ---- preconditions
    {
      type: "expect",
      title: "the Expo Router entry is the app entry",
      file: PACKAGE,
      contains: '"main": "expo-router/entry"',
    },
    {
      type: "expect",
      title: "the root layout exists",
      file: "src/app/_layout.tsx",
      exists: true,
    },
    {
      type: "expect",
      title: "the home route exists",
      file: "src/app/index.tsx",
      exists: true,
    },
    {
      type: "expect",
      title: "the kit is committed: instructions",
      file: ".github/copilot-instructions.md",
      exists: true,
    },
    {
      type: "expect",
      title: "the kit is committed: plan",
      file: "docs/PLAN.md",
      exists: true,
    },
    {
      type: "expect",
      title: "there is a progress file",
      file: PROGRESS,
      exists: true,
    },
    {
      type: "expect",
      title: "there is a .gitignore",
      file: ".gitignore",
      exists: true,
    },
    {
      type: "snapshot",
      title: "record the old tsconfig.json in the report",
      file: "tsconfig.json",
    },
    {
      type: "snapshot",
      title: "record the old eslint.config.js in the report",
      file: "eslint.config.js",
    },

    // ---- the runner's own output stays out of git
    {
      type: "append",
      title: ".gitignore: phase-runner logs and reports",
      file: ".gitignore",
      text: `
        # phase-runner output
        .phase-runner/logs/
        .phase-runner/reports/
      `,
      skipIfContains: ".phase-runner/logs/",
    },

    // ---- formatting, linting and type-checking config (written before the demo goes, so every file is checked by the final rules)
    {
      type: "create",
      file: ".prettierrc.json",
      content: `
        {
          "semi": false,
          "singleQuote": true,
          "trailingComma": "all",
          "printWidth": 100,
          "tabWidth": 2
        }
      `,
    },
    {
      type: "create",
      file: ".prettierignore",
      content: `
        .expo
        .phase-runner
        android
        ios
        assets/expo.icon
        dist
        coverage
        node_modules
        package-lock.json
        *.md
      `,
    },
    {
      type: "create",
      file: "eslint.config.js",
      overwrite: true,
      content: `
        const { defineConfig, globalIgnores } = require('eslint/config')
        const expoConfig = require('eslint-config-expo/flat')
        const eslintConfigPrettier = require('eslint-config-prettier')

        module.exports = defineConfig([
          globalIgnores([
            '.expo/**',
            '.phase-runner/**',
            'android/**',
            'coverage/**',
            'dist/**',
            'ios/**',
            'node_modules/**',
          ]),
          expoConfig,
          {
            files: ['**/*.{ts,tsx}'],
            rules: {
              '@typescript-eslint/no-explicit-any': 'error',
              '@typescript-eslint/consistent-type-imports': [
                'error',
                { prefer: 'type-imports', fixStyle: 'inline-type-imports' },
              ],
            },
          },
          // Last: switches off every ESLint rule that Prettier already owns.
          eslintConfigPrettier,
        ])
      `,
    },
    {
      type: "create",
      file: "tsconfig.json",
      overwrite: true,
      content: `
        {
          "extends": "expo/tsconfig.base",
          "compilerOptions": {
            "strict": true,
            "types": ["jest"],
            "noUnusedLocals": true,
            "noUnusedParameters": true,
            "noFallthroughCasesInSwitch": true
          },
          "include": ["**/*.ts", "**/*.tsx", ".expo/types/**/*.ts", "expo-env.d.ts"]
        }
      `,
    },

    // ---- scripts and the web target
    {
      type: "removeLine",
      title: "package.json: drop the reset-project script",
      file: PACKAGE,
      line: '"reset-project"',
    },
    {
      type: "removeLine",
      title: "package.json: drop the web script",
      file: PACKAGE,
      line: '"web": "expo start --web"',
    },
    {
      type: "replace",
      title: "package.json: typecheck, lint, format and validate scripts",
      file: PACKAGE,
      find: `
        "lint": "expo lint",
        "test": "jest"
      `,
      with: `
        "typecheck": "tsc --noEmit",
        "lint": "eslint .",
        "format": "prettier --write .",
        "format:check": "prettier --check .",
        "test": "jest --passWithNoTests",
        "validate": "npm run typecheck && npm run lint && npm run format:check && npm test"
      `,
    },
    {
      type: "replace",
      title: "app.json: no web target",
      file: "app.json",
      find: `
        "web": {
          "output": "static",
          "favicon": "./assets/images/favicon.png"
        },
      `,
      with: "",
    },

    // ---- remove the demo, write the smallest app
    {
      type: "remove",
      title:
        "remove the Expo demo (screens, components, hooks, constants, web files, demo images)",
      files: DEMO_FILES,
    },
    {
      type: "create",
      file: "src/app/_layout.tsx",
      overwrite: true,
      content: `
        import { Slot } from 'expo-router'

        // No splash handling, theme or fonts yet: they arrive in 0.2 and 0.3, together with what hides the splash screen.
        export default function RootLayout() {
          return <Slot />
        }
      `,
    },
    {
      type: "create",
      file: "src/app/index.tsx",
      overwrite: true,
      content: `
        import { StyleSheet, Text, View } from 'react-native'

        // Placeholder. The first real screen is the login screen (Phase 1).
        export default function Index() {
          return (
            <View style={styles.screen}>
              <Text>Baseline ready</Text>
            </View>
          )
        }

        const styles = StyleSheet.create({
          screen: { flex: 1, alignItems: 'center', justifyContent: 'center' },
        })
      `,
    },
    {
      type: "run",
      title: "leftover imports: nothing may still point at what was removed",
      cmd: 'git grep -n --untracked -E "from .(@/|expo-device|expo-image|expo-symbols|expo-web-browser|expo-glass-effect|expo-linear-gradient|@expo/ui|@expo-google-fonts/press-start-2p|react-native-web|react-dom)" -- "*.ts" "*.tsx"',
      optional: true,
      failOn: /./,
    },

    // ---- packages
    {
      type: "run",
      title: "npm: drop the demo-only and web-only packages",
      cmd: `npm uninstall ${DROPPED_PACKAGES.join(" ")}`,
      touches: [PACKAGE, LOCK],
      tail: 4,
    },
    {
      type: "run",
      title: "npm: add Prettier and eslint-config-prettier",
      cmd: "npm install --save-dev prettier eslint-config-prettier",
      touches: [PACKAGE, LOCK],
      tail: 4,
    },
    {
      type: "run",
      title:
        "expo: jest-expo at the version of this SDK (the template had ^54 on SDK 57)",
      cmd: "npx expo install jest-expo --dev",
      touches: [PACKAGE, LOCK],
      tail: 4,
    },
    {
      type: "expect",
      title: "jest-expo is no longer the SDK 54 one",
      file: PACKAGE,
      notContains: '"jest-expo": "^54',
      live: true,
    },
    {
      type: "run",
      title: "expo-doctor (optional: it needs the network)",
      cmd: "npx --yes expo-doctor",
      optional: true,
      tail: 12,
    },

    // ---- check everything
    { type: "format", title: "prettier on the new and changed files" },
    {
      type: "verify",
      title:
        "typecheck, lint, format:check and tests (the whole project; there are no tests yet)",
      commands: [
        "npm run typecheck",
        "npm run lint",
        "npm run format:check",
        "npx jest --passWithNoTests",
      ],
    },

    // ---- commits
    {
      type: "commit",
      id: "removal",
      files: [
        ...DEMO_FILES,
        "src/app/_layout.tsx",
        "src/app/index.tsx",
        "app.json",
      ],
      message:
        "refactor(phase0.1): remove the Expo demo and the web target; two-route app",
    },
    {
      type: "commit",
      id: "tooling",
      files: [
        ".prettierrc.json",
        ".prettierignore",
        "eslint.config.js",
        "tsconfig.json",
        PACKAGE,
        LOCK,
        ".gitignore",
      ],
      message:
        "feat(phase0.1): Prettier, ESLint, strict TypeScript and a validate script; drop the demo and web scripts and packages",
    },

    // ---- progress
    {
      type: "replaceRegex",
      title: "PROGRESS.md: typecheck status",
      file: PROGRESS,
      pattern: /^- npm run typecheck:.*$/m,
      with: "- npm run typecheck: pass, 0 errors",
    },
    {
      type: "replaceRegex",
      title: "PROGRESS.md: lint status",
      file: PROGRESS,
      pattern: /^- npm run lint:.*$/m,
      with: "- npm run lint: pass, 0 problems",
    },
    {
      type: "replaceRegex",
      title: "PROGRESS.md: format status",
      file: PROGRESS,
      pattern: /^- npm run format:check:.*$/m,
      with: "- npm run format:check: pass",
    },
    {
      type: "progress",
      title: "record 0.1 in docs/PROGRESS.md",
      file: PROGRESS,
      before: "### Phase 1",
      entry: `
        #### 0.1 — Clean baseline — done
        | Unit | Location | Commits |
        | --- | --- | --- |
        | Expo demo and web target removed; two-route app | src/app/_layout.tsx, src/app/index.tsx, app.json | {{hash.removal}} (refactor) |
        | Prettier, ESLint, strict tsc, scripts (typecheck, lint, format, format:check, validate); web and demo scripts and packages dropped | .prettierrc.json, .prettierignore, eslint.config.js, tsconfig.json, package.json | {{hash.tooling}} (feat) |
        - Android and iOS only; the web target and react-dom / react-native-web are gone. Imports are relative; the "@/" alias is dropped.
        - Dropped as demo-only: ${DROPPED_PACKAGES.join(", ")}. Kept on purpose: expo-camera (the scanner phase decides), expo-router and its peers, react-native-reanimated/worklets/gesture-handler (template infrastructure), expo-font and expo-splash-screen (0.3).
        - jest-expo was ^54 on an SDK 57 project; it is now the version "expo install" gives for this SDK.
        - The splash screen is not held any more (the demo's animated overlay was what released it); 0.3 adds the font and theme gate and the release.
        - Not verified here: the app on a device or emulator. Run "npx expo start" and open it on Android and iOS.
        - Automated checks: typecheck, lint, format:check clean; jest runs with no tests yet (the first tests are 0.2).
      `,
    },
    {
      type: "commit",
      id: "progress",
      files: [PROGRESS],
      message: "fix(housekeeping): record Phase 0.1 in docs/PROGRESS.md",
    },
  ],
};
