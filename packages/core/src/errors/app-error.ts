// Typed application errors (conventions §7). Every thrown error carries a stable `code`
// and an HTTP status plus a safe message, so the edge can map it to a consistent API
// response. Throw these, never bare strings.
export class AppError extends Error {
  readonly code: string;
  readonly httpStatus: number;

  constructor(code: string, message: string, httpStatus = 500) {
    super(message);
    this.name = new.target.name;
    this.code = code;
    this.httpStatus = httpStatus;
  }
}

/** The requested tenant does not exist. */
export class UnknownTenantError extends AppError {
  constructor(tenantId: string) {
    super('unknown_tenant', `Unknown tenant: ${tenantId}`, 404);
  }
}

/** Tenant-scoped work was attempted with no tenant resolved. */
export class MissingTenantContextError extends AppError {
  constructor() {
    super(
      'missing_tenant_context',
      'No tenant context: resolve the tenant before accessing tenant-scoped data.',
      500,
    );
  }
}
