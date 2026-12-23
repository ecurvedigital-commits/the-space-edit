import Hero from "@/components/home/Hero";
import TheEdit from "@/components/home/TheEdit";
import WalkInTour from "@/components/home/WalkInTour";
import BeforeAfter from "@/components/home/BeforeAfter";
import ServicesGrid from "@/components/home/ServicesGrid";
import FeaturedProjects from "@/components/home/FeaturedProjects";
import RoomExplorer from "@/components/home/RoomExplorer";
import MoodBoard from "@/components/home/MoodBoard";
import Process from "@/components/home/Process";
import Reviews from "@/components/home/Reviews";
import EnquirySection from "@/components/EnquirySection";

export default function Home() {
  return (
    <>
      <Hero />
      <TheEdit />
      <WalkInTour />
      <BeforeAfter />
      <ServicesGrid />
      <FeaturedProjects />
      <RoomExplorer />
      <MoodBoard />
      <Process />
      <Reviews />
      <EnquirySection />
    </>
  );
}
