import AmbientEffects from "@/components/AmbientEffects";
import BelowFoldSections from "@/components/BelowFoldSections";
import ChapterOverlays from "@/components/ChapterOverlays";
import CustomCursor from "@/components/CustomCursor";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import FrameCanvas from "@/components/FrameCanvas";
import Hero from "@/components/Hero";
import Navbar from "@/components/Navbar";

export default function Home() {
  return (
    <main id="top" className="relative w-full bg-neutral-950">
      <AmbientEffects />
      <CustomCursor />
      <Navbar />
      <Hero />
      <ChapterOverlays />
      <FrameCanvas />
      <BelowFoldSections />
      <FloatingWhatsApp />
    </main>
  );
}
