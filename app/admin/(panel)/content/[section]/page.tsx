import { notFound } from "next/navigation";
import Link from "next/link";
import { getContent, isValidSection } from "@/lib/content";
import ContentEditor from "@/components/admin/ContentEditor";

export default async function ContentSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!isValidSection(section)) notFound();
  const data = getContent(section);

  return (
    <div>
      <div className="flex items-center gap-3 text-sm text-slate-400">
        <Link href="/admin/content" className="hover:text-accent-deep">Content</Link>
        <span>/</span>
        <span className="font-semibold capitalize text-slate-700">{section}</span>
      </div>
      <h1 className="mt-2 font-heading text-2xl font-bold capitalize text-slate-900">Edit: {section}</h1>
      <p className="mt-1 text-sm text-slate-500">
        Structured JSON editor with live validation. Text, lists, items — everything is editable. Saving publishes instantly.
      </p>
      <div className="mt-8">
        <ContentEditor section={section} initialData={data} />
      </div>
    </div>
  );
}
