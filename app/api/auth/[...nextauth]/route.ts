import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { db } from "@/lib/db";
import bcrypt from "bcryptjs";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          console.log(`[auth] Missing credentials - email: ${!!credentials?.email}, password: ${!!credentials?.password}`);
          return null;
        }

        const rawEmail = String(credentials.email);
        const email = rawEmail.trim().toLowerCase();
        console.log(`[auth] Attempting login for email: "${email}" (raw: "${rawEmail}")`);

        try {
          const user = await db.user.findUnique({
            where: { email },
          });

          if (!user) {
            console.log(`[auth] No user found for email: ${email}`);
            return null;
          }

          console.log(`[auth] User found: id=${user.id}, email=${user.email}, hasHash=${!!user.passwordHash}, status=${user.accountStatus}, type=${user.accountType}`);

          if (!user.passwordHash) {
            console.log(`[auth] User ${email} has no passwordHash set`);
            return null;
          }

          const providedPassword = String(credentials.password);
          console.log(`[auth] Verifying password for ${email} (provided length: ${providedPassword.length}, hash prefix: ${user.passwordHash.substring(0, 7)}...)`);

          const isValid = await bcrypt.compare(providedPassword, user.passwordHash);
          if (!isValid) {
            console.log(`[auth] Invalid password for user: ${email}`);
            return null;
          }

          if (user.accountStatus !== "ACTIVE") {
            console.log(`[auth] User ${email} is not ACTIVE (status: ${user.accountStatus})`);
            return null;
          }

          console.log(`[auth] Login OK for ${email} (${user.accountType})`);
          return {
            id: user.id,
            name: user.fullName,
            email: user.email,
            fullName: user.fullName,
            accountType: user.accountType,
          };
        } catch (dbError) {
          console.error(`[auth] Database error during login for ${email}:`, dbError);
          return null;
        }
      },
    }),
  ],

  // Credentials provider REQUIRES JWT sessions; with an adapter present,
  // NextAuth would otherwise default to "database" strategy and fail.
  session: { strategy: "jwt" },

  callbacks: {
    // Allow all sign ins - no email verification required
    // Verification status is set on registration (emailVerified: true)
    async signIn() {
      return true;
    },

    async jwt({ token, user }) {
      if (user) {
        // User.id is optional in @auth/core's base type; only assign when present
        if (user.id) token.id = user.id;
        token.name = user.fullName;
        token.fullName = user.fullName;
        token.email = user.email;
        token.accountType = user.accountType;
      }
      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        // Fall back to the existing session user values where the token
        // may be undefined — AdapterUser requires non-null email/image.
        session.user = {
          ...session.user,
          id: token.id,
          name: token.name ?? session.user.name,
          email: token.email ?? session.user.email,
          image: token.picture ?? session.user.image,
          fullName: token.fullName,
          accountType: token.accountType,
        };
      }
      return session;
    },
  },

  secret: process.env.NEXTAUTH_SECRET,
  adapter: PrismaAdapter(db),
});

export const { GET, POST } = handlers;