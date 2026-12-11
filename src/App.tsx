/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ProjectsSection } from './components/ProjectsSection';
import { AboutSection } from './components/AboutSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { TargetCursor } from './components/TargetCursor';

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-[#000000] text-[#F5F5F5]">
      <TargetCursor spinDuration={2} hideDefaultCursor parallaxOn />
      <Header />
      <main className="flex-1">
        <Hero />
        <AboutSection />
        <ProjectsSection />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
}
