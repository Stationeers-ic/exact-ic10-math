function crc32Table(): Uint32Array {
	const table = new Uint32Array(256)
	let c: number
	for (let n = 0; n < 256; n++) {
		c = n
		for (let k = 0; k < 8; k++) {
			c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
		}
		table[n] = c
	}
	return table
}

const CRC32_TABLE: Readonly<Uint32Array> = crc32Table()
const TEXT_ENCODER = new TextEncoder()

/**
 * Computes a CRC32 hash of the given string and returns it as a number.
 *
 * @example
 * ```ts
 * const h = hashString("hello")
 * ```
 * @remarks In-game: HASH("")
 */
export function hashString(string: string | Uint8Array): number {
	const bytes =
		typeof string === "string" ? TEXT_ENCODER.encode(string) : string
	let crc = 0xffffffff
	for (let i = 0; i < bytes.length; i++) {
		crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8)
	}
	return crc ^ 0xffffffff
}

/**
 * Computes a CRC32 hash of the data from the given ReadableStream and returns it as a number.
 */
export async function hashStream(
	stream: ReadableStream<Uint8Array | string>,
): Promise<number> {
	const reader = stream.getReader()
	let crc = 0xffffffff

	while (true) {
		const { done, value: chunk } = await reader.read()
		if (done) break

		const bytes: Uint8Array =
			typeof chunk === "string" ? TEXT_ENCODER.encode(chunk) : chunk
		for (let i = 0; i < bytes.length; i++) {
			crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8)
		}
	}
	return crc ^ 0xffffffff
}
