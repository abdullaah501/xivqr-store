import clientPromise from "@/lib/mongoClient";
import { MongoDBAdapter } from "@auth/mongodb-adapter";
import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";

export const authOptions = {
  secret: process.env.SECRET,
  adapter: MongoDBAdapter(clientPromise),
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    })
  ],
  callbacks: {
    async signIn({ user, account }) {
  const client = await clientPromise;
  const db = client.db();

  const existingUser = await db.collection("users").findOne({ email: user.email });

  if (existingUser) {
    const existingAccount = await db.collection("accounts").findOne({
      provider: account.provider,
      providerAccountId: account.providerAccountId,
    });

    if (!existingAccount) {
      // Clean up any other accounts for this user+provider combo
      await db.collection("accounts").deleteMany({
        userId: existingUser._id,
        provider: account.provider,
      });

      // Link the account
      await db.collection("accounts").insertOne({
        userId: existingUser._id,
        provider: account.provider,
        type: account.type,
        providerAccountId: account.providerAccountId,
        access_token: account.access_token,
        token_type: account.token_type,
        scope: account.scope,
        id_token: account.id_token,
        session_state: account.session_state,
      });

      console.log(`✅ Linked ${account.provider} to user ${user.email}`);
    }
  }

  return true;
},

    async session({ session, user }) {
      if (!user) return session;

      console.log("test from secton", user);
      

      session.user.id = user.id;
      session.user.email = user.email;
      session.user.first_name = user.first_name;
      session.user.last_name = user.last_name;
      session.user.phone_number = user.phone_number;
      session.user.role = user.role;
      return session;
    },
  },
  events: {
    async createUser({ user }) {
      const client = await clientPromise;
      const db = client.db();

      try {
        await db.collection("users").updateOne(
          { email: user.email },
          {
            $set: {
              role: "user", // Default role
              createdAt: new Date(),
              provider: user.provider || "google",
            },
          }
        );
      } catch (error) {
        console.error("Error updating user document:", error);
        throw new Error("Failed to create user.");
      }
    },
  },
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };