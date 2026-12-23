export type Field = {
  name: string; label: string; required?: boolean; help?: string;
  type?: "text" | "long" | "check" | "number" | "date" | "datetime" | "select" | "image" | "pdf" | "youtube";
  options?: string[]; from?: { table: string; label: string };
};
export type Section = { label: string; pk?: string; title: string; readOnly?: boolean; fields: Field[] };

const published: Field = { name: "published", label: "Show on the website", type: "check" };
const image = (name = "image_path", label = "Picture"): Field => ({ name, label, type: "image" });

export const sections: Record<string, Section> = {
  posts: { label: "News and announcements", title: "title", fields: [
    { name: "kind", label: "Type", type: "select", options: ["news", "announcement"], required: true },
    { name: "title", label: "Headline", required: true },
    { name: "summary", label: "Short summary", type: "long" },
    { name: "body", label: "Full story", type: "long" },
    image(),
    { name: "published_at", label: "Publish date and time", type: "datetime", help: "Leave empty for now. A future time keeps it hidden until then." },
    published ] },
  events: { label: "Events", title: "title", fields: [
    { name: "title", label: "Event name", required: true },
    { name: "starts_at", label: "Starts", type: "datetime", required: true },
    { name: "ends_at", label: "Ends", type: "datetime" },
    { name: "venue", label: "Venue" }, { name: "description", label: "Details", type: "long" },
    image(), published ] },
  pages: { label: "About pages and Bishop’s message", pk: "slug", title: "title", fields: [
    { name: "slug", label: "Which page", type: "select", options: ["history", "vision-and-mission", "beliefs", "bishops-message"], required: true },
    { name: "title", label: "Heading", required: true }, { name: "body", label: "Text", type: "long" }, published ] },
  people: { label: "Leadership and clergy", title: "full_name", fields: [
    { name: "category", label: "Group", type: "select", options: ["bishop", "bishop_wife", "official", "clergy"], required: true },
    { name: "full_name", label: "Full name and title", required: true },
    { name: "position", label: "Position" }, { name: "station", label: "Church or station" },
    { name: "bio", label: "About", type: "long" }, image("photo_path", "Photo"),
    { name: "sort_order", label: "Order in list", type: "number", help: "Smaller numbers come first." }, published ] },
  archdeaconries: { label: "Archdeaconries", title: "name", fields: [ { name: "name", label: "Name", required: true }, published ] },
  churches: { label: "Churches", title: "name", fields: [
    { name: "name", label: "Church name", required: true },
    { name: "kind", label: "Type", type: "select", options: ["parish", "cathedral"], required: true },
    { name: "archdeaconry_id", label: "Archdeaconry", type: "select", from: { table: "archdeaconries", label: "name" } },
    { name: "town", label: "Town" }, { name: "address", label: "Address" }, { name: "priest", label: "Priest in charge" },
    { name: "service_times", label: "Service times", type: "long" }, { name: "phone", label: "Phone" }, image(), published ] },
  organisations: { label: "Institutions and ministries", title: "name", fields: [
    { name: "kind", label: "Type", type: "select", options: ["institution", "ministry"], required: true },
    { name: "name", label: "Name", required: true }, { name: "description", label: "Details", type: "long" },
    image(), { name: "website", label: "Website address" }, published ] },
  resources: { label: "Sermons, letters and downloads", title: "title", fields: [
    { name: "kind", label: "Type", type: "select", options: ["sermon", "pastoral_letter", "synod", "download"], required: true },
    { name: "title", label: "Title", required: true }, { name: "description", label: "Details", type: "long" },
    { name: "youtube_id", label: "YouTube link (sermons)", type: "youtube" },
    { name: "file_path", label: "PDF file", type: "pdf" }, { name: "issued_on", label: "Date", type: "date" }, published ] },
  albums: { label: "Photo albums", title: "title", fields: [
    { name: "title", label: "Album name", required: true }, { name: "event_date", label: "Date", type: "date" }, published ] },
  photos: { label: "Photos", title: "caption", fields: [
    { name: "album_id", label: "Album", type: "select", from: { table: "albums", label: "title" }, required: true },
    { ...image(), required: true }, { name: "caption", label: "Caption" }, published ] },
  settings: { label: "Contact details and social links", pk: "key", title: "key", fields: [
    { name: "key", label: "Which detail", type: "select", options: ["office_address", "phone", "email", "facebook_url", "youtube_url", "instagram_url"], required: true },
    { name: "value", label: "Value", required: true } ] },
  contact_messages: { label: "Contact messages", title: "subject", readOnly: true, fields: [
    { name: "name", label: "From" }, { name: "email", label: "Email" }, { name: "subject", label: "Subject" }, { name: "message", label: "Message" } ] },
};
