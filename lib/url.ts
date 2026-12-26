// Prefix for files and pages under the deployment base path.
export const url = (path: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`

export const TEACHER_MAIL = "mailto:cabrera@esg-bonn.de"
