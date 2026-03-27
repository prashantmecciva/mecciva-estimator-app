import prisma from '../lib/prisma';

export type ActionType =
  | 'USER_LOGIN' | 'USER_CREATE' | 'USER_DELETE'
  | 'CATALOG_CREATE' | 'CATALOG_UPDATE' | 'CATALOG_DELETE' | 'CATALOG_IMPORT' | 'CATALOG_EXPORT'
  | 'ESTIMATE_CREATE' | 'ESTIMATE_UPDATE' | 'ESTIMATE_DELETE' | 'ESTIMATE_EXPORT_PDF'
  | 'ESTIMATE_EXPORT_EXCEL' | 'ESTIMATE_SEND' | 'ESTIMATE_CLONE' | 'ESTIMATE_STATUS_CHANGE'
  | 'PRICE_CHANGE' | 'BULK_PRICE_UPDATE';

export async function logActivity(params: {
  userId?: string;
  action: ActionType;
  entityType?: string;
  entityId?: string;
  details?: any;
  ipAddress?: string;
}) {
  try {
    await prisma.activityLog.create({ data: params });
  } catch (error) {
    console.error('Failed to log activity:', error);
  }
}

export async function getActivityLogs(params: {
  page?: number;
  limit?: number;
  action?: string;
  userId?: string;
  entityType?: string;
}) {
  const { page = 1, limit = 50, action, userId, entityType } = params;
  const where: any = {};
  if (action) where.action = action;
  if (userId) where.userId = userId;
  if (entityType) where.entityType = entityType;

  const [logs, total] = await Promise.all([
    prisma.activityLog.findMany({
      where,
      include: { user: { select: { name: true, email: true, role: true } } },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.activityLog.count({ where }),
  ]);

  return { logs, total, page, totalPages: Math.ceil(total / limit) };
}
