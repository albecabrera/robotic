import { expect, test as base } from "@playwright/test"

// A page that is left while it still loads reports its unfinished requests.
const interrupted = /ChunkLoadError|due to access control checks/

/** Fails a test when the page reports an error or a missing file. */
export const test = base.extend<{ watchErrors: void }>({
  watchErrors: [
    async ({ page }, use) => {
      const errors: string[] = []
      page.on("pageerror", (error) => errors.push(error.message))
      page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
      await use()
      expect(errors.filter((error) => !interrupted.test(error)), "errors in the console").toEqual([])
    },
    { auto: true },
  ],
})

export { expect }
