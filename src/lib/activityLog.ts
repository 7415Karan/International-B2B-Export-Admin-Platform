/**
 * ==============================================================================
 * MOHANLAL & SONS EXIM PRIVATE LIMITED - AUDIT & ACTIVITY LOGGING ENGINE
 * Centralized audit trail for administrative operations, security events,
 * and commodity / enquiry workflow state transitions.
 * ==============================================================================
 */

import { prisma } from "@/lib/prisma";

export type AuditAction =
  | "LOGIN_SUCCESS"
  | "LOGIN_FAILED"
  | "LOGIN_RATE_LIMITED"
  | "LOGOUT"
  | "CREATE_PRODUCT"
  | "UPDATE_PRODUCT"
  | "DELETE_PRODUCT"
  | "CREATE_CATEGORY"
  | "DELETE_CATEGORY"
  | "UPDATE_ENQUIRY_STATUS"
  | "UPDATE_ENQUIRY_NOTES"
  | "CREATE_CERTIFICATE"
  | "UPDATE_CERTIFICATE"
  | "DELETE_CERTIFICATE"
  | "UPDATE_SITE_SETTINGS"
  | "UPDATE_WEBSITE_CONTENT"
  | "CREATE_BANNER"
  | "DELETE_BANNER"
  | "CREATE_NEWS_ARTICLE"
  | "DELETE_NEWS_ARTICLE"
  | "CREATE_ADMIN_USER"
  | "UPDATE_ADMIN_USER"
  | "DEACTIVATE_ADMIN_USER"
  | "CHANGE_ADMIN_PASSWORD";

export interface LogActivityParams {
  userId?: string | null;
  action: AuditAction | string;
  entityType: string;
  entityId?: string | null;
  details?: Record<string, any> | null;
  ipAddress?: string | null;
}

/**
 * Record an administrative activity log entry into PostgreSQL
 * Non-blocking & resilient: failures will not disrupt the primary user transaction.
 */
export async function recordActivityLog(params: LogActivityParams): Promise<void> {
  try {
    await prisma.activityLog.create({
      data: {
        userId: params.userId || null,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId || null,
        details: params.details ?? undefined,
        ipAddress: params.ipAddress || null,
      },
    });
  } catch (error) {
    // Log fallback in dev or when database is offline
    if (process.env.NODE_ENV !== "production") {
      console.log(`[ACTIVITY LOG] ${params.action} (${params.entityType}):`, params.details || "");
    }
  }
}
