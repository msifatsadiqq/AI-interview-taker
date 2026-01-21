"use client";
import Image from "next/image";
import { useState } from "react";
import { cn, getTechLogos } from "@/lib/utils";

const DisplayTechIcons = ({ techStack }: TechIconProps) => {
  const techIcons = getTechLogos(techStack);
  const [failedImages, setFailedImages] = useState<Set<string>>(new Set());

  const handleImageError = (tech: string) => {
    setFailedImages((prev) => new Set(prev).add(tech));
  };

  return (
    <div className="flex flex-row">
      {techIcons.slice(0, 3).map(({ tech, url, fallback }, index) => (
        <div
          key={tech}
          className={cn(
            "relative group bg-slate-800/50 rounded-full p-2 flex items-center justify-center backdrop-blur-sm border border-white/10",
            index >= 1 && "-ml-3"
          )}
        >
          <span className="absolute bottom-full mb-2 hidden group-hover:flex px-2 py-1 text-xs text-white bg-slate-700 rounded-md shadow-lg whitespace-nowrap z-10">
            {tech}
          </span>

          <Image
            src={failedImages.has(tech) ? fallback : url}
            alt={tech}
            width={100}
            height={100}
            className="size-5"
            onError={() => handleImageError(tech)}
          />
        </div>
      ))}
    </div>
  );
};

export default DisplayTechIcons;
