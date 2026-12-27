import { parseContent, serialize, type CustomContent } from "@/lib/custom-content"

// Chrome and Edge only; not part of the TypeScript DOM types yet.
type DirectoryPicker = (options: { id: string; mode: "readwrite" }) => Promise<FileSystemDirectoryHandle>

const picker = () => (window as unknown as { showDirectoryPicker?: DirectoryPicker }).showDirectoryPicker

export const canPickFolder = () => typeof picker() === "function"

const CONTENT_FILE = "eigene-inhalte.json"

async function readText(directory: FileSystemDirectoryHandle, name: string) {
  return (await (await directory.getFileHandle(name)).getFile()).text()
}

async function write(directory: FileSystemDirectoryHandle, name: string, data: string | Blob) {
  const stream = await (await directory.getFileHandle(name, { create: true })).createWritable()
  await stream.write(data)
  await stream.close()
}

/** Lets the teacher pick the project folder; null when they change their mind. */
export async function pickProject(): Promise<FileSystemDirectoryHandle | null> {
  let folder: FileSystemDirectoryHandle
  try {
    folder = await picker()!({ id: "esg-informatik", mode: "readwrite" })
  } catch (error) {
    if ((error as DOMException).name === "AbortError") return null
    throw error
  }
  const name = await readText(folder, "package.json").then((text) => JSON.parse(text).name).catch(() => null)
  if (name !== "robotic") throw new Error("Das ist nicht der Projektordner. Wähle den Ordner „robotic“, in dem die Datei package.json liegt.")
  return folder
}

const contentFolder = (project: FileSystemDirectoryHandle) => project.getDirectoryHandle("content")

export async function loadContent(project: FileSystemDirectoryHandle): Promise<CustomContent> {
  return parseContent(JSON.parse(await readText(await contentFolder(project), CONTENT_FILE)))
}

/** Writes new files first: a failure in between never leaves a link to a missing file. */
export async function saveContent(project: FileSystemDirectoryHandle, content: CustomContent, files: Map<string, File>) {
  if (files.size) {
    const publicFolder = await project.getDirectoryHandle("public")
    const folder = await publicFolder.getDirectoryHandle("material", { create: true })
    for (const [name, file] of files) await write(folder, name, file)
  }
  await write(await contentFolder(project), CONTENT_FILE, serialize(content))
}

export async function materialFiles(project: FileSystemDirectoryHandle): Promise<string[]> {
  try {
    const folder = await (await project.getDirectoryHandle("public")).getDirectoryHandle("material")
    const names: string[] = []
    for await (const name of (folder as unknown as { keys(): AsyncIterable<string> }).keys()) names.push(name)
    return names
  } catch {
    return []
  }
}

export function download(name: string, data: string | Blob) {
  const link = document.createElement("a")
  link.href = URL.createObjectURL(typeof data === "string" ? new Blob([data], { type: "application/json" }) : data)
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
