import MediaLibrary from "@/components/admin/MediaLibrary";

export default function MediaPage() {
  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-slate-900">Media Library</h1>
      <p className="mt-1 text-sm text-slate-500">
        Upload images, videos, PDFs and datasheets. Copy a file's URL and paste it anywhere in Branding or Content —
        e.g. the homepage hero video.
      </p>
      <div className="mt-8">
        <MediaLibrary />
      </div>
    </div>
  );
}
