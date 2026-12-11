import { Categories } from "@/components/home/Categories";
import { FeaturedMenuItems } from "@/components/home/FeaturedMenuItems";
import { Hero } from "@/components/home/Hero";
import { HowItWorks } from "@/components/home/HowItWorks";
import { WhyChoose } from "@/components/home/WhyChoose";
import Image from "next/image";

export default function Home() {
  return (
    <>
      <Hero />
      <FeaturedMenuItems />
      <Categories />
      <HowItWorks />
      <WhyChoose />
    </>
  );
}
