import Navbar from "../../components/layout/Navbar";
import Hero from "../../components/home/Hero";
import Footer from "../../components/layout/Footer";
import Stats from "../../components/home/Stats";
import Features from "../../components/home/features";
import Process from "../../components/home/Process";
import CTA from "../../components/home/CTA";
import Testimonials from "../../components/home/Testimonials";
import FAQ from "../../components/home/FAQ";

function Home() {
  return (
    <div className="bg-slate-950 text-white">
      <Navbar />
      <Hero />
      <Stats />
      <Features />
      <Process />
      <Testimonials />
      <FAQ />
      <CTA />
      <Footer />
    </div>
  );
}

export default Home;
