"use client";

import { ConvexProvider, ConvexReactClient, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState } from "react";
import { X } from "lucide-react";

interface Media {
  _id: string;
  filename: string;
  type: string;
  url: string;
  source: string;
  uploadedAt: number;
}

interface MediaPickerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (url: string, type: "image" | "video") => void;
}

let convexClient: ConvexReactClient | null = null;

function getConvexClient(): ConvexReactClient | null {
  const url = process.env.NEXT_PUBLIC_CONVEX_URL;
  if (!url || url === "https://your-deployment.convex.cloud") {
    return null;
  }
  if (!convexClient) {
    convexClient = new ConvexReactClient(url);
  }
  return convexClient;
}

function MediaThumbnail({ url, type }: { url: string; type: string }) {
  if (type === "video") {
    return (
      <video
        src={url}
        className="w-full h-20 object-cover rounded"
        preload="metadata"
      />
    );
  }
  return (
    <img
      src={url}
      alt="media"
      loading="lazy"
      decoding="async"
      className="w-full h-20 object-cover rounded"
    />
  );
}

function MediaGrid({
  items,
  onSelectItem,
}: {
  items: Media[];
  onSelectItem: (url: string, type: string) => void;
}) {
  if (items.length === 0) {
    return (
      <div className="text-center py-8 text-slate-400">
        No media found. Upload some first!
      </div>
    );
  }

  return (
    <div className="media-grid">
      {items.map((media: Media) => (
        <div
          key={media._id}
          onClick={() => onSelectItem(media.url, media.type)}
          className="media-item"
        >
          <MediaThumbnail url={media.url} type={media.type} />
          <p className="media-filename">{media.filename}</p>
        </div>
      ))}
    </div>
  );
}

function ConvexMediaGrid({
  selectedType,
  onSelectItem,
}: {
  selectedType: "all" | "image" | "video";
  onSelectItem: (url: string, type: string) => void;
}) {
  const allMedia = useQuery(
    api.media.listMedia,
    selectedType === "all" ? {} : "skip"
  ) as Media[] | undefined;

  const typedMedia = useQuery(
    api.media.listMediaByType,
    selectedType === "all" ? "skip" : { type: selectedType }
  ) as Media[] | undefined;

  const items = (selectedType === "all" ? allMedia : typedMedia) ?? [];

  return <MediaGrid items={items} onSelectItem={onSelectItem} />;
}

export default function MediaPicker({
  isOpen,
  onClose,
  onSelect,
}: MediaPickerProps) {
  const [selectedType, setSelectedType] = useState<"all" | "image" | "video">(
    "all"
  );

  if (!isOpen) return null;

  const client = getConvexClient();

  const handleSelect = (url: string, type: string) => {
    const mediaType =
      type === "video" ? ("video" as const) : ("image" as const);
    onSelect(url, mediaType);
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Select Media</h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setSelectedType("all")}
            className={`px-4 py-2 rounded transition ${
              selectedType === "all"
                ? "bg-blue-600 text-white"
                : "bg-slate-700 text-slate-300 hover:bg-slate-600"
            }`}
          >
            All
          </button>
          <button
            onClick={() => setSelectedType("image")}
            className={`px-4 py-2 rounded transition ${
              selectedType === "image"
                ? "bg-blue-600 text-white"
                : "bg-slate-700 text-slate-300 hover:bg-slate-600"
            }`}
          >
            Images
          </button>
          <button
            onClick={() => setSelectedType("video")}
            className={`px-4 py-2 rounded transition ${
              selectedType === "video"
                ? "bg-blue-600 text-white"
                : "bg-slate-700 text-slate-300 hover:bg-slate-600"
            }`}
          >
            Videos
          </button>
        </div>

        {client ? (
          <ConvexProvider client={client}>
            <ConvexMediaGrid
              selectedType={selectedType}
              onSelectItem={handleSelect}
            />
          </ConvexProvider>
        ) : (
          <MediaGrid items={[]} onSelectItem={handleSelect} />
        )}
      </div>
    </div>
  );
}
