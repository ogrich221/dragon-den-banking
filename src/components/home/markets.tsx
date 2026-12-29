import { Link } from "@tanstack/react-router";
import { CircleCheck, EyeOff, KeyRound, ShieldCheck, Snowflake } from "lucide-react";
import { useState } from "react";

import { Icon } from "@/components/icons";
import { Phone } from "@/components/mockups";
import { PriceChart } from "@/components/price-chart";
import { Section } from "@/components/section";
import { Button } from "@/components/ui/button";
import { ASSETS, findAsset, priceSeries, RANGES, type Range } from "@/lib/demo-market";
import { useBank } from "@/lib/demo-store";

const FILTERS = ["All", "Crypto", "Stock", "Metal", "Forex"] as const;

export function Markets() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [selected, setSelected] = useState("btc");
  const asset = findAsset(selected);
  return (
    <Section
      id="investing"
      eyebrow="Markets"
      title="Trade Crypto, Stocks, Gold and Forex."
      text="Explore financial markets and monitor your investment portfolio from one convenient platform. All prices here are simulated, not live."
    >
      <div className="flex flex-wrap justify-center gap-2">
        {FILTERS.map((item) => (
          <Button key={item} size="sm" variant={filter === item ? "default" : "outline"} className="rounded-full" onClick={() => setFilter(item)}>
            {item}
          </Button>
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <ul className="overflow-hidden rounded-2xl border bg-card">
          {ASSETS.filter((item) => filter === "All" || item.kind === filter).map((item) => (
            <li key={item.id} className="border-b last:border-0">
              <button
                type="button"
                aria-pressed={selected === item.id}
                onClick={() => setSelected(item.id)}
                className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 p-3 text-left aria-pressed:bg-secondary"
              >
                <span className="card-classic grid size-10 place-items-center rounded-full text-[0.65rem] font-bold">{item.symbol.slice(0, 3)}</span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-bold">{item.name}</span>
                  <span className="text-xs text-muted-foreground">{item.symbol} · {item.kind}</span>
                </span>
                <span className="text-right text-sm font-bold">
                  ${item.price.toLocaleString("en-US")}
                  <span className={item.drift >= 0 ? "block text-xs text-positive" : "block text-xs text-negative"}>
                    {item.drift >= 0 ? "▲" : "▼"} {Math.abs(item.drift)}%
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        {asset && (
          <div className="self-start rounded-2xl border bg-card p-6 shadow-soft lg:sticky lg:top-12">
            <h3 className="font-bold">{asset.name}</h3>
            <PriceChart points={priceSeries(asset, "1M")} label={`${asset.name} simulated price over one month`} className="mt-4" />
            <div className="mt-5 grid grid-cols-2 gap-3">
              <Button asChild className="bg-positive text-on-color hover:bg-positive/90">
                <Link to="/dashboard" search={{ view: "invest", asset: asset.id, side: "buy" }}>Buy</Link>
              </Button>
              <Button asChild className="bg-negative text-on-color hover:bg-negative/90">
                <Link to="/dashboard" search={{ view: "invest", asset: asset.id, side: "sell" }}>Sell</Link>
              </Button>
            </div>
          </div>
        )}
      </div>
    </Section>
  );
}

export function Gold() {
  const [range, setRange] = useState<Range>("1D");
  const gold = findAsset("xau");
  return (
    <section id="gold" className="bg-card px-4 py-16 sm:px-8">
      <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-2">
        <div>
          <p className="inline-block rounded-full bg-secondary px-3 py-1 text-xs font-bold uppercase tracking-widest text-secondary-foreground">Gold & digital assets</p>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">Hold pretend gold and crypto beside your cash</h2>
          <p className="mt-4 text-muted-foreground">Buy and sell with demo credits. Every trade asks for the practice PIN.</p>
          <ul className="mt-5 space-y-3 text-sm">
            {["Gold (XAU) and silver at simulated prices", "Portfolio value on your dashboard", "Charts over four time ranges"].map((point) => (
              <li key={point} className="flex gap-2"><CircleCheck aria-hidden="true" className="size-5 shrink-0 text-positive" /> {point}</li>
            ))}
          </ul>
          <Button asChild className="mt-7 rounded-full"><Link to="/dashboard" search={{ view: "invest" }}>Explore markets</Link></Button>
        </div>
        {gold && (
          <Phone className="mx-auto w-full max-w-64 p-3">
            <p className="text-sm font-bold">Gold · XAU</p>
            <p className="text-2xl font-extrabold">$2,418.60</p>
            <PriceChart points={priceSeries(gold, range)} label="Gold simulated price" className="mt-2" />
            <div className="mt-3 flex justify-between">
              {Object.keys(RANGES).map((key) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={range === key}
                  onClick={() => { if (key === "1H" || key === "1D" || key === "1W" || key === "1M") setRange(key); }}
                  className="rounded-md px-3 py-1 text-xs font-bold aria-pressed:bg-primary aria-pressed:text-primary-foreground"
                >
                  {key}
                </button>
              ))}
            </div>
          </Phone>
        )}
      </div>
    </section>
  );
}

export function Bills() {
  const { bills } = useBank().content;
  const [all, setAll] = useState(false);
  const enabled = bills.filter((bill) => bill.enabled);
  return (
    <Section id="payments" eyebrow="Bills & tax" title="23 Bill Categories, One Tap Away." text="Select a category, enter your billing details, review, and confirm in seconds.">
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {(all ? enabled : enabled.slice(0, 12)).map((bill) => (
          <li key={bill.id}>
            <Link to="/dashboard" search={{ view: "bills", bill: bill.id }} className="block rounded-2xl border bg-card p-4 text-center text-sm font-semibold transition-shadow hover:shadow-soft">
              <span className="mx-auto mb-3 grid size-11 place-items-center rounded-xl bg-secondary text-secondary-foreground">
                <Icon name={bill.icon} className="size-5" />
              </span>
              {bill.name}
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-8 text-center">
        <Button className="rounded-full" onClick={() => setAll(!all)}>{all ? "Show fewer" : "See all categories"}</Button>
      </div>
    </Section>
  );
}

export function Security() {
  return (
    <section className="bg-navy-gradient px-4 py-16 sm:px-8">
      <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-2">
        <div>
          <p className="inline-block rounded-full bg-on-color/15 px-3 py-1 text-xs font-bold uppercase tracking-widest">Security</p>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">Protected at every step</h2>
          <p className="mt-4 opacity-85">Multi-layered protection engineered to safeguard your funds, identity, and transactions at every step.</p>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {([[KeyRound, "PIN confirmation", "Every outgoing payment is verified"], [Snowflake, "Instant card freeze", "Lock or unlock your card in one tap"], [ShieldCheck, "Smart monitoring", "Unusual activity is flagged automatically"], [EyeOff, "Encrypted privacy", "Your personal data stays protected"]] as const).map(([Glyph, title, text]) => (
              <li key={title} className="rounded-2xl border border-on-color/20 bg-on-color/10 p-4">
                <Glyph aria-hidden="true" className="size-5" />
                <h3 className="mt-2 font-bold">{title}</h3>
                <p className="text-sm opacity-80">{text}</p>
              </li>
            ))}
          </ul>
        </div>
        <ShieldCheck aria-hidden="true" strokeWidth={1} className="mx-auto size-48 drop-shadow-2xl sm:size-64" />
      </div>
    </section>
  );
}
