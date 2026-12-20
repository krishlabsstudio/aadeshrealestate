
import Hero from "../../components/Hero";
import {
  Categories,
  Featured,
  LandShowcase,
  ServicesAndReels,
  TestimonialsAndContact,
} from "../../components/HomeSections";
import useSeo from "../../hooks/useSeo";

export default function Home() {
  useSeo();

  return (
    <>
      <Hero />
      <Categories />
      <Featured />
      <LandShowcase />
      <ServicesAndReels />
      <TestimonialsAndContact />
    </>
  );
}
