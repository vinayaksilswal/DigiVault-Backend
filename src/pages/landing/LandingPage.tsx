import React from 'react';
import HeroSection from './HeroSection';
import TrustGrid from './TrustGrid';
import TestimonialSlider from './TestimonialSlider';
import CatalogSection from './CatalogSection';
import Footer from './Footer';

export default function LandingPage() {
  return (
    <div className="bg-navy-950 min-h-screen">
      <HeroSection />
      <TrustGrid />
      <CatalogSection />
      <TestimonialSlider />
      <Footer />
    </div>
  );
}
