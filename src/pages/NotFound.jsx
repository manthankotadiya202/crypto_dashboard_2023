import React from "react";
import { Link as RouterLink } from "react-router-dom";
import { Box, Button, Typography } from "@mui/material";

export default function NotFound() {
  return (
    <Box sx={{ textAlign: "center", py: 12, px: 2 }}>
      <Typography variant="h3" component="h1" gutterBottom>
        This page doesn't exist
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        The link may be old or mistyped.
      </Typography>
      <Button component={RouterLink} to="/" variant="contained">
        Go to prices
      </Button>
    </Box>
  );
}
