/** What our answer says beside its message. A field it doesn't say stays `undefined`. */
export interface ErrorDetails {
	apiCode?: string
	fix?: string
	retryable?: boolean
}

export class ScreenshotAPIError extends Error {
	readonly status: number
	/** The package's own word for the kind of error, such as `screenshot_failed`. */
	readonly code: string
	/** The API's `code`, such as `SCREENSHOT_FAILED`. */
	declare readonly apiCode?: string
	/** What to do about it, in a sentence. */
	declare readonly fix?: string
	/** Whether the same call may work later without a change. */
	declare readonly retryable?: boolean

	constructor(
		message: string,
		status: number,
		code: string,
		details: ErrorDetails = {}
	) {
		super(message)
		this.name = 'ScreenshotAPIError'
		this.status = status
		this.code = code
		// Only what was given: a printed error has no empty lines, and a subclass may have a getter of the name.
		const { apiCode, fix, retryable } = details
		if (apiCode !== undefined) this.apiCode = apiCode
		if (fix !== undefined) this.fix = fix
		if (retryable !== undefined) this.retryable = retryable
	}
}

export class ScreenshotNetworkError extends ScreenshotAPIError {
	readonly cause: unknown

	constructor(message: string, cause?: unknown) {
		super(message, 0, 'network_error')
		this.name = 'ScreenshotNetworkError'
		this.cause = cause
	}
}

export class ScreenshotTimeoutError extends ScreenshotAPIError {
	readonly timeoutMs: number

	constructor(timeoutMs: number) {
		super(
			`Screenshot request timed out after ${timeoutMs}ms`,
			0,
			'timeout_error'
		)
		this.name = 'ScreenshotTimeoutError'
		this.timeoutMs = timeoutMs
	}
}

export class AuthenticationError extends ScreenshotAPIError {
	constructor(message: string, details?: ErrorDetails) {
		super(message, 401, 'authentication_error', details)
		this.name = 'AuthenticationError'
	}
}

export class InsufficientCreditsError extends ScreenshotAPIError {
	readonly balance: number

	constructor(message: string, balance: number, details?: ErrorDetails) {
		super(message, 402, 'insufficient_credits', details)
		this.name = 'InsufficientCreditsError'
		this.balance = balance
	}
}

export class InvalidAPIKeyError extends ScreenshotAPIError {
	constructor(message: string, details?: ErrorDetails) {
		super(message, 403, 'invalid_api_key', details)
		this.name = 'InvalidAPIKeyError'
	}
}

export class ScreenshotFailedError extends ScreenshotAPIError {
	constructor(message: string, details?: ErrorDetails) {
		super(message, 500, 'screenshot_failed', details)
		this.name = 'ScreenshotFailedError'
	}
}
