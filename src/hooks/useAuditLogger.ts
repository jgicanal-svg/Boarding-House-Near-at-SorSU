import { useState, useCallback } from 'react';
import { AuditLog, AuditLogAction, AuditLogActorRole } from '../types';
import { createAuditLog, fetchAuditLogs } from '../services/api';
import { supabase, isSupabaseConfigured } from '../services/supabase';

export interface LogActionInput {
  action: AuditLogAction;
  entityType: string;
  entityId?: string;
  details?: Record<string, unknown>;
  actorOverride?: {
    id?: string;
    email?: string;
    name?: string;
    role?: AuditLogActorRole;
  };
}

function resolveCurrentActor(override?: LogActionInput['actorOverride']): {
  userId: string;
  email: string;
  name: string;
  role: AuditLogActorRole;
} {
  try {
    const verifierToken = localStorage.getItem('ssu_verifier_token');
    const ownerToken = localStorage.getItem('ssu_owner_token');
    const studentToken = localStorage.getItem('ssu_student_token');
    const storedRole = localStorage.getItem('ssu_user_role') as AuditLogActorRole | null;

    const detectedRole: AuditLogActorRole =
      override?.role ||
      storedRole ||
      (verifierToken ? 'VERIFIER' : ownerToken ? 'OWNER' : studentToken ? 'STUDENT' : 'SYSTEM');

    const storedEmail =
      override?.email ||
      localStorage.getItem('ssu_user_email') ||
      (detectedRole === 'VERIFIER'
        ? 'verifier@sorsu.edu.ph'
        : detectedRole === 'OWNER'
        ? 'owner@bulanowner.com'
        : detectedRole === 'STUDENT'
        ? 'student@sorsu.edu.ph'
        : 'system@ssubulan-housing.edu.ph');

    const storedName =
      override?.name ||
      localStorage.getItem('ssu_user_name') ||
      (detectedRole === 'VERIFIER' ? localStorage.getItem('ssu_verifier_name') : null) ||
      (detectedRole === 'OWNER' ? localStorage.getItem('ssu_owner_name') : null) ||
      (detectedRole === 'STUDENT' ? localStorage.getItem('ssu_student_name') : null) ||
      storedEmail.split('@')[0] ||
      'SSU User';

    const storedUserId =
      override?.id ||
      localStorage.getItem('ssu_user_id') ||
      storedEmail;

    return {
      userId: storedUserId,
      email: storedEmail,
      name: storedName,
      role: detectedRole
    };
  } catch {
    const fallbackEmail = override?.email || 'system@ssubulan-housing.edu.ph';
    return {
      userId: override?.id || fallbackEmail,
      email: fallbackEmail,
      name: override?.name || 'SSU User',
      role: override?.role || 'SYSTEM'
    };
  }
}

/**
 * Reusable audit logger hook for recording and querying major user actions
 * (listing creation, verification status updates, profile changes, password resets, reports)
 * into both Supabase `public.audit_logs` and the backend audit store.
 */
export function useAuditLogger() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshLogs = useCallback(
    async (filters?: { action?: string; role?: string; limit?: number }): Promise<AuditLog[]> => {
      setLoading(true);
      setError(null);
      try {
        const backendLogs = await fetchAuditLogs(filters);

        if (isSupabaseConfigured) {
          try {
            let query = supabase
              .from('audit_logs')
              .select('*')
              .order('created_at', { ascending: false })
              .limit(filters?.limit || 100);

            if (filters?.action) {
              query = query.eq('action', filters.action);
            }
            if (filters?.role) {
              query = query.eq('actor_role', filters.role);
            }

            const { data: sbLogs, error: sbErr } = await query;
            if (!sbErr && Array.isArray(sbLogs) && sbLogs.length > 0) {
              const seen = new Set(
                backendLogs.map((l) => `${l.action}|${l.entity_id || ''}|${l.created_at.slice(0, 16)}`)
              );
              const merged = [...backendLogs];
              for (const row of sbLogs as AuditLog[]) {
                const sig = `${row.action}|${row.entity_id || ''}|${String(row.created_at || '').slice(0, 16)}`;
                if (!seen.has(sig)) {
                  seen.add(sig);
                  merged.push(row);
                }
              }
              merged.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
              setLogs(merged);
              setLoading(false);
              return merged;
            }
          } catch {
            // Safe fallback to backend logs if Supabase table is pending migration
          }
        }

        setLogs(backendLogs);
        setLoading(false);
        return backendLogs;
      } catch (err: any) {
        setError(err?.message || 'Unable to load audit logs.');
        setLoading(false);
        return [];
      }
    },
    []
  );

  const logAction = useCallback(async (input: LogActionInput): Promise<AuditLog | null> => {
    const actor = resolveCurrentActor(input.actorOverride);
    const timestamp = new Date().toISOString();
    const payload = {
      user_id: actor.userId,
      actor_email: actor.email,
      actor_name: actor.name,
      actor_role: actor.role,
      action: input.action,
      entity_type: input.entityType,
      entity_id: input.entityId,
      details: input.details || {}
    };

    let recordedLog: AuditLog | null = null;

    try {
      const res = await createAuditLog(payload);
      recordedLog = res.log;
      setLogs((prev) => [res.log, ...prev]);
    } catch (err) {
      console.warn('[useAuditLogger] Failed to persist log to backend API:', err);
    }

    if (isSupabaseConfigured) {
      try {
        await supabase.from('audit_logs').insert([
          {
            user_id: payload.user_id,
            actor_email: payload.actor_email,
            actor_name: payload.actor_name,
            actor_role: payload.actor_role,
            action: payload.action,
            entity_type: payload.entity_type,
            entity_id: payload.entity_id || null,
            details: payload.details,
            created_at: timestamp
          }
        ]);
      } catch {
        // Non-blocking: backend API retains the audit trail even if Supabase table is pending migration
      }
    }

    return recordedLog;
  }, []);

  return {
    logs,
    loading,
    error,
    refreshLogs,
    logAction
  };
}
