// Culture Shock Coach V3 - safety alert to Rotary Youth Exchange officers.
// When a safety handoff happens, the browser posts here and this function emails
// the home-district reviewer(s) in ALERT_TO through Resend (resend.com).
//
// Environment variables:
//   RESEND_API_KEY  - Resend API key (re_...)
//   ALERT_TO        - comma-separated reviewer emails
//   ALERT_FROM      - optional sender; defaults to Resend's test sender, which can
//                     only deliver to the Resend account owner's own address.
//                     To alert other officers, verify a domain in Resend and set this.
//   ACCESS_CODE     - same access code the coach uses

const KINDS = {
  self_harm: "Self-harm or distress",
  host_family: "Concern about host family",
  other: "Other safety concern",
  keyword: "Safety words detected in what the student typed",
  button: "Student asked for an RYE officer to contact them"
};
const SAFE = { yes: "Student says they are safe right now", no: "Student says they are NOT safe, or not sure", unknown: "Student has not answered the safety check yet" };

const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const str = (v, n) => String(v == null ? "" : v).slice(0, n);

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "method_not_allowed" });
  const code = process.env.ACCESS_CODE;
  if (code && req.headers["x-access-code"] !== code) return res.status(401).json({ error: "bad_code" });
  const key = process.env.RESEND_API_KEY, to = process.env.ALERT_TO;
  if (!key || !to) return res.status(200).json({ sent: false, error: "not_configured" });

  const b = req.body || {};
  const kind = KINDS[b.kind] ? b.kind : "other";
  const safe = SAFE[b.safe] ? b.safe : "unknown";
  const update = !!b.update;
  const ref = str(b.ref, 12).replace(/[^A-Za-z0-9]/g, "") || "unknown";
  const urgent = safe === "no";
  const subject = (urgent ? "URGENT: " : "") + (update ? "Update on " : "") + "Culture Shock Coach safety alert " + ref + " (" + KINDS[kind] + ")";

  const rows = [
    ["Alert reference", ref],
    ["What happened", KINDS[kind]],
    ["Safety check", SAFE[safe]],
    ["Where in the app", str(b.section, 60)],
    ["Coach's reason", str(b.reason, 500)],
    ["What the student wrote", str(b.excerpt, 1200)],
    ["Name the student gave", str(b.name, 80)],
    ["Host country", str(b.country, 80)],
    ["How to reach them", str(b.contact, 160)],
    ["Time (UTC)", new Date().toISOString()]
  ].filter(r => r[1]);

  const html = '<div style="font-family:Arial,sans-serif;max-width:640px">' +
    '<h2 style="color:' + (urgent ? "#B3261E" : "#12305E") + '">' + esc(subject) + "</h2>" +
    (urgent ? '<p style="background:#FCEAE8;padding:10px;border-left:4px solid #B3261E"><b>The student said they are not safe or are not sure. Please follow your district\'s urgent safety procedure now.</b></p>' : "") +
    '<table style="border-collapse:collapse;width:100%">' +
    rows.map(r => '<tr><td style="padding:6px;border:1px solid #ddd;font-weight:bold;vertical-align:top;width:34%">' + esc(r[0]) + '</td><td style="padding:6px;border:1px solid #ddd;white-space:pre-wrap">' + esc(r[1]) + "</td></tr>").join("") +
    "</table><p style=\"color:#555;font-size:13px\">Sent automatically by the Culture Shock Coach (V3 prototype). The student was shown who to contact and was told an RYE officer would be notified. The AI coach was paused for their session. This tool does not identify students unless they choose to add their name. Please review and follow District 5010 Youth Protection procedures.</p></div>";

  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: "Bearer " + key },
      body: JSON.stringify({
        from: process.env.ALERT_FROM || "Culture Shock Coach <onboarding@resend.dev>",
        to: to.split(",").map(s => s.trim()).filter(Boolean),
        subject, html
      })
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) { console.error("Resend error", r.status, data); return res.status(200).json({ sent: false, error: "send_failed" }); }
    return res.status(200).json({ sent: true });
  } catch (e) {
    console.error(e);
    return res.status(200).json({ sent: false, error: "server_error" });
  }
};
