import { HashRouter, Route, Routes, useParams } from "react-router-dom";
import GalaxyBackground from "@/components/GalaxyBackground";
import JourneyHUD from "@/components/JourneyHUD";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import SmoothScroll from "@/components/SmoothScroll";
import Preloader from "@/components/Preloader";
import Home from "@/pages/Home";
import About from "@/pages/About";
import Services from "@/pages/Services";
import VastuTips from "@/pages/VastuTips";
import Post from "@/pages/Post";
import Testimonials from "@/pages/Testimonials";
import Faq from "@/pages/Faq";
import Contact from "@/pages/Contact";
import NotFound from "@/pages/NotFound";
import { usePathname } from "@/lib/nav";
import { metaFor } from "@/lib/routes";
import { useSeo } from "@/lib/seo";

function PostRoute() {
  const { slug = "" } = useParams();
  return <Post slug={slug} />;
}

/** keeps <title> and the meta description in step with the current route */
function RouteSeo() {
  useSeo(metaFor(usePathname()));
  return null;
}

export default function App() {
  return (
    <HashRouter>
      <Preloader />
      <RouteSeo />
      <SmoothScroll />
      <GalaxyBackground />
      <JourneyHUD />
      <Navbar />
      <div className="relative z-10 flex min-h-screen flex-col">
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/services" element={<Services />} />
            <Route path="/vastu-tips" element={<VastuTips />} />
            <Route path="/vastu-tips/:slug" element={<PostRoute />} />
            <Route path="/testimonials" element={<Testimonials />} />
            <Route path="/faq" element={<Faq />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
      </div>
      <WhatsAppFloat />
    </HashRouter>
  );
}
