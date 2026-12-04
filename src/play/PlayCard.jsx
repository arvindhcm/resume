import { motion } from "framer-motion";

export default function PlayCard({
  item,
  isActive,
  focusWidth,
  sliverWidth,
  height,
  transition,
  onClick,
}) {
  const LiveDemo = item.demo;

  return (
    <motion.li
      initial={false}
      animate={{ width: isActive ? focusWidth : sliverWidth }}
      transition={transition}
      style={{ height }}
      className="relative shrink-0 overflow-hidden rounded-sm bg-surface-alt ring-1 ring-border-strong/40 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-4 has-[a:focus-visible]:outline-ink"
    >
      {LiveDemo ? (
        <>
          {!isActive && (
            <button
              type="button"
              aria-label={`Show ${item.title}`}
              data-cursor-label="View"
              onClick={onClick}
              className="peer pointer-events-auto absolute inset-0 z-10 cursor-pointer border-0 bg-transparent p-0 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink"
            />
          )}
          {/* Inactive demos stay mounted as their own preview but can't be
              tapped; the overlay button above brings them into focus. */}
          <div
            inert={isActive ? undefined : ""}
            style={{ width: focusWidth, height }}
            className={`absolute top-0 left-1/2 -translate-x-1/2 transition-opacity duration-700 ease-cs-out ${
              isActive ? "" : "opacity-80 peer-hover:opacity-100"
            }`}
          >
            <LiveDemo isActive={isActive} />
          </div>
        </>
      ) : (
        <a
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          draggable="false"
          aria-label={isActive ? `Open ${item.title} live` : `Show ${item.title}`}
          aria-current={isActive ? "true" : undefined}
          data-cursor-label={isActive ? "Open live" : "View"}
          onClick={onClick}
          className="group pointer-events-auto absolute inset-0 block cursor-pointer outline-none"
        >
          {/* Media keeps the expanded size at all times so a collapsed card
              reveals a centered slice instead of a squashed thumbnail. Only
              the focused card mounts the animated file, so off-screen cards
              don't download or play it; the rest show its first frame. */}
          <div
            style={{ width: focusWidth, height }}
            className={`absolute top-0 left-1/2 -translate-x-1/2 transition-[scale,opacity] duration-700 ease-cs-out ${
              isActive ? "group-hover:scale-[1.015]" : "opacity-80 group-hover:opacity-100"
            }`}
          >
            <img
              src={item.poster}
              alt={isActive ? "" : item.alt}
              draggable="false"
              className="absolute inset-0 size-full object-cover"
            />
            {isActive && item.video && (
              <video
                src={item.video}
                poster={item.poster}
                autoPlay
                muted
                loop
                playsInline
                disablePictureInPicture
                aria-label={item.alt}
                className="pointer-events-none absolute inset-0 size-full object-cover"
              />
            )}
            {isActive && !item.video && (
              <img
                src={item.snapshot}
                alt={item.alt}
                draggable="false"
                className="absolute inset-0 size-full object-cover"
              />
            )}
          </div>
        </a>
      )}
    </motion.li>
  );
}
