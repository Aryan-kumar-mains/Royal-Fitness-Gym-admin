"use client";

import { useState } from "react";
import { avatarColor, initialsOf } from "@/lib/utils/format";
import { cn } from "@/lib/utils";

export default function UserAvatar({ user, size = 32, className }) {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(user.profileImage) && !failed;
  const { bg, fg } = avatarColor(user.id || user.fullName);

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-semibold",
        className,
      )}
      style={{
        width: size,
        height: size,
        fontSize: size * 0.36,
        backgroundColor: showImage ? "transparent" : bg,
        color: fg,
      }}
      title={user.fullName}
    >
      {showImage ? (
        // Avatars come from arbitrary upload hosts, so plain <img> keeps this resilient.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={user.profileImage}
          alt={user.fullName}
          width={size}
          height={size}
          className="h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        initialsOf(user.fullName)
      )}
    </span>
  );
}
