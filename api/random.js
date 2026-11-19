module.exports = async (req, res) => {
  const url = `${process.env.SUPABASE_URL}/rest/v1/items` +
    `?select=type,text,image_url,credit,weight&approved=eq.true`;

  const response = await fetch(url, {
    headers: {
      apikey: process.env.SUPABASE_ANON_KEY,
      Authorization: `Bearer ${process.env.SUPABASE_ANON_KEY}`,
    },
  });

  if (!response.ok) {
    return res.status(500).json({ error: "Could not load items" });
  }

  const items = await response.json();
  if (items.length === 0) {
    return res.status(404).json({ error: "No approved items yet" });
  }

  // Weighted pick: weight 10 shows up ten times as often as weight 1
  const total = items.reduce((sum, item) => sum + item.weight, 0);
  let roll = Math.random() * total;
  const pick = items.find((item) => (roll -= item.weight) < 0) || items[0];

  res.setHeader("Access-Control-Allow-Origin", "*"); // any site can embed it
  res.setHeader("Cache-Control", "no-store");        // fresh phrase every time
  res.status(200).json(pick);
};