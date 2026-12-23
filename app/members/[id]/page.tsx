import Link from "next/link";
import { notFound } from "next/navigation";
import { requireOwner } from "@/lib/auth";
import { store } from "@/lib/store";
import { saveMember, deleteMember } from "../../actions";
import Fields from "../../fields";

export default async function Edit({ params, searchParams }: {
  params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }>;
}) {
  await requireOwner();
  const m = await store().get("id", (await params).id);
  if (!m) notFound();
  const { error } = await searchParams;
  return (
    <>
      <p><Link href="/">← All members</Link></p>
      <h1>Edit {m.name}</h1>
      {error && <p className="error">{error}</p>}
      <form action={saveMember.bind(null, m.id)} className="card"><Fields m={m} /><p><button>Save</button></p></form>
      <details className="card">
        <summary>Delete member</summary>
        <form action={deleteMember.bind(null, m.id)}><p><button className="danger">Delete {m.name} permanently</button></p></form>
      </details>
    </>
  );
}
