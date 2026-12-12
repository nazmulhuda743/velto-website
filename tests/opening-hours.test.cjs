/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require("node:assert/strict");
const test = require("node:test");
const { WEEKDAYS, openDaysText, parseHours } = require("../.foundation-test-build/opening-hours.js");

test("outlet hours as shown on the site parse to 24-hour times", () => {
  assert.deepEqual(parseHours("9:00 AM–10:00 PM"), { opens: "09:00", closes: "22:00" });
  assert.deepEqual(parseHours("10:00 AM–9:00 PM"), { opens: "10:00", closes: "21:00" });
  assert.deepEqual(parseHours("12 PM - 12 AM"), { opens: "12:00", closes: "00:00" });
  assert.deepEqual(parseHours(" 8:30 am – 7:45 pm "), { opens: "08:30", closes: "19:45" });
});

test("hours text an admin might type that isn't a clear range is never guessed", () => {
  for (const s of ["", "Closed", "9–10", "9:00–22:00", "13:00 PM–2:00 PM", "9:75 AM–5:00 PM", "Every day 9 AM–10 PM"]) assert.equal(parseHours(s), null, s);
});

test("open days read as a customer would say them", () => {
  assert.equal(openDaysText(WEEKDAYS), "every day");
  assert.equal(openDaysText(WEEKDAYS.filter((d) => d !== "Tuesday")), "every day except Tuesday");
  assert.equal(openDaysText(["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday"]), "Saturday, Sunday, Monday, Tuesday, Wednesday");
});
