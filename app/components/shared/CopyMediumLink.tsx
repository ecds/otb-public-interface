import { faCopy } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useEffect, useState } from "react";
import { mediumLinkKey } from "~/utils/mediumLink";
import type { TTourMedium } from "~/types";

interface Props {
  className?: string;
  medium: Pick<TTourMedium, "filename" | "id">;
  path: string;
}

// Renders nothing for a medium with neither a filename nor an id.
const CopyMediumLink = ({
  medium,
  className = "text-blue-700 hover:text-blue-900",
  path,
}: Props) => {
  const [directLink, setDirectLink] = useState<string>();
  const [isCopied, setIsCopied] = useState<boolean>(false);
  const image = mediumLinkKey(medium);

  useEffect(() => {
    if (!window || !image) return;
    const { protocol, host } = window.location;
    let { pathname } = window.location;
    if (!pathname.includes(path)) pathname += `/${path}`;
    setDirectLink(`${protocol}//${host}${pathname}?image=${image}`);
  }, [image, path]);

  const handleClick = async () => {
    if (!directLink) return;
    try {
      // Use the modern Clipboard API
      await navigator.clipboard.writeText(directLink);
      setIsCopied(true);

      // Reset the button text back to "Copy" after 2 seconds
      setTimeout(() => {
        setIsCopied(false);
      }, 2000);
    } catch (err) {
      console.error("Failed to copy text: ", err);
    }
  };

  if (directLink) {
    return (
      <>
        {/* Not disabled while "Copied" shows, so keyboard focus stays put. */}
        <button
          onClick={handleClick}
          className={`ps-4 pt-2 underline ${className}`}
        >
          {isCopied ? (
            "Copied"
          ) : (
            <>
              Copy Link <FontAwesomeIcon icon={faCopy} />
            </>
          )}
        </button>
        <span role="status" className="sr-only">
          {isCopied ? "Link copied" : ""}
        </span>
      </>
    );
  }
  return <></>;
};

export default CopyMediumLink;
