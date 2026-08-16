import { inngest } from "./client";

export const helloWorld = inngest.createFunction(
  {
    id: "hello-world",
    triggers: { event: "test/hello.world" },
  },
  async ({ event, step }) => {
    const message = await step.run("build-message", async () => {
      return `Hello ${event.data.name ?? "world"}!`;
    });

    await step.sleep("wait-a-moment", "1s");

    return { message };
  }
);

export const functions = [helloWorld];
