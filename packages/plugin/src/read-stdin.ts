/**
 * Read all stdin as string. Works with both pipe and interactive input.
 */
export function readStdin(): Promise<string> {
  return new Promise((resolve) => {
    const chunks: Buffer[] = []
    process.stdin.on('data', (chunk) => chunks.push(Buffer.from(chunk)))
    process.stdin.on('end', () => resolve(Buffer.concat(chunks).toString('utf-8')))
    process.stdin.on('error', () => resolve(''))

    // If stdin is not a pipe (no data), resolve immediately
    if (process.stdin.isTTY) resolve('')
  })
}
