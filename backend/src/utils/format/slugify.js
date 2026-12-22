// "Books & Notes"        -> "books-and-notes"


const slugify = (text = "") =>
  String(text)
    .normalize("NFKD") // split accented letters into letter + accent
    .replace(/[\u0300-\u036f]/g, "") // drop the accents
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-") // anything else becomes a hyphen
    .replace(/^-+|-+$/g, ""); // no hyphens at the ends

export default slugify;
