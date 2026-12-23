export const social = (s: Record<string, string>) =>
  [["Facebook", s.facebook_url], ["YouTube", s.youtube_url], ["Instagram", s.instagram_url]]
    .filter(([, url]) => /^https?:\/\//.test(url ?? ""));
