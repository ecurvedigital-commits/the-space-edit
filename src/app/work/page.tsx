import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import WorkGrid from "@/components/work/WorkGrid";
import EnquirySection from "@/components/EnquirySection";

export const metadata: Metadata = {
  title: "Work",
  description: "Bedrooms, lounges, offices and foyers designed by The Space Edit. Filter by room and project type.",
};

export default function WorkPage() {
  return (
    <>
      <PageHeader
        eyebrow="Our work"
        title="Spaces, edited."
        intro="A selection of rooms we have designed. The images shown here are 3D visualisations of our designs."
      />
      <WorkGrid />
      <EnquirySection heading="Like what you see?" />
    </>
  );
}
