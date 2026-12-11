import { Categories } from "@/components/home/Categories";
import { FeaturedMenuItems } from "@/components/home/FeaturedMenuItems";
import { Hero } from "@/components/home/Hero";
import Image from "next/image";

export default function Home() {
  return (
    <main>
      <Hero />
      <FeaturedMenuItems />
      <Categories />
    </main>
  );
}
