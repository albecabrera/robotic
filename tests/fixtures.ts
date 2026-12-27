import { expect, test as base } from "@playwright/test"

// A page that is left while it still loads reports its unfinished requests.
const interrupted = /ChunkLoadError|due to access control checks/

/** Fails a test when the page reports an error or a missing file. */
export const test = base.extend<{ watchErrors: void }>({
  // Pages arrive as finished HTML; input before React has taken over would be lost.
  page: async ({ page }, use) => {
    const ready = () =>
      page.waitForFunction(
        () => [...document.querySelectorAll("main a, main button, main input, main textarea")].every((el) => Object.keys(el).some((key) => key.startsWith("__reactProps"))),
        undefined,
        // By default this checks once per drawn frame, and some tests draw none.
        { polling: 100 },
      )
    const { goto, reload } = page
    page.goto = async (...args) => {
      const response = await goto.apply(page, args)
      await ready()
      return response
    }
    page.reload = async (...args) => {
      const response = await reload.apply(page, args)
      await ready()
      return response
    }
    await use(page)
  },
  watchErrors: [
    async ({ page }, use) => {
      const errors: string[] = []
      page.on("pageerror", (error) => errors.push(error.message))
      page.on("console", (message) => message.type() === "error" && errors.push(`${message.text()} ${message.location().url}`))
      await use()
      expect(errors.filter((error) => !interrupted.test(error)), "errors in the console").toEqual([])
    },
    { auto: true },
  ],
})

export { expect }
