import { useCallback, useEffect, useState } from "react";
import { isSupabaseConfigured, supabase, type Student } from "../lib/supabase";

export type User = {
  id: string;
  name: string;
  email: string;
  isPremium: boolean;
  createdAt: string;
  student: Student | null;
};

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadStudent = useCallback(async (authUserId: string, email?: string | null) => {
    const { data: student, error } = await supabase
      .from("students")
      .select("*")
      .eq("auth_user_id", authUserId)
      .maybeSingle<Student>();

    if (error) {
      console.error("Erro ao carregar aluno no Supabase:", error);
    }

    const activeAccess = student?.access_status === "active";
    const activeStudent = !student || student.status === "active";

    setUser({
      id: authUserId,
      name: student?.name || email || "Aluno BB",
      email: student?.email || email || "",
      isPremium: Boolean(activeAccess && activeStudent),
      createdAt: student?.created_at || new Date().toISOString(),
      student: student ?? null,
    });
  }, []);

  useEffect(() => {
    let mounted = true;

    async function bootstrap() {
      if (!isSupabaseConfigured) {
        if (mounted) {
          setUser(null);
          setIsLoading(false);
        }
        return;
      }

      const { data, error } = await supabase.auth.getSession();
      if (error) console.error("Erro ao recuperar sessao Supabase:", error);

      const authUser = data.session?.user;
      if (mounted && authUser) {
        await loadStudent(authUser.id, authUser.email);
      } else if (mounted) {
        setUser(null);
      }

      if (mounted) setIsLoading(false);
    }

    void bootstrap();

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const authUser = session?.user;
      if (!authUser) {
        setUser(null);
        setIsLoading(false);
        return;
      }
      void loadStudent(authUser.id, authUser.email).finally(() => setIsLoading(false));
    });

    return () => {
      mounted = false;
      data.subscription.unsubscribe();
    };
  }, [loadStudent]);

  const login = useCallback(async (email: string, password: string) => {
    if (!isSupabaseConfigured) {
      throw new Error("Supabase nao configurado. Defina VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY.");
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;
    if (data.user) await loadStudent(data.user.id, data.user.email);
  }, [loadStudent]);

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
  }, []);

  const upgrade = useCallback(() => {
    if (user) void loadStudent(user.id, user.email);
  }, [loadStudent, user]);

  return {
    user,
    isLoading,
    isAuthenticated: Boolean(user),
    isPremium: Boolean(user?.isPremium),
    login,
    logout,
    upgrade,
  };
}
