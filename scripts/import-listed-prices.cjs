const fs = require("fs");
const rows = JSON.parse(fs.readFileSync(".qa/price-pages/results.json","utf8"));
const out = {};
for (const row of rows) {
  const match = row.meta.match(/start(?:s|ing) (?:at|from) ₹([\d,]+(?:\.\d+)?)\*?\s*(Lakh)?/i);
  if (!match || !/ex.showroom/i.test(row.meta)) continue;
  const amount = Number(match[1].replace(/,/g,"")) * (match[2] ? 100000 : 1);
  if (amount < 100000 || amount > 10000000) continue;
  out[row.id] = {amount:Math.round(amount),date:"Manufacturer listed ex-showroom price",source:row.url};
}
fs.writeFileSync("src/data/listed-prices.json",JSON.stringify(out,null,2)+"\n");
console.log("Imported",Object.keys(out).length,"manufacturer price references");
