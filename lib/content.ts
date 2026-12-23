// Temporary placeholders. Stage 4 replaces these with content from the database.
export const bishop = {
  name: "[Bishop’s full name and title]",
  message: "[The Bishop’s welcome message will appear here. Staff will be able to edit it from the admin area.]",
};
export const news = [1, 2, 3].map((n) => ({
  id: n, title: `[News headline ${n}]`, date: "[Date]", summary: "[One or two sentences about this story.]",
}));
export const events = [1, 2, 3].map((n) => ({
  id: n, title: `[Event name ${n}]`, date: "[Date]", place: "[Venue]",
}));
