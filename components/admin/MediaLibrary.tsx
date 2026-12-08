"use client";

import { useRef, useState } from "react";
import { Copy, ImagePlus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { uploadToCloudinary } from "./fields";
import { Card, PageHeader, useToast } from "./ui";

/**
 * Lightweight media tool: upload images to Cloudinary and copy their URL.
 * Images are organised in Cloudinary folders (sd-travels/<folder>); browse/delete them in the Cloudinary console.
 */
export function MediaLibrary() {
  const toast = useToast();
  const input = useRef<HTMLInputElement>(null);
  const [folder, setFolder] = useState("general");
  const [uploads, setUploads] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    try {
      for (const file of Array.from(files)) {
        const url = await uploadToCloudinary(file, folder);
        setUploads((u) => [url, ...u]);
      }
      toast("success", "Upload complete");
    } catch (e) {
      toast("error", e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <>
      <PageHeader title="Media" description="Upload images once and reuse their URLs anywhere in the CMS. Recommended: landscape JPG/WebP, at least 2000px wide, under 10 MB." />
      <Card className="p-6">
        <div className="flex flex-wrap items-center gap-3">
          <select className="field-input w-48 py-2" value={folder} onChange={(e) => setFolder(e.target.value)}>
            {["general", "hero", "tours", "destinations", "experiences", "festivals"].map((f) => <option key={f} value={f}>{f}</option>)}
          </select>
          <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => onFiles(e.target.files)} />
          <Button onClick={() => input.current?.click()} disabled={busy}>
            {busy ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />} Upload images
          </Button>
        </div>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {uploads.map((url) => (
            <li key={url} className="overflow-hidden rounded-xl border border-line">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt="" className="aspect-[4/3] w-full object-cover" />
              <button className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-navy hover:bg-ivory" onClick={() => navigator.clipboard.writeText(url).then(() => toast("success", "URL copied"))}>
                <Copy className="size-3.5 shrink-0" /> <span className="truncate">{url}</span>
              </button>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
