// Simple request/response logger with timing and error logging

export function requestLogger(req, res, next) {
  const start = process.hrtime.bigint();
  const { method, originalUrl } = req;
  res.on("finish", () => {
    const end = process.hrtime.bigint();
    const durationMs = Number(end - start) / 1_000_000;
    const status = res.statusCode;
    console.log(
      `[${new Date().toISOString()}] ${method} ${originalUrl} -> ${status} (${durationMs.toFixed(
        1
      )} ms)`
    );
  });
  next();
}

export function errorLogger(err, req, res, next) {
  console.error(
    `[${new Date().toISOString()}] ERROR ${req.method} ${req.originalUrl}:`,
    err.stack || err
  );
  next(err);
}

// Log whether Gemini API key is configured (masking sensitive value)
export function logGeminiKeyStatus() {
  const key = process.env.GEMINI_API_KEY || "";
  const configured = Boolean(key);
  const masked = configured
    ? key.length <= 8
      ? "********"
      : `${key.slice(0, 4)}****${key.slice(-4)}`
    : "<not set>";
  console.log(`[Gemini] API key configured: ${configured}. Key: ${masked}`);
}

