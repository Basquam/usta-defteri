"use client";

import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { getActiveDataMode } from "@/lib/data/repository";
import {
  getCurrentUser,
  onAuthStateChange,
  signInWithEmail,
  signOut as signOutWithSupabase,
  signUpWithEmail,
} from "@/lib/supabase/auth";

export function useAuth() {
  const isSupabaseMode = getActiveDataMode() === "supabase";
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(isSupabaseMode);

  useEffect(() => {
    if (!isSupabaseMode) {
      setIsLoading(false);
      return;
    }

    let mounted = true;
    getCurrentUser().then((currentUser) => {
      if (!mounted) return;
      setUser(currentUser);
      setIsLoading(false);
    });

    const unsubscribe = onAuthStateChange((nextUser) => {
      setUser(nextUser);
      setIsLoading(false);
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, [isSupabaseMode]);

  return {
    user,
    isLoading,
    isAuthenticated: isSupabaseMode ? Boolean(user) : true,
    isSupabaseMode,
    signIn: signInWithEmail,
    signUp: signUpWithEmail,
    signOut: signOutWithSupabase,
  };
}
