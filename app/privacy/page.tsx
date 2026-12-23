import { Heading, Page, Text } from "@/components/ui";

export const metadata = { title: "Privacy policy" };

export default function Privacy() {
  return (
    <Page title="Privacy policy">
      <p className="mt-4">[Draft. The diocese must review and approve this before launch.]</p>
      <Heading>What we collect</Heading>
      <Text>If you use the contact form, we collect your name, email address, subject and message.</Text>
      <Heading>How we use it</Heading>
      <Text>We use these details to read and answer your message. Authorised staff can see them. We keep them for [period].</Text>
      <Heading>Services we use</Heading>
      <Text>The website uses Supabase to store data and [hosting provider] to deliver pages. If the spam check is on, Cloudflare processes technical details about your visit. Playing a video connects you to YouTube.</Text>
      <Heading>Your choices</Heading>
      <Text>To see, correct or delete your details, contact [contact person and email address].</Text>
    </Page>
  );
}
