import type { Store, VocabType } from "./types";

/** Mirrors VocabularyRegistry usage rules for safe deletion. */
export function vocabularyUsage(store: Store, type: VocabType, id: number): number {
  const key = String(id);
  switch (type) {
    case "authors":
      return store.items.filter((i) => i.authors.some((a) => String(a.id) === key)).length;
    case "series":
      return store.items.filter((i) => i.series.map(String).includes(key)).length;
    case "languages":
      return store.items.filter((i) => i.languages.map(String).includes(key)).length;
    case "topics":
      return store.items.filter((i) => i.topics.map(String).includes(key)).length;
    case "geographical-areas":
      return (
        store.items.filter((i) => i.geographical_areas.map(String).includes(key)).length +
        store.geographical_areas.filter((a) => String(a.parent_id) === key).length
      );
    case "keywords":
      return store.items.filter((i) => i.keywords.map(String).includes(key)).length;
    case "item-types":
      return store.items.filter((i) => String(i.item_type_id) === key).length;
    case "physical-media":
      return store.items.filter((i) => String(i.physical_medium_id) === key).length;
    case "publishers":
      return store.items.filter((i) => String(i.publisher_id) === key).length;
    case "cities":
      return store.publishers.filter((p) => String(p.city_id) === key).length;
    default:
      return 0;
  }
}

export function detachVocabulary(store: Store, type: VocabType, id: number): void {
  const key = String(id);
  for (const item of store.items) {
    switch (type) {
      case "authors":
        item.authors = item.authors.filter((a) => String(a.id) !== key);
        break;
      case "series":
        item.series = item.series.filter((v) => String(v) !== key);
        break;
      case "languages":
        item.languages = item.languages.filter((v) => String(v) !== key);
        break;
      case "topics":
        item.topics = item.topics.filter((v) => String(v) !== key);
        break;
      case "geographical-areas":
        item.geographical_areas = item.geographical_areas.filter((v) => String(v) !== key);
        break;
      case "keywords":
        item.keywords = item.keywords.filter((v) => String(v) !== key);
        break;
      case "item-types":
        if (String(item.item_type_id) === key) item.item_type_id = null;
        break;
      case "physical-media":
        if (String(item.physical_medium_id) === key) item.physical_medium_id = null;
        break;
      case "publishers":
        if (String(item.publisher_id) === key) item.publisher_id = null;
        break;
      case "cities":
        if (String(item.publisher_city_id) === key) item.publisher_city_id = null;
        break;
    }
  }
  if (type === "publishers") {
    for (const pub of store.publishers) if (String(pub.city_id) === key) pub.city_id = null;
  }
  if (type === "geographical-areas") {
    for (const area of store.geographical_areas)
      if (String(area.parent_id) === key) area.parent_id = null;
  }
}
