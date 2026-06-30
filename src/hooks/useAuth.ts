import { useCallback, useEffect, useState } from "react";
import { isSupabaseConfigured, supabase, type Student } from "../lib/supabase";

const defaultPlayerSlug = "jornada-bb";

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

  const createFreeStudent = useCallback(async (name?: string | null) => {
    const { data, error } = await supabase.rpc("create_free_student", {
      player_slug: defaultPlayerSlug,
      student_name: name || null,
    });

    if (error) throw error;
    return data as Student | null;
  }, []);

  const loadStudent = useCallback(async (authUserId: string, email?: string | null, name?: string | null, ensureFreeStudent = false) => {
    const { data, error } = await supabase
      .from("students")
      .select("*")
      .eq("auth_user_id", authUserId)
      .maybeSingle<Student>();

    let student = data;
    if (error) {
      console.error("Erro ao carregar aluno no Supabase:", error);
    }

    if (!student && ensureFreeStudent) {
      student = await createFreeStudent(name);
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
  }, [createFreeStudent]);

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
        await loadStudent(authUser.id, authUser.email, authUser.user_metadata?.name as string | undefined, true);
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
      void loadStudent(authUser.id, authUser.email, authUser.user_metadata?.name as string | undefined, true).finally(() => setIsLoading(false));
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

    if (error) throw new Error("E-mail ou senha inválidos. Verifique seus dados e tente novamente.");
    if (data.user) await loadStudent(data.user.id, data.user.email);
  }, [loadStudent]);

  const signup = useCallback(async (name: string, email: string, password: string) => {
    if (!isSupabaseConfigured) {
      throw new Error("Supabase nao configurado. Defina VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY.");
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
        },
      },
    });

    if (error) {
      const message = error.message.toLowerCase();
      if (message.includes("already") || message.includes("registered") || message.includes("exists")) {
        throw new Error("Este e-mail já tem uma conta. Use a opção \"Já sou aluno. Fazer login.\"");
      }
      throw error;
    }

    const authUser = data.user;
    const { data: sessionData } = await supabase.auth.getSession();
    if (!authUser || !sessionData.session) {
      throw new Error("Conta criada. Confirme seu e-mail, depois use a opção de login para acessar.");
    }

    await loadStudent(authUser.id, authUser.email, name || authUser.user_metadata?.name as string | undefined, true);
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
    student: user?.student ?? null,
    isLoading,
    isAuthenticated: Boolean(user),
    isPremium: Boolean(user?.isPremium),
    login,
    signup,
    logout,
    upgrade,
  };
}
