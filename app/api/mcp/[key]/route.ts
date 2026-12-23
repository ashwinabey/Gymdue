import { same, baseUrl } from "@/lib/auth";
import { callTool, tools } from "@/lib/tools";
import { today } from "@/lib/core";

// Minimal stateless MCP server over Streamable HTTP. No AI runs here.
export async function POST(req: Request, { params }: { params: Promise<{ key: string }> }) {
  const secret = process.env.MCP_KEY;
  if (!secret || !same((await params).key, secret)) return new Response("Not found", { status: 404 });
  let msg: any;
  try { msg = await req.json(); }
  catch { return Response.json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, { status: 400 }); }
  const { id, method, params: p } = msg ?? {};
  if (id === undefined) return new Response(null, { status: 202 });
  const reply = (result: unknown) => Response.json({ jsonrpc: "2.0", id, result });

  if (method === "initialize")
    return reply({
      protocolVersion: p?.protocolVersion ?? "2025-06-18",
      capabilities: { tools: {} },
      serverInfo: { name: "gymdue", version: "1.0.0" },
      instructions: `GymDue tracks gym membership renewals. Today is ${today()} in India.`,
    });
  if (method === "ping") return reply({});
  if (method === "tools/list") return reply({ tools });
  if (method === "tools/call") {
    try {
      const out = await callTool(p?.name, p?.arguments ?? {}, await baseUrl());
      return reply({ content: [{ type: "text", text: JSON.stringify(out) }] });
    } catch (e: any) {
      return reply({ content: [{ type: "text", text: e.message }], isError: true });
    }
  }
  return Response.json({ jsonrpc: "2.0", id, error: { code: -32601, message: "Method not found" } });
}
