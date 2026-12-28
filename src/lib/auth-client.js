import { createAuthClient } from "better-auth/react";
import { jwtClient, usernameClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  baseURL:
    typeof window !== "undefined"
      ? window.location.origin
      : process.env.NEXT_PUBLIC_BETTER_AUTH_URL ?? "http://localhost:3000",
  plugins: [usernameClient(), jwtClient()],
});

export const { signIn, signUp, signOut, useSession } = authClient;
