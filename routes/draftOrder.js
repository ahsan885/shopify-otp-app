const express = require("express");
const fetch = require("node-fetch");
const router = express.Router();

const shopifyStore = process.env.SHOPIFY_STORE_URL;
const shopifyToken = process.env.SHOPIFY_ACCESS_TOKEN;
const pabblyWebhook = process.env.PABBLY_WEBHOOK_URL;

// Create draft order
router.post("/create", async (req, res) => {
  const { firstName, lastName, phone, address, city, productId, quantity } = req.body;

  if (!firstName || !phone) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  // 1. Send to Pabbly webhook
  try {
    await fetch(pabblyWebhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req.body),
    });
  } catch (err) {
    console.error("Pabbly Error:", err);
  }

  // 2. Create Draft Order in Shopify
  try {
    const draftOrderResp = await fetch(
      `https://${shopifyStore}/admin/api/2023-10/draft_orders.json`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Shopify-Access-Token": shopifyToken,
        },
        body: JSON.stringify({
          draft_order: {
            line_items: [
              {
                variant_id: productId,
                quantity: quantity || 1,
              },
            ],
            customer: {
              first_name: firstName,
              last_name: lastName,
              phone: phone,
            },
            shipping_address: {
              first_name: firstName,
              last_name: lastName,
              address1: address,
              city: city,
              phone: phone,
              country: "Pakistan",
            },
          },
        }),
      }
    );

    const draftData = await draftOrderResp.json();
    if (draftData.errors) {
      console.error("Shopify Draft Order Error:", draftData.errors);
      return res.status(500).json({ error: "Failed to create draft order" });
    }

    const invoiceUrl = draftData.draft_order.invoice_url;
    res.json({ success: true, checkoutUrl: invoiceUrl });
  } catch (err) {
    console.error("Shopify API Error:", err);
    res.status(500).json({ error: "Shopify API failed" });
  }
});

module.exports = router;
