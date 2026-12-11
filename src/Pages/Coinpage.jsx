import { makeStyles } from "@material-ui/core/styles";
import { Typography, LinearProgress } from "@material-ui/core";

import axios from "axios";
import { useEffect, useState, useContext } from "react";
import { useParams } from "react-router-dom";
import ReactHtmlParser from "react-html-parser";
import CoinInfo from "../components/CoinInfo";
import { SingleCoin } from "../config/api";
import { numberWithCommas } from "../components/Banner/Carousel";
import { CryptoState } from "../CryptoContext";
import { searchContext } from "../SearchContext";
import Header from "../components/Header";

const useStyles = makeStyles((theme) => ({
  container: {
    display: "flex",
    [theme.breakpoints.down("md")]: {
      flexDirection: "column",
      alignItems: "center",
    },
  },
  sidebar: {
    width: "30%",
    [theme.breakpoints.down("md")]: {
      width: "100%",
    },
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    padding: 20,
    marginTop: 25,
    borderRight: "2px solid grey",
  },
  heading: {
    fontWeight: "bold",
    marginBottom: 20,
    fontFamily: "Montserrat",
  },
  description: {
    width: "100%",
    fontFamily: "Montserrat",
    padding: 25,
    paddingBottom: 15,
    paddingTop: 0,
    textAlign: "justify",
  },
  marketData: {
    alignSelf: "start",
    padding: 25,
    paddingTop: 10,
    width: "100%",
    [theme.breakpoints.down("md")]: {
      display: "flex",
      justifyContent: "space-around",
    },
    [theme.breakpoints.down("sm")]: {
      flexDirection: "column",
      alignItems: "center",
    },
    [theme.breakpoints.down("xs")]: {
      alignItems: "start",
    },
  },
}));

const CoinPage = () => {
  const { id } = useParams();
  const [coin, setCoin] = useState();
  const [error, setError] = useState("");
  const { setisSearch } = useContext(searchContext);
  const { currency, symbol } = CryptoState();
  const classes = useStyles();

  useEffect(() => {
    setisSearch(false);
  }, [setisSearch]);

  useEffect(() => {
    let cancelled = false;
    setCoin(undefined);
    setError("");
    axios
      .get(SingleCoin(id))
      .then(({ data }) => {
        if (!cancelled) setCoin(data);
      })
      .catch((err) => {
        console.error("Failed to load coin", err);
        if (!cancelled)
          setError(
            err?.response?.status === 429
              ? "Too many requests to CoinGecko. Please wait a minute and refresh."
              : "Could not load this coin. Please try again later."
          );
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (error)
    return (
      <>
        <Header />
        <Typography style={{ padding: 40, color: "#ff6b6b" }}>{error}</Typography>
      </>
    );

  if (!coin) return <LinearProgress style={{ backgroundColor: "gold" }} />;

  const cur = currency.toLowerCase();
  const firstSentence = (coin?.description?.en || "").split(". ")[0];

  return (
    <>
      <div
        style={{
          paddingLeft: 0,
          paddingRight: 0,
          display: "flex",
          flexDirection: "column",
          height: "100%",
          backgroundColor: "#14161a",
        }}
      >
        <Header />
        <div className={classes.container}>
          <div className={classes.sidebar}>
            <img
              src={coin?.image?.large}
              alt={coin?.name}
              height="200"
              style={{ marginBottom: 20 }}
            />
            <Typography variant="h3" className={classes.heading}>
              {coin?.name}
            </Typography>
            <Typography variant="subtitle1" className={classes.description}>
              {firstSentence ? <>{ReactHtmlParser(firstSentence)}.</> : null}
            </Typography>
            <div className={classes.marketData}>
              <span style={{ display: "flex" }}>
                <Typography variant="h5" className={classes.heading}>
                  Rank:
                </Typography>
                &nbsp; &nbsp;
                <Typography
                  variant="h5"
                  style={{
                    fontFamily: "Montserrat",
                  }}
                >
                  {numberWithCommas(coin?.market_cap_rank)}
                </Typography>
              </span>

              <span style={{ display: "flex" }}>
                <Typography variant="h5" className={classes.heading}>
                  Current Price:
                </Typography>
                &nbsp; &nbsp;
                <Typography
                  variant="h5"
                  style={{
                    fontFamily: "Montserrat",
                  }}
                >
                  {symbol}{" "}
                  {numberWithCommas(coin?.market_data?.current_price?.[cur])}
                </Typography>
              </span>
              <span style={{ display: "flex" }}>
                <Typography variant="h5" className={classes.heading}>
                  Market Cap:
                </Typography>
                &nbsp; &nbsp;
                <Typography
                  variant="h5"
                  style={{
                    fontFamily: "Montserrat",
                  }}
                >
                  {symbol}{" "}
                  {numberWithCommas(
                    Math.round((coin?.market_data?.market_cap?.[cur] ?? 0) / 1e6)
                  )}
                  M
                </Typography>
              </span>
            </div>
          </div>
          <CoinInfo coin={coin} />
        </div>
      </div>
    </>
  );
};

export default CoinPage;
