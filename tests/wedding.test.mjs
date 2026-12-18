import test from "node:test";
import assert from "node:assert/strict";
import "../script.js";

const {
  sanitizePhoneDigits,
  getEnabledEvents,
  calculateCountdown,
  padTwo,
  clamp01,
  computeScrollRatio,
  computeTimelineProgress,
  resolveAnimationConfig,
  escapeICS,
  formatICSDateUTC,
  generateICS,
  buildWhatsAppRsvpMessage,
  buildWhatsAppUrl,
} = globalThis.__WEDDING_LOGIC__;

test("calculateCountdown returns accurate Days/Hours/Minutes/Seconds before target date", () => {
  const target = "2027-02-14T10:45:00+05:30";
  const targetMs = Date.parse(target);
  const nowMs = targetMs - (2 * 86400 + 3 * 3600 + 15 * 60 + 9) * 1000;

  const res = calculateCountdown(target, nowMs);
  assert.equal(res.valid, true);
  assert.equal(res.passed, false);
  assert.equal(res.days, 2);
  assert.equal(res.hours, 3);
  assert.equal(res.minutes, 15);
  assert.equal(res.seconds, 9);
});

test("calculateCountdown never returns negative values when date has passed", () => {
  const target = "2027-02-14T10:45:00+05:30";
  const targetMs = Date.parse(target);
  const res = calculateCountdown(target, targetMs + 60000);

  assert.equal(res.valid, true);
  assert.equal(res.passed, true);
  assert.equal(res.days, 0);
  assert.equal(res.hours, 0);
  assert.equal(res.minutes, 0);
  assert.equal(res.seconds, 0);
});

test("generateICS creates RFC-5545 compliant VCALENDAR with CRLF and escaped characters", () => {
  const config = {
    couple: { groom: "Aarav Patel", bride: "Diya Shah", monogram: "A & D" },
    weddingDateISO: "2027-02-14T10:45:00+05:30",
  };
  const eventObj = {
    id: "lagan",
    name: "Lagan / Hastamelap",
    calendar: {
      title: "Lagan, Hastamelap; Aarav & Diya",
      startISO: "2027-02-14T09:30:00+05:30",
      endISO: "2027-02-14T14:00:00+05:30",
      location: "Royal Heritage Party Plot, Tagore Road, Gandhidham",
      description: "Line 1\nLine 2; Special, Note",
    },
  };

  const ics = generateICS(eventObj, config, new Date("2026-12-18T00:00:00Z"));
  assert.ok(ics.includes("\r\n"));
  assert.ok(ics.startsWith("BEGIN:VCALENDAR\r\n"));
  assert.ok(ics.endsWith("END:VCALENDAR\r\n"));
  assert.ok(ics.includes("DTSTART:20270214T040000Z"));
  assert.ok(ics.includes("DTEND:20270214T083000Z"));
  assert.ok(ics.includes("SUMMARY:Lagan\\, Hastamelap\\; Aarav & Diya"));
  assert.ok(ics.includes("DESCRIPTION:Line 1\\nLine 2\\; Special\\, Note"));
});

test("buildWhatsAppRsvpMessage and buildWhatsAppUrl format attending & declining payloads cleanly", () => {
  const config = {
    blessing: "|| Shree Ganeshay Namah ||",
    couple: { groomFirst: "Aarav", brideFirst: "Diya", hashtag: "#AaravWedsDiya" },
  };

  const attendingMsg = buildWhatsAppRsvpMessage(
    {
      guestName: "Rameshbhai Patel",
      attending: true,
      guestCount: 4,
      selectedEvents: ["Haldi", "Lagan / Hastamelap"],
      blessingMessage: "Heartiest congratulations!",
    },
    config
  );

  assert.ok(attendingMsg.includes("Guest Name: Rameshbhai Patel"));
  assert.ok(attendingMsg.includes("Response: Joyfully Attending"));
  assert.ok(attendingMsg.includes("Number of Guests: 4 Guests"));
  assert.ok(attendingMsg.includes("Ceremonies: Haldi, Lagan / Hastamelap"));
  assert.ok(attendingMsg.includes("Blessings / Note: Heartiest congratulations!"));

  const url = buildWhatsAppUrl("+91 98000-00000", attendingMsg);
  assert.ok(url.startsWith("https://wa.me/919800000000?text="));

  const decliningMsg = buildWhatsAppRsvpMessage(
    {
      guestName: "Meera Desai",
      attending: false,
      guestCount: 2,
      selectedEvents: ["Haldi"],
      blessingMessage: "",
    },
    config
  );

  assert.ok(decliningMsg.includes("Response: Regretfully Declining"));
  assert.equal(decliningMsg.includes("Number of Guests:"), false);
});

test("getEnabledEvents filters disabled events and helper utilities behave deterministically", () => {
  assert.equal(sanitizePhoneDigits("+91 (980) 000-0000"), "919800000000");
  assert.equal(padTwo(5), "05");
  assert.equal(padTwo(12), "12");
  assert.equal(escapeICS("a,b;c\\d\ne"), "a\\,b\\;c\\\\d\\ne");
  assert.equal(formatICSDateUTC("2027-02-14T10:45:00+05:30"), "20270214T051500Z");

  const filtered = getEnabledEvents({
    events: [
      { id: "haldi", enabled: true },
      { id: "reception", enabled: false },
      { id: "lagan" },
    ],
  });
  assert.deepEqual(
    filtered.map((e) => e.id),
    ["haldi", "lagan"]
  );
});

test("scroll, timeline progress, and animation config helpers clamp and respect reduced motion", () => {
  assert.equal(clamp01(-0.5), 0);
  assert.equal(clamp01(0.42), 0.42);
  assert.equal(clamp01(2), 1);
  assert.equal(clamp01(NaN), 0);

  assert.equal(computeScrollRatio(0, 800, 800), 0);
  assert.equal(computeScrollRatio(500, 1800, 800), 0.5);
  assert.equal(computeScrollRatio(1200, 1800, 800), 1);

  assert.equal(computeTimelineProgress(900, 800, 800), 0);
  assert.equal(computeTimelineProgress(-100, 800, 1000), 0.975);
  assert.equal(computeTimelineProgress(-400, 800, 1000), 1);

  assert.deepEqual(
    resolveAnimationConfig({ animations: { petals: false, doorReveal: true, burstOnOpen: true } }, false),
    { reduced: false, petals: false, doorReveal: true, burstOnOpen: true }
  );
  assert.deepEqual(
    resolveAnimationConfig({ animations: { petals: true, doorReveal: true, burstOnOpen: true } }, true),
    { reduced: true, petals: false, doorReveal: false, burstOnOpen: false }
  );
});
