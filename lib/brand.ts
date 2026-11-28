export const BRAND = { name: "خلاصة", latin: "Khulasa", tagline: "من الفيديو للخلاصة" };
export const LINKS = {
  linkedin: "https://www.linkedin.com/in/moslim-ebrahim-0ba71b2b9/",
  facebook: "https://www.facebook.com/share/1F51FLGJFY/",
  github: "https://github.com/moslimebrahem69-ai/-",
};
export type Mode = "smart" | "study" | "brief";
export type Len = "short" | "medium" | "long";
export type Lang = "ar" | "en" | "same";
export const MODES: [Mode, string][] = [["smart", "متكامل"], ["study", "مذاكرة"], ["brief", "مختصر"]];
export const LENS: [Len, string][] = [["short", "قصير"], ["medium", "متوسط"], ["long", "مفصّل"]];
export const LANGS: [Lang, string][] = [["ar", "عربي"], ["en", "English"], ["same", "لغة الفيديو"]];
