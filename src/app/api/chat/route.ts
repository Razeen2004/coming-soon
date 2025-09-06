import { Message } from "@/app/types";
import { NextResponse } from "next/server";
import { systemPrompt } from "@/app/system-prompt/index";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const messages = body.messages;

    // Get the last message as the prompt
    const lastMessage = messages[messages.length - 1];
    const prompt = lastMessage.content;

    // Create a new Headers object
    const headers = new Headers();
    headers.append("Content-Type", "application/json");

    const response = await fetch(`http://5.83.147.109:11434/api/generate`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        model: "deepseek-r1:7b",
        prompt: prompt,
        stream: true,
      }),
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.statusText}`);
    }

    const streamResponse = response.body;
    if (!streamResponse) {
      throw new Error('No response body received');
    }

    // Just pipe the upstream response directly to the client
    return new Response(streamResponse, {
      headers: {
        'Content-Type': 'application/x-ndjson',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error: any) {
    console.error("Error:", error);
    return NextResponse.json(
      { error: "Failed to get response from AI" },
      { status: 500 }
    );
  }
}