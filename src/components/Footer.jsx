import React from "react";
import { Box, Link, Typography } from "@mui/material";

export default function Footer() {
  return (
    <Box
      component="footer"
      sx={{
        borderTop: 1,
        borderColor: "divider",
        py: 3,
        px: 2,
        mt: 6,
        textAlign: "center",
      }}
    >
      <Typography variant="body2" color="text.secondary">
        Market data from{" "}
        <Link href="https://www.coingecko.com" target="_blank" rel="noreferrer">
          CoinGecko
        </Link>
        . Prices refresh every minute while this tab is open.
      </Typography>
    </Box>
  );
}
