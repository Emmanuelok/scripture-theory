import { it } from "vitest";
import { audit } from "../scripts/bible/audit-world.mjs";

it.runIf(process.env.GITHUB_ACTIONS)("audits the public sources for the world Bible import", audit, 600000);
