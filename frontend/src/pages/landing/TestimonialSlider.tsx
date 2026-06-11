import React, { useState, useEffect } from 'react';
import { Star, ChevronLeft, ChevronRight, CheckCircle } from 'lucide-react';
import { Testimonial } from '../../types';

const testimonials: Testimonial[] = [
  {
    id: '1',
    name: 'Sarah Chen',
    avatar: 'SC',
    role: 'Digital Marketer',
    quote: 'DigiVault completely transformed how I deliver my digital courses. The instant delivery and beautiful customer dashboard had my buyers raving. My refund rate dropped to nearly zero!',
    rating: 5,
    verified: true,
  },
  {
    id: '2',
    name: 'Marcus Johnson',
    avatar: 'MJ',
    role: 'Course Creator',
    quote: 'The WarriorPlus integration was seamless. I connected my products in under 5 minutes and now every sale auto-provisions customer access. This is the tool I have been looking for.',
    rating: 5,
    verified: true,
  },
  {
    id: '3',
    name: 'Emily Rodriguez',
    avatar: 'ER',
    role: 'Freelance Designer',
    quote: 'I sell template packs and the secure download system gives my customers confidence. The admin dashboard gives me real-time revenue insights. Absolutely love it.',
    rating: 5,
    verified: true,
  },
  {
    id: '4',
    name: 'David Park',
    avatar: 'DP',
    role: 'eBook Author',
    quote: 'Switched from a clunky WordPress setup to DigiVault. Night and day difference. My customers get instant access and I get a clean admin panel to manage everything.',
    rating: 4,
    verified: true,
  },
  {
    id: '5',
    name: 'Lisa Thompson',
    avatar: 'LT',
    role: 'Affiliate Marketer',
    quote: 'The combination of Stripe for my own products and WarriorPlus for marketplace launches is genius. One vault for all my customers. Revenue went up 40% after switching.',
    rating: 5,
    verified: true,
  },
];

const avatarColors = [
  'from-emerald-500 to-teal-500',
  'from-blue-500 to-indigo-500',
  'from-purple-500 to-pink-500',
  'from-amber-500 to-orange-500',
  'from-rose-500 to-red-500',
];

export default function TestimonialSlider() {
  const [current, setCurrent] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      goNext();
    }, 5000);
    return () => clearInterval(timer);
  }, [current]);

  const goNext = () => {
    if (isAnimating) return;
    setIsAnimating(true);
    setCurrent((prev) => (prev + 1) % testimonials.length);
    setTimeout(() => setIsAnimating(false), 500);
  };

  const goPrev = () => {
    if (isAnimating) return;
    setIsAnimating(true);
    setCurrent((prev) => (prev - 1 + testimonials.length) % testimonials.length);
    setTimeout(() => setIsAnimating(false), 500);
  };

  const t = testimonials[current];

  return (
    <section id="testimonials" className="py-24 relative">
      <div className="absolute inset-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-emerald-500/5 rounded-full blur-[150px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 mb-4">
            <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Social Proof</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-white">
            Loved by <span className="text-emerald-400">Thousands</span>
          </h2>
          <p className="mt-4 text-slate-400 max-w-xl mx-auto">
            Join over 2,400 creators and buyers who trust DigiVault for their digital product needs.
          </p>
        </div>

        {/* Testimonial card */}
        <div className="max-w-3xl mx-auto">
          <div className="relative bg-white/[0.03] border border-white/10 rounded-3xl p-8 sm:p-12 backdrop-blur-sm">
            {/* Quote */}
            <div className="min-h-[120px] flex items-center">
              <p
                key={current}
                className="text-lg sm:text-xl text-slate-300 leading-relaxed italic animate-fade-in"
              >
                "{t.quote}"
              </p>
            </div>

            {/* Author */}
            <div className="mt-8 flex items-center justify-between">
              <div className="flex items-center gap-4">
                {/* Avatar */}
                <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${avatarColors[current % avatarColors.length]} flex items-center justify-center text-white font-bold text-sm`}>
                  {t.avatar}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-white font-semibold">{t.name}</span>
                    {t.verified && (
                      <CheckCircle className="w-4 h-4 text-emerald-400" />
                    )}
                  </div>
                  <span className="text-sm text-slate-400">{t.role}</span>
                </div>
              </div>

              {/* Stars */}
              <div className="flex gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < t.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-600'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Navigation arrows */}
            <div className="absolute top-1/2 -translate-y-1/2 -left-4 sm:-left-6">
              <button
                onClick={goPrev}
                className="w-10 h-10 rounded-full bg-navy-900 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:border-white/20 transition-all shadow-lg"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            </div>
            <div className="absolute top-1/2 -translate-y-1/2 -right-4 sm:-right-6">
              <button
                onClick={goNext}
                className="w-10 h-10 rounded-full bg-navy-900 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:border-white/20 transition-all shadow-lg"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Dots */}
          <div className="flex justify-center gap-2 mt-8">
            {testimonials.map((_, i) => (
              <button
                key={i}
                onClick={() => { setCurrent(i); }}
                className={`h-2 rounded-full transition-all duration-300 ${
                  i === current ? 'w-8 bg-emerald-500' : 'w-2 bg-white/20 hover:bg-white/30'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
