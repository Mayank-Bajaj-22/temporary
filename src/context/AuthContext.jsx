import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from 'react';

import {
  supabase,
  isSupabaseConfigured,
} from '../lib/supabase';

const AuthContext = createContext(null);

/**
 * Verify administrator privileges.
 * Returns a boolean without modifying React state.
 */
async function checkAdminStatus(currentUser) {
  if (
    !currentUser ||
    !supabase ||
    !isSupabaseConfigured()
  ) {
    return false;
  }

  // 1. Verify secure app_metadata
  if (currentUser.app_metadata?.role === 'admin') {
    return true;
  }

  // 2. Verify admin_users membership
  try {
    const { data, error } = await supabase
      .from('admin_users')
      .select('id')
      .eq('id', currentUser.id)
      .maybeSingle();

    if (error) {
      console.error(
        'Administrator verification failed:',
        error.message
      );

      return false;
    }

    return Boolean(data);
  } catch (error) {
    console.error(
      'Unexpected administrator verification error:',
      error
    );

    return false;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  const mountedRef = useRef(false);
  const authVersionRef = useRef(0);

  const isConfigured = Boolean(
    supabase && isSupabaseConfigured()
  );

  /**
   * Clear authentication state.
   */
  const clearAuthState = useCallback(() => {
    authVersionRef.current += 1;

    setUser(null);
    setSession(null);
    setIsAdmin(false);
    setLoading(false);
  }, []);

  /**
   * Verify and synchronize authentication state.
   */
  const syncSession = useCallback(
    async (currentSession) => {
      const version = ++authVersionRef.current;

      if (!mountedRef.current) {
        return false;
      }

      setLoading(true);
      setIsAdmin(false);

      const currentUser = currentSession?.user ?? null;

      if (!currentUser) {
        setUser(null);
        setSession(null);
        setLoading(false);

        return false;
      }

      try {
        const authorized = await checkAdminStatus(
          currentUser
        );

        // Ignore outdated authentication requests
        if (
          !mountedRef.current ||
          version !== authVersionRef.current
        ) {
          return false;
        }

        setSession(currentSession);
        setUser(currentUser);
        setIsAdmin(authorized);

        return authorized;
      } catch (error) {
        if (
          mountedRef.current &&
          version === authVersionRef.current
        ) {
          setUser(null);
          setSession(null);
          setIsAdmin(false);

          setAuthError(
            'Unable to verify administrator session.'
          );
        }

        return false;
      } finally {
        if (
          mountedRef.current &&
          version === authVersionRef.current
        ) {
          setLoading(false);
        }
      }
    },
    []
  );

  /**
   * Initialize authentication and subscribe
   * to Supabase authentication events.
   */
  useEffect(() => {
    mountedRef.current = true;

    // Remove old demo authentication data
    localStorage.removeItem('buddhahome_demo_admin');

    // Fail closed if Supabase is not configured
    if (!isConfigured) {
      clearAuthState();

      setAuthError(
        'Authentication service is not configured.'
      );

      return () => {
        mountedRef.current = false;
      };
    }

    let pendingTimeout;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (event, newSession) => {
        if (!mountedRef.current) return;

        clearTimeout(pendingTimeout);

        if (event === 'SIGNED_OUT' || !newSession) {
          clearAuthState();
          return;
        }

        // Invalidate any previous verification
        authVersionRef.current += 1;

        setLoading(true);
        setIsAdmin(false);

        // Run database verification outside
        // Supabase's authentication callback
        pendingTimeout = setTimeout(() => {
          if (mountedRef.current) {
            void syncSession(newSession);
          }
        }, 0);
      }
    );

    return () => {
      mountedRef.current = false;

      authVersionRef.current += 1;

      clearTimeout(pendingTimeout);

      subscription?.unsubscribe();
    };
  }, [isConfigured, clearAuthState, syncSession]);

  /**
   * Authenticate an administrator.
   */
  const login = async (email, password) => {
    setAuthError(null);

    if (!isConfigured) {
      const error = new Error(
        'Authentication service is unavailable.'
      );

      setAuthError(error.message);

      throw error;
    }

    if (!email?.trim() || !password) {
      const error = new Error(
        'Please provide an email and password.'
      );

      setAuthError(error.message);

      throw error;
    }

    try {
      const { data, error } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (error) {
        throw error;
      }

      if (!data.user || !data.session) {
        throw new Error(
          'Unable to establish an authenticated session.'
        );
      }

      const authorized = await checkAdminStatus(
        data.user
      );

      if (!authorized) {
        await supabase.auth.signOut();

        clearAuthState();

        throw new Error(
          'Access denied: Your account does not have administrator privileges in BuddhaHome.'
        );
      }

      return data;
    } catch (error) {
      setAuthError(
        error.message || 'Authentication failed.'
      );

      throw error;
    }
  };

  /**
   * Terminate the administrator session.
   */
  const logout = async () => {
    setAuthError(null);

    if (!isConfigured) {
      clearAuthState();
      return;
    }

    try {
      const { error } = await supabase.auth.signOut({
        scope: 'local',
      });

      if (error) {
        throw error;
      }

      clearAuthState();
    } catch (error) {
      setAuthError(
        error.message || 'Unable to sign out.'
      );

      throw error;
    }
  };

  const value = {
    user,
    session,
    isAdmin,
    loading,
    authError,
    login,
    logout,
    isConfigured,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      'useAuth must be used within an AuthProvider'
    );
  }

  return context;
}