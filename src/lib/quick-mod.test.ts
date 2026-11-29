import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { categoryForPartName, suggestModCategory } from "./part-catalog.ts";
import {
  clampQuickModQuantity,
  createQuickModDraft,
  firstInvalidQuickMod,
  nextQuickModStatus,
  removeQuickModDraft,
} from "./quick-mod.ts";
import type { SelectableModCategory } from "../types/database.ts";

describe("part category suggestions", () => {
  const examples: Array<[string, SelectableModCategory]> = [
    ["Cold Air Intake", "Power Mods"],
    ["Short Shifter", "Power Mods"],
    ["Rear Sway Bar", "Power Mods"],
    ["Anti-Roll Bar", "Power Mods"],
    ["Spoiler", "Exterior"],
    ["Duckbill", "Exterior"],
    ["Front Splitter", "Exterior"],
    ["Window Visors", "Exterior"],
    ["CarPlay Head Unit", "Interior"],
    ["Floor Mats", "Interior"],
    ["Oil Filter", "Maintenance Parts"],
    ["Spark Plugs", "Maintenance Parts"],
    ["Unknown Custom Item", "Maintenance Parts"],
    ["  REAR   ANTI--ROLL BAR! ", "Power Mods"],
    ["dash cam", "Interior"],
    ["CABIN AIR FILTER", "Maintenance Parts"],
  ];

  it("uses whole-word aliases, case, punctuation, and the fallback", () => {
    for (const [part, expected] of examples) {
      assert.equal(suggestModCategory(part), expected, part);
    }
    assert.equal(suggestModCategory("wingnut"), "Maintenance Parts");
  });

  it("keeps a user's category override while the name changes", () => {
    assert.equal(categoryForPartName("Spoiler", "Interior", true), "Interior");
    assert.equal(categoryForPartName("Spoiler", "Interior", false), "Exterior");
  });
});

describe("quick add drafts", () => {
  it("clamps quantity to one through ten", () => {
    assert.equal(clampQuickModQuantity(-1), 1);
    assert.equal(clampQuickModQuantity(0), 1);
    assert.equal(clampQuickModQuantity(5), 5);
    assert.equal(clampQuickModQuantity(11), 10);
  });

  it("cycles statuses in the requested order", () => {
    assert.equal(nextQuickModStatus("Installed"), "Ordered");
    assert.equal(nextQuickModStatus("Ordered"), "Wishlist");
    assert.equal(nextQuickModStatus("Wishlist"), "Installed");
  });

  it("removes the selected review row without changing the others", () => {
    const drafts = [createQuickModDraft(), createQuickModDraft(), createQuickModDraft()];
    assert.deepEqual(removeQuickModDraft(drafts, 1), [drafts[0], drafts[2]]);
    assert.equal(drafts.length, 3);
  });

  it("identifies the first invalid row, including purchase URL validation", () => {
    const valid = { ...createQuickModDraft(), part_name: "Intake", cost: "13.50" };
    const blank = { ...createQuickModDraft(), part_name: " ", cost: "1" };
    const badUrl = { ...createQuickModDraft(), part_name: "Spoiler", cost: "3", purchase_url: "javascript:alert(1)" };
    assert.equal(firstInvalidQuickMod([valid, blank, badUrl])?.index, 1);
    assert.equal(firstInvalidQuickMod([valid, badUrl])?.index, 1);
    assert.equal(firstInvalidQuickMod([valid]), null);
    assert.equal(firstInvalidQuickMod([{ ...valid, cost: "1.999" }])?.index, 0);
  });
});
