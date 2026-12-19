// Runs a second (or third) dev server side by side with `npm run dev`.
//   npm run dev:gold    ->  http://localhost:3001 (black & gold shop, products from a Google Sheet, no admin)
//   npm run dev:admin   ->  http://localhost:3002 (admin panel: orders, products, settings)
// Usage: node scripts/dev-theme.mjs <theme|admin> <port>
import { spawn } from "node:child_process"

const [theme = "ivory", port = "3001"] = process.argv.slice(2)
const isAdmin = theme === "admin"
const isGold = theme === "gold"

const child = spawn("npx", ["next", "dev", "-p", port], {
  stdio: "inherit",
  shell: true,
  env: {
    ...process.env,
    // The admin panel uses the Alpine palette
    NEXT_PUBLIC_SITE_THEME: isAdmin ? "alpine" : theme,
    ...(isAdmin ? { SITE_MODE: "admin" } : {}),
    ...(isGold ? { SITE_MODE: "sheet" } : {}),
    // Own build folder, so it doesn't clash with the default server's .next
    NEXT_DIST_DIR: `.next-${theme}`,
  },
})

child.on("exit", (code) => process.exit(code ?? 0))
