import express from "express";
import path from "path"
import bodyParser from "body-parser";
import crypto from "crypto";

const app = express();

app.use(express.static(path.join(process.cwd(), "public")));

// IMPORTANT: raw body for webhook verification
app.use(
  "/github/webhook",
  bodyParser.raw({ type: "application/json" })
);

app.use(bodyParser.json());

app.post("/github/webhook", (req: any, res: any) => {
  const signature = req.headers["x-hub-signature-256"] as string;
  const secret = process.env.GITHUB_WEBHOOK_SECRET!;

  const hmac = crypto
    .createHmac("sha256", secret)
    .update(req.body)
    .digest("hex");

  const expected = `sha256=${hmac}`;

  if (!signature || signature !== expected) {
    return res.status(401).send("Invalid signature");
  }

  const payload = JSON.parse(req.body.toString());

  console.log("Event:", req.headers["x-github-event"]);
  console.log("Comment:", payload?.comment?.body);

  res.status(200).send("ok");
});

app.get("/link", (req, res) => {
  res.sendFile(path.join(process.cwd(), "public/link.html"));
});


const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on ${PORT}`);
});

