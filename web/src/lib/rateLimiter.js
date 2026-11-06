/**
 * In-Memory Sliding Window Rate Limiter for API Protection
 */
export class SlidingWindowRateLimiter {
  constructor({ maxRequests = 10, windowMs = 60000 } = {}) {
    this.maxRequests = maxRequests
    this.windowMs = windowMs
    this.clientRequests = new Map()
  }

  isAllowed(clientId) {
    if (!clientId || typeof clientId !== 'string') {
      clientId = 'anonymous'
    }

    const now = Date.now()
    const windowStart = now - this.windowMs

    let timestamps = this.clientRequests.get(clientId) || []
    
    // تصفية الطلبات القديمة خارج الإطار الزمني الحالي
    timestamps = timestamps.filter(ts => ts > windowStart)

    if (timestamps.length >= this.maxRequests) {
      this.clientRequests.set(clientId, timestamps)
      return {
        allowed: false,
        remaining: 0,
        retryAfterMs: Math.ceil(timestamps[0] + this.windowMs - now)
      }
    }

    timestamps.push(now)
    this.clientRequests.set(clientId, timestamps)

    return {
      allowed: true,
      remaining: this.maxRequests - timestamps.length,
      retryAfterMs: 0
    }
  }

  reset() {
    this.clientRequests.clear()
  }
}
