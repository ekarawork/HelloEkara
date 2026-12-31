"use client";

import { useCallback, useEffect, useState } from "react";
import Cropper, { Area } from "react-easy-crop";

import {
  X,
  ZoomIn,
  RotateCcw,
  Crop,
  Check,
} from "lucide-react";

interface SocialCalendarImageCropModalProps {
  isOpen: boolean;
  file: File | null;
  onApply: (croppedFile: File) => void;
  onCancel: () => void;
}

type AspectRatioOption = {
  label: string;
  value: number | null;
};

const ASPECT_RATIOS: AspectRatioOption[] = [
  { label: "Original", value: null },
  { label: "1:1", value: 1 },
  { label: "4:5", value: 4 / 5 },
  { label: "9:16", value: 9 / 16 },
];

export default function SocialCalendarImageCropModal({
  isOpen,
  file,
  onApply,
  onCancel,
}: SocialCalendarImageCropModalProps) {
  const [imageUrl, setImageUrl] = useState("");
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [aspect, setAspect] = useState<number | null>(4 / 5);
  const [originalAspect, setOriginalAspect] = useState(4 / 5);
  const [croppedAreaPixels, setCroppedAreaPixels] =
    useState<Area | null>(null);
  const [isCropping, setIsCropping] = useState(false);

  /* =====================================================
     CREATE IMAGE URL
  ===================================================== */

  useEffect(() => {
    if (!isOpen || !file) {
      setImageUrl("");
      return;
    }

    const url = URL.createObjectURL(file);

    setImageUrl(url);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setAspect(4 / 5);
    setCroppedAreaPixels(null);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [isOpen, file]);

  /* =====================================================
     IMAGE LOADED
  ===================================================== */

  const handleMediaLoaded = useCallback(
    (mediaSize: { width: number; height: number }) => {
      const ratio = mediaSize.width / mediaSize.height;

      setOriginalAspect(ratio);
    },
    []
  );

  /* =====================================================
     CROP COMPLETE
  ===================================================== */

  const handleCropComplete = useCallback(
    (_croppedArea: Area, croppedArea: Area) => {
      setCroppedAreaPixels(croppedArea);
    },
    []
  );

  /* =====================================================
     GET CROPPED IMAGE
  ===================================================== */

  const createCroppedImage = async (
    imageSrc: string,
    pixelCrop: Area,
    originalFile: File
  ): Promise<File> => {
    const image = new Image();

    image.src = imageSrc;

    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () =>
        reject(new Error("Unable to load image."));
    });

    const canvas = document.createElement("canvas");

    canvas.width = Math.round(pixelCrop.width);
    canvas.height = Math.round(pixelCrop.height);

    const context = canvas.getContext("2d");

    if (!context) {
      throw new Error("Unable to process image.");
    }

    context.drawImage(
      image,
      pixelCrop.x,
      pixelCrop.y,
      pixelCrop.width,
      pixelCrop.height,
      0,
      0,
      canvas.width,
      canvas.height
    );

    const outputType = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ].includes(originalFile.type)
      ? originalFile.type
      : "image/jpeg";

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => {
          if (!result) {
            reject(new Error("Unable to crop image."));
            return;
          }

          resolve(result);
        },
        outputType,
        0.92
      );
    });

    const extension =
      outputType === "image/png"
        ? ".png"
        : outputType === "image/webp"
          ? ".webp"
          : ".jpg";

    const baseName = originalFile.name.replace(/\.[^/.]+$/, "");

    return new File(
      [blob],
      `${baseName}-cropped${extension}`,
      {
        type: outputType,
        lastModified: Date.now(),
      }
    );
  };

  /* =====================================================
     APPLY CROP
  ===================================================== */

  const handleApplyCrop = async () => {
    if (!file || !imageUrl || !croppedAreaPixels) {
      return;
    }

    try {
      setIsCropping(true);

      const croppedFile = await createCroppedImage(
        imageUrl,
        croppedAreaPixels,
        file
      );

      onApply(croppedFile);
    } catch (error) {
      console.error("Image cropping failed:", error);
      alert("Unable to crop image. Please try again.");
    } finally {
      setIsCropping(false);
    }
  };

  /* =====================================================
     RESET CROP
  ===================================================== */

  const handleReset = () => {
    setCrop({ x: 0, y: 0 });
    setZoom(1);
  };

  if (!isOpen || !file || !imageUrl) {
    return null;
  }

  const selectedAspect = aspect ?? originalAspect;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="flex max-h-[95vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">

        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-[#2E3192]">
              <Crop size={20} />
            </div>

            <div>
              <h2 className="text-base font-semibold text-slate-800">
                Crop & Adjust Image
              </h2>

              <p className="max-w-[250px] truncate text-xs text-slate-500">
                {file.name}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            disabled={isCropping}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:opacity-50"
            aria-label="Close crop modal"
          >
            <X size={20} />
          </button>
        </div>

        {/* ASPECT RATIO */}
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 px-5 py-3">
          <span className="mr-2 text-xs font-semibold text-slate-500">
            Aspect Ratio
          </span>

          {ASPECT_RATIOS.map((option) => {
            const isActive = aspect === option.value;

            return (
              <button
                key={option.label}
                type="button"
                onClick={() => {
                  setAspect(option.value);
                  setCrop({ x: 0, y: 0 });
                  setZoom(1);
                  setCroppedAreaPixels(null);
                }}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                  isActive
                    ? "border-[#2E3192] bg-[#2E3192] text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:bg-indigo-50"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        {/* CROP AREA */}
        <div className="relative min-h-[280px] flex-1 bg-slate-950">
          <Cropper
            image={imageUrl}
            crop={crop}
            zoom={zoom}
            aspect={selectedAspect}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={handleCropComplete}
            onMediaLoaded={handleMediaLoaded}
            minZoom={1}
            maxZoom={3}
            restrictPosition
            objectFit="contain"
            showGrid
          />
        </div>

        {/* ZOOM CONTROL */}
        <div className="border-t border-slate-100 px-5 py-4">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
              <ZoomIn size={17} />
              Zoom
            </div>

            <span className="text-xs font-semibold text-slate-500">
              {zoom.toFixed(1)}x
            </span>
          </div>

          <input
            type="range"
            min={1}
            max={3}
            step={0.1}
            value={zoom}
            onChange={(event) =>
              setZoom(Number(event.target.value))
            }
            className="h-1.5 w-full cursor-pointer accent-[#2E3192]"
          />
        </div>

        {/* FOOTER */}
        <div className="flex flex-col-reverse gap-3 border-t border-slate-200 bg-slate-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={handleReset}
            disabled={isCropping}
            className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
          >
            <RotateCcw size={15} />
            Reset
          </button>

          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            <button
              type="button"
              onClick={onCancel}
              disabled={isCropping}
              className="rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleApplyCrop}
              disabled={isCropping || !croppedAreaPixels}
              className="flex items-center justify-center gap-2 rounded-lg bg-[#2E3192] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#252879] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Check size={16} />
              {isCropping ? "Applying..." : "Apply Crop"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}