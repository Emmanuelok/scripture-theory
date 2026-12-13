"use client";

import { createAuthClient } from "better-auth/react";
import { magicLinkClient } from "better-auth/client/plugins";

// Talks to /api/auth on the same site (Better Auth). Sessions live in an
// http-only cookie, so nothing about the session is readable from scripts.
export const authClient = createAuthClient({ plugins: [magicLinkClient()] });
