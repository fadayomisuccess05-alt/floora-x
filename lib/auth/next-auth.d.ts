// NextAuth v5 (Auth.js) TypeScript module augmentation.
//
// In NextAuth v5 the User / Session / JWT / AdapterUser interfaces live in
// @auth/core — "next-auth" re-exports them, so augmenting the "@auth/core/*"
// modules is what actually merges with the library types.
//
// We extend them with the Floora-X fields from the Prisma User model:
//   - fullName     (User.fullName in prisma/schema.prisma)
//   - accountType  (User.accountType, the AccountType enum from the
//                   generated Prisma client, so JWT/session values stay
//                   consistent with the database)
//
// NOTE on emailVerified: @auth/core declares AdapterUser.emailVerified as
// Date | null while the Prisma User model uses Boolean. Re-declaring
// emailVerified here would create an impossible intersection type across the
// `AdapterUser extends User` boundary. Nothing in the app reads
// session.user.emailVerified, so we deliberately leave that field to the
// library's own Date | null convention.

import "next-auth";
import type { AccountType } from "@/app/generated/prisma/client";

declare module "@auth/core/types" {
  interface User {
    fullName: string;
    accountType: AccountType;
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    id: string;
    fullName: string;
    accountType: AccountType;
  }
}

declare module "@auth/core/adapters" {
  // AdapterUser extends User; these declarations are identical to the User
  // ones above, which is required for interface merging to succeed.
  interface AdapterUser {
    fullName: string;
    accountType: AccountType;
  }
}
