import Contact from "@/components/Contact";
import Faq from "@/components/sections/Faq";
import Hero from "@/components/sections/Hero";
import Method from "@/components/sections/Method";
import Partners from "@/components/sections/Partners";
import Projects from "@/components/sections/Projects";
import Services from "@/components/sections/Services";
import { homeJsonLd } from "@/lib/home-jsonld";

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd) }}
      />
      <main id="content" tabIndex={-1}>
        <Hero />
        <Partners />
        <Projects />
        <Services />
        <Method />
        <Faq />
        <Contact />
      </main>
    </>
  );
}
