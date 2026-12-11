import React, { useEffect } from "react";
import GlobalStats from "../components/GlobalStats";
import TickerTape from "../components/TickerTape";
import CoinsTable from "../components/CoinsTable";

export default function HomePage() {
  useEffect(() => {
    document.title = "Crypto Dashboard: live prices";
  }, []);

  return (
    <>
      <GlobalStats />
      <TickerTape />
      <CoinsTable />
    </>
  );
}
