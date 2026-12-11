import axios from "axios";
import { makeStyles, createTheme } from "@material-ui/core/styles";
import { ThemeProvider } from "@material-ui/core";
import { CircularProgress } from "@material-ui/core";
import React, { useEffect, useState } from "react";
import { HistoricalChart } from "../config/api";

import SelectButton from "./SelectButton";
import { chartDays } from "../config/data";
import { CryptoState } from "../CryptoContext";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJs,
  Title,
  Tooltip,
  LineElement,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  Filler,
} from "chart.js";
ChartJs.register(
  Title,
  Tooltip,
  LineElement,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  Filler
);

const useStyles = makeStyles((theme) => ({
  container: {
    width: "75%",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 25,
    padding: 40,
    [theme.breakpoints.down("md")]: {
      width: "100%",
      marginTop: 0,
      padding: 20,
      paddingTop: 0,
    },
  },
}));

const darkTheme = createTheme({
  palette: {
    primary: {
      main: "#fff",
    },
    type: "dark",
  },
});

const CoinInfo = ({ coin }) => {
  const [historicData, setHistoricData] = useState();
  const [days, setDays] = useState(1);
  const { currency } = CryptoState();
  const [flag, setflag] = useState(false);
  const [error, setError] = useState("");

  const classes = useStyles();

  useEffect(() => {
    let cancelled = false;
    setflag(false);
    setError("");
    axios
      .get(HistoricalChart(coin.id, days, currency))
      .then(({ data }) => {
        if (cancelled) return;
        setHistoricData(data?.prices || []);
        setflag(true);
      })
      .catch((err) => {
        console.error("Failed to load chart", err);
        if (!cancelled)
          setError(
            err?.response?.status === 429
              ? "Too many requests to CoinGecko. Please wait a minute and try again."
              : "Could not load chart data."
          );
      });
    return () => {
      cancelled = true;
    };
  }, [coin.id, currency, days]);

  const formatTime = (date) => {
    const h = date.getHours();
    const m = String(date.getMinutes()).padStart(2, "0");
    const suffix = h >= 12 ? "PM" : "AM";
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return `${h12}:${m} ${suffix}`;
  };

  return (
    <ThemeProvider theme={darkTheme}>
      <div className={classes.container}>
        {error ? (
          <div style={{ color: "#ff6b6b", padding: 20 }}>{error}</div>
        ) : !historicData || flag === false ? (
          <CircularProgress
            style={{ color: "gold" }}
            size={250}
            thickness={1}
          />
        ) : (
          <>
            <Line
              data={{
                labels: historicData.map((coin) => {
                  const date = new Date(coin[0]);
                  return days === 1
                    ? formatTime(date)
                    : date.toLocaleDateString();
                }),

                datasets: [
                  {
                    data: historicData.map((coin) => coin[1]),
                    label: `Price ( Past ${days} Days ) in ${currency}`,
                    borderColor: "#EEBC1D",
                  },
                ],
              }}
              options={{
                elements: {
                  point: {
                    radius: 1,
                  },
                },
              }}
            />
            <div
              style={{
                display: "flex",
                marginTop: 20,
                justifyContent: "space-around",
                width: "100%",
              }}
            >
              {chartDays.map((day) => (
                <SelectButton
                  key={day.value}
                  onClick={() => setDays(day.value)}
                  selected={day.value === days}
                >
                  {day.label}
                </SelectButton>
              ))}
            </div>
          </>
        )}
      </div>
    </ThemeProvider>
  );
};

export default CoinInfo;
