import React from "react";
import { IconButton, Tooltip } from "@mui/material";
import StarIcon from "@mui/icons-material/Star";
import StarBorderIcon from "@mui/icons-material/StarBorder";
import { useCrypto } from "../context/CryptoContext";

export default function WatchStar({ id, name, size = "small" }) {
  const { isWatched, toggleWatch } = useCrypto();
  const watched = isWatched(id);
  const label = watched ? `Remove ${name} from watchlist` : `Add ${name} to watchlist`;
  return (
    <Tooltip title={watched ? "Remove from watchlist" : "Add to watchlist"}>
      <IconButton
        size={size}
        aria-label={label}
        aria-pressed={watched}
        onClick={(e) => {
          e.stopPropagation();
          toggleWatch(id);
        }}
        sx={{ color: watched ? "primary.main" : "text.secondary" }}
      >
        {watched ? <StarIcon fontSize="inherit" /> : <StarBorderIcon fontSize="inherit" />}
      </IconButton>
    </Tooltip>
  );
}
