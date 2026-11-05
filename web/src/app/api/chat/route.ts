import { NextResponse } from "next/server";
import { chatSchema } from "../../../lib/chatSchema";
import { logger } from "../../../lib/logger";

export { chatSchema };

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const parseResult = chatSchema.safeParse(json);

    if (!parseResult.success) {
      logger.error("Chat validation error", parseResult.error, {
        route: "/api/chat",
      });
      return NextResponse.json(
        { error: "Invalid payload", details: parseResult.error.format() },
        { status: 422 },
      );
    }

    const { message } = parseResult.data;
    logger.info("Chat query processed", {
      route: "/api/chat",
      length: message.length,
    });

    return NextResponse.json({
      reply: `AutoFix Agent verified: query "${message}" processed successfully.`,
      status: "success",
    });
  } catch (error) {
    logger.error("Chat API unexpected failure", error, { route: "/api/chat" });
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
