import { describe, it, expect } from "vitest";
import * as fc from "fast-check";
import { THEMES, getTheme } from "../themes";
import { LANGUAGES, getLanguageName } from "../languages";
import type { ThemeId, Language } from "@/types/echo";

describe("Themes — Property-Based Tests", () => {
  it("every theme has all required fields", () => {
    THEMES.forEach((theme) => {
      expect(theme.id).toBeTruthy();
      expect(theme.icon).toBeTruthy();
      expect(theme.label).toBeTruthy();
      expect(theme.description).toBeTruthy();
      expect(theme.promptTemplate).toBeTruthy();
      expect(theme.accentColor).toMatch(/^#[0-9a-fA-F]{6}$/);
    });
  });

  it("every theme prompt contains all required variables", () => {
    THEMES.forEach((theme) => {
      expect(theme.promptTemplate).toContain("{name}");
      expect(theme.promptTemplate).toContain("{relationship}");
      expect(theme.promptTemplate).toContain("{language}");
      expect(theme.promptTemplate).toContain("{memories}");
    });
  });

  it("getTheme returns correct theme for every valid ID", () => {
    const validIds: ThemeId[] = ["wedding", "proud", "birthday", "bedtime"];
    validIds.forEach((id) => {
      const theme = getTheme(id);
      expect(theme).toBeDefined();
      expect(theme!.id).toBe(id);
    });
  });

  it("getTheme returns undefined for invalid IDs", () => {
    fc.assert(
      fc.property(fc.string(), (randomId) => {
        const validIds = THEMES.map((t) => t.id);
        if (!validIds.includes(randomId as ThemeId)) {
          expect(getTheme(randomId)).toBeUndefined();
        }
      }),
      { numRuns: 100 }
    );
  });

  it("exactly 4 themes exist", () => {
    expect(THEMES.length).toBe(4);
  });

  it("all theme IDs are unique", () => {
    const ids = THEMES.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("Languages — Property-Based Tests", () => {
  it("every language has code, label, and nativeLabel", () => {
    LANGUAGES.forEach((lang) => {
      expect(lang.code).toBeTruthy();
      expect(lang.label).toBeTruthy();
      expect(lang.nativeLabel).toBeTruthy();
    });
  });

  it("all language codes are unique", () => {
    const codes = LANGUAGES.map((l) => l.code);
    expect(new Set(codes).size).toBe(codes.length);
  });

  it("getLanguageName returns name for all valid codes", () => {
    LANGUAGES.forEach((lang) => {
      expect(getLanguageName(lang.code)).toBe(lang.label);
    });
  });

  it("getLanguageName returns code for invalid codes", () => {
    fc.assert(
      fc.property(fc.string(), (randomCode) => {
        const validCodes = LANGUAGES.map((l) => l.code);
        if (!validCodes.includes(randomCode as Language)) {
          expect(getLanguageName(randomCode as Language)).toBe(randomCode);
        }
      }),
      { numRuns: 100 }
    );
  });

  it("at least 10 languages supported", () => {
    expect(LANGUAGES.length).toBeGreaterThanOrEqual(10);
  });

  it("Hindi and English are always present", () => {
    const codes = LANGUAGES.map((l) => l.code);
    expect(codes).toContain("en");
    expect(codes).toContain("hi");
  });
});

describe("Prompt Template Generation", () => {
  it("replacing variables produces valid prompt without leftover brackets", () => {
    // Use alphanumeric strings only to avoid any placeholder re-introduction
    const safeStr = (max: number) => fc.string({ minLength: 1, maxLength: max }).filter(s => !/[{}]/.test(s));
    fc.assert(
      fc.property(
        safeStr(50),
        safeStr(50),
        safeStr(200),
        (name, relationship, memories) => {
          THEMES.forEach((theme) => {
            const result = theme.promptTemplate
              .replace(/{name}/g, name)
              .replace(/{relationship}/g, relationship)
              .replace(/{relation}/g, "loved one")
              .replace(/{language}/g, "English")
              .replace(/{memories}/g, memories);

            // No unreplaced variables should remain
            expect(result).not.toContain("{name}");
            expect(result).not.toContain("{relationship}");
            expect(result).not.toContain("{language}");
            expect(result).not.toContain("{memories}");
          });
        }
      ),
      { numRuns: 50 }
    );
  });
});
