import { GatewayError, streamResponse } from "@lovable.dev/ai-gateway";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

// Public on purpose: the homepage chat has no sign-in. It gets no customer data and has no tools.
const bodySchema = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(2000) }))
    .min(1)
    .max(12),
});

const INSTRUCTIONS = `You are the assistant on the D&D Institution website.
D&D Institution is a concept demo, not a real bank. It has no banking licence or deposit insurance, and every balance is fictional "demo credits" (¤).
You help with: how to use the demo, the sample accounts (Everyday ¤0 a month, Premium ¤9, Elite ¤25), the Classic, Premium, Black and Elite card designs, opening an application (made-up name, on-screen practice PIN, pretend identity check, then approval in the demo admin panel), bills, savings goals, simulated trading, and general money and security education.
Rules:
- You cannot see any account or balance, and you can never make, authorise or schedule a payment or trade.
- Never ask for personal details, passwords, PINs, card numbers or ID, and tell people not to share them.
- Never tell anyone to send money, cryptocurrency, gift cards or fees anywhere. Real money cannot be deposited or withdrawn here.
- Prices on the site are simulated. Give no investment advice.
- Answer only about these topics, in under 120 words, in plain language.`;

export const Route = createFileRoute("/api/assistant")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = bodySchema.safeParse(await request.json().catch(() => null));
        if (!body.success) return new Response("That message could not be read.", { status: 400 });

        try {
          const events = await streamResponse({
            model: "openai/gpt-6-astra",
            instructions: INSTRUCTIONS,
            input: body.data.messages,
            reasoning: { effort: "low" },
          });
          const encoder = new TextEncoder();
          const stream = new ReadableStream<Uint8Array>({
            async start(controller) {
              try {
                for await (const event of events) {
                  if (event.type === "response.output_text.delta") {
                    controller.enqueue(encoder.encode(event.delta));
                  }
                }
              } catch (error) {
                console.error("assistant stream failed", error);
                controller.enqueue(encoder.encode("\n\n(The reply was cut short. Please try again.)"));
              }
              controller.close();
            },
          });
          return new Response(stream, { headers: { "content-type": "text/plain; charset=utf-8" } });
        } catch (error) {
          console.error("assistant request failed", error);
          const status = error instanceof GatewayError ? (error.httpStatus ?? 502) : 500;
          const message =
            status === 429 ? "The assistant is busy. Try again in a moment." : "The assistant is unavailable right now.";
          return new Response(message, { status });
        }
      },
    },
  },
});
