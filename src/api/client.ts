import type { ApiEnvelope } from "./types";

const TRANSPORT_ERROR_CODE = 5000;

/** 前端统一的 API 前缀；Caddy 的 handle_path 会剥掉它。 */
export const API_PREFIX = "/api";

/** 业务失败：HTTP 可能仍是 200，结果看 code。 */
export class ApiError extends Error {
  readonly code: number;
  readonly traceId: string;

  constructor(code: number, message: string, traceId = "") {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.traceId = traceId;
  }
}

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  /** JSON 请求体；和 rawBody 二选一 */
  body?: unknown;
  /** 原始字节请求体（头像上传） */
  rawBody?: ArrayBuffer;
  /** 原始请求体的 Content-Type */
  contentType?: string;
};

/**
 * 浏览器里把相对路径解析成当前页面的绝对 URL。
 * 原生宿主没有页面，保持相对路径，交给宿主处理。
 */
function resolveApiPath(path: string): string {
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }
  if (
    import.meta.url.startsWith("http://") ||
    import.meta.url.startsWith("https://")
  ) {
    return new URL(path, import.meta.url).toString();
  }
  return path;
}

/**
 * 只做最小校验：确认它像一个信封。
 * data 不校验，因为成功时可能是 null，也可能是任意资源。
 */
function isApiEnvelope(value: unknown): value is ApiEnvelope<unknown> {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const candidate = value as {
    code?: unknown;
    message?: unknown;
    data?: unknown;
    meta?: unknown;
    trace_id?: unknown;
  };

  return (
    "data" in candidate &&
    typeof candidate.code === "number" &&
    typeof candidate.message === "string" &&
    typeof candidate.meta === "object" &&
    candidate.meta !== null &&
    typeof candidate.trace_id === "string"
  );
}

function parseEnvelope<T>(raw: string, status: number): ApiEnvelope<T> {
  let value: unknown;

  try {
    value = JSON.parse(raw);
  } catch {
    throw new ApiError(
      TRANSPORT_ERROR_CODE,
      `服务返回了非 JSON 响应（HTTP ${status}）`,
    );
  }

  if (!isApiEnvelope(value)) {
    throw new ApiError(
      TRANSPORT_ERROR_CODE,
      `服务返回了无法识别的响应（HTTP ${status}）`,
    );
  }

  return value as ApiEnvelope<T>;
}

/**
 * 发一个相对路径请求并解析信封。
 * - 业务失败（code !== 0）抛 ApiError
 * - 网络错误 / 非 JSON / 形状不对，统一抛 ApiError(5000)
 */
export async function request<T>(
  path: string,
  options: RequestOptions = {},
): Promise<ApiEnvelope<T>> {
  const headers: Record<string, string> = {
    Accept: "application/json",
  };

  const init: RequestInit = {
    method: options.method ?? "GET",
    headers,
  };

  if (options.rawBody !== undefined) {
    headers["Content-Type"] = options.contentType ?? "application/octet-stream";
    init.body = options.rawBody;
  } else if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
    init.body = JSON.stringify(options.body);
  }

  let response: Response;

  try {
    response = await fetch(resolveApiPath(path), init);
  } catch {
    throw new ApiError(TRANSPORT_ERROR_CODE, "网络请求失败，请检查服务是否启动");
  }

  let raw: string;

  try {
    raw = await response.text();
  } catch {
    throw new ApiError(
      TRANSPORT_ERROR_CODE,
      `读取响应失败（HTTP ${response.status}）`,
    );
  }

  const envelope = parseEnvelope<T>(raw, response.status);

  // 契约里业务失败是 HTTP 200；非 2xx 一律按传输层失败处理。
  if (!response.ok) {
    throw new ApiError(
      TRANSPORT_ERROR_CODE,
      envelope.message || `服务返回 HTTP ${response.status}`,
      envelope.trace_id,
    );
  }

  if (envelope.code !== 0) {
    throw new ApiError(envelope.code, envelope.message, envelope.trace_id);
  }

  return envelope;
}
