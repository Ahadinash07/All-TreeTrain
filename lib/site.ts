export const baseUrl = (url: string) => {
  try {
    return new URL(url).origin
  } catch {
    return 'http://localhost:3000'
  }
}
