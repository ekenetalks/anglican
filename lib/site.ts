export const site = {
  name: "Diocese of Niger West",
  church: "Church of Nigeria (Anglican Communion)",
  motto: "The Lord Reigneth",
  // Put your crest in the public folder as crest.png, then change this to "/crest.png"
  crest: "/crest.png",
};

export const nav = [
  ["Home", "/"], ["About", "/about"], ["Leadership", "/leadership"],
  ["Churches", "/churches"], ["Institutions & Ministries", "/institutions"],
  ["News & Events", "/news"], ["Resources", "/resources"],
  ["Gallery", "/gallery"], ["Contact", "/contact"],
] as const;
