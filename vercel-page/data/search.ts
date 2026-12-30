import { slugify } from "@/lib/utils";

// normalize string and remove undetected characters
function normalizeString(str: string) {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9\s]/g, "");
}

// base search (multi-word AND across title, author, year, tags, category, official specialty, and jury)
export const baseSearch = async (data: These[], query: string) => {
  const tokens = normalizeString(query.toLowerCase())
    .split(/\s+/)
    .filter(Boolean);
  if (tokens.length === 0) return data;

  return data.filter((item) => {
    const haystack = normalizeString(
      [
        item.title || "",
        item.author || "",
        item.year?.toString() || "",
        item.specialite || "",
        ...(item.tags || []),
        ...(item.category || []),
        ...(item.profs || []),
        item.president || "",
        item.rapporteur || "",
      ]
        .join(" ")
        .toLowerCase()
    );
    return tokens.every((tok) => haystack.includes(tok));
  });
};

// Example usage:
// const strictSearchResults = strictSearch({
//   search: "search query for title",
//   year: "search query for year",
//   category: "search query for category"
//   lang: "search query for lang"
// });
type Criteria = {
  category?: string;
  langue?: "eng" | "fr";
  year?: number;
};

export const combinedSearch = async (
  data: These[],
  query: string,
  criteria?: Criteria
) => {
  const basicSearch = await baseSearch(data, query);
  if (!criteria || Object.keys(criteria).length === 0) {
    return basicSearch
  }
  return basicSearch.filter((these) => {
    // Check if all specified criteria are met
    return Object.entries(criteria).every(([key, value]) => {
      if (key === "category" && value !== undefined) {
        if (
          slugify((value as string).toLowerCase()) ===
          slugify("Not Classed Yet".toLowerCase())
        ) {
          return (
            !these[key] ||
            these[key]!.length < 3 ||
            !Array.isArray(these[key])
          );
        }
        return (
          these[key] &&
          Array.isArray(these[key]) &&
          these[key]!.length === 3 &&
          these[key]!.some(
            (entry) =>
              slugify(String(entry).toLowerCase()) ===
              slugify((value as string).toLowerCase())
          )
        );
      } else if (key === "year" && value !== undefined) {
        // For year, convert to string and check if it includes the value
        return these[key].toString() === `${value}`;
      } else if (key === "langue" && value !== undefined) {
        // For other keys, check if the lowercase value is included
        return these[key].toLowerCase().includes(String(value).toLowerCase());
      }
    });
  });
};
