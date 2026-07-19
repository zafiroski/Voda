"use server";

import { AuthError } from "next-auth";
import { signIn } from "@/auth";

export const authenticate = async (
  _prevState: string | undefined,
  formData: FormData,
): Promise<string | undefined> => {
  try {
    await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      redirectTo: "/dashboard",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return "Invalid email or password.";
    }
    throw error; // re-throw the redirect so Next.js can handle it
  }
  return undefined;
};
