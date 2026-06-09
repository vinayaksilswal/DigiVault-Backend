import React from 'react';
import { Shield, Zap, Lock, CreditCard } from 'lucide-react';

const badges = [
  {
    icon: Zap,
    title: 'Instant Secure Delivery',
    description: 'Get immediate access to your purchases. No waiting — downloads are available the moment your payment clears.',
    gradient: 'from-amber-500/20 to-orange-500/20',
    iconColor: 'text-amber-400',
    borderColor: 'border-amber-500/20',
  },
  {
    icon: Lock,
    title: '256-Bit Encryption',
    description: 'All transactions and downloads are protected with bank-level AES-256 encryption and secure token authentication.',
    gradient: 'from-blue-500/20 to-cyan-500/20',
    iconColor: 'text-blue-400',
    borderColor: 'border-blue-500/20',
  },
  {
    icon: Shield,
    title: 'Lifetime Access',
    description: 'Every purchase grants you permanent access. Re-download your files anytime from your personal DigiVault library.',
    gradient: 'from-emerald-500/20 to-teal-500/20',
    iconColor: 'text-emerald-400',
    borderColor: 'border-emerald-500/20',
  },
  {
    icon: CreditCard,
    title: 'Secure Checkout',
    description: 'Powered by industry-leading payment processors with full PCI compliance. Your financial data is never stored.',
    gradient: 'from-purple-500/20 to-pink-500/20',
    iconColor: 'text-purple-400',
    borderColor: 'border-purple-500/20',
  },
];

export default function TrustGrid() {
  return (
    <section className="py-24 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 mb-4">
            <Shield className="w-3 h-3 text-emerald-400" />
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Trusted & Secure</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-white">
            Security You Can <span className="text-emerald-400">Trust</span>
          </h2>
          <p className="mt-4 text-slate-400 max-w-xl mx-auto">
            Every aspect of DigiVault is designed with your security and satisfaction in mind.
          </p>
        </div>

        {/* Trust badges grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {badges.map((badge, index) => {
            const Icon = badge.icon;
            return (
              <div
                key={badge.title}
                className={`group relative p-6 rounded-2xl bg-white/[0.03] border ${badge.borderColor} hover:bg-white/[0.06] transition-all duration-300 hover:-translate-y-1`}
                style={{ animationDelay: `${index * 100}ms` }}
              >
                {/* Icon */}
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${badge.gradient} flex items-center justify-center mb-4`}>
                  <Icon className={`w-6 h-6 ${badge.iconColor}`} />
                </div>
                
                {/* Content */}
                <h3 className="text-white font-semibold text-lg mb-2">{badge.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{badge.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
