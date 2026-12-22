'use client';

import React, { useState, useEffect } from 'react';
import { HeartHandshake, Feather, Gem, Sun } from 'lucide-react';
import { useContentStore } from '@/store/useContentStore';
import { DEFAULT_SITE_CONTENT } from '@/data/defaultContent';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

export const AboutLuvira: React.FC = () => {
  const { content } = useContentStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const aboutCopy = mounted ? content.about : DEFAULT_SITE_CONTENT.about;

  const PILLARS_CONFIG = [
    {
      icon: Gem,
      title: aboutCopy.pillars.lux?.title || 'LUX',
      subtitle: aboutCopy.pillars.lux?.subtitle || '',
      description: aboutCopy.pillars.lux?.description || '',
      badgeColor: 'bg-deep-forest/10 text-deep-forest',
    },
    {
      icon: HeartHandshake,
      title: aboutCopy.pillars.lovable?.title || 'LOVABLE',
      subtitle: aboutCopy.pillars.lovable?.subtitle || '',
      description: aboutCopy.pillars.lovable?.description || '',
      badgeColor: 'bg-soft-sand text-olive-text',
    },
    {
      icon: Feather,
      title: aboutCopy.pillars.innovative?.title || 'INNOVATIVE',
      subtitle: aboutCopy.pillars.innovative?.subtitle || '',
      description: aboutCopy.pillars.innovative?.description || '',
      badgeColor: 'bg-dusty-rose/25 text-deep-forest',
    },
    {
      icon: Sun,
      title: aboutCopy.pillars.radiant?.title || 'RADIANT',
      subtitle: aboutCopy.pillars.radiant?.subtitle || '',
      description: aboutCopy.pillars.radiant?.description || '',
      badgeColor: 'bg-teal/10 text-teal',
    },
  ];

  return (
    <section className="py-12 px-4 sm:px-6 lg:px-12 bg-surface border-y border-border-subtle">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2.5">
          <Badge variant="secondary" className="uppercase tracking-widest px-3 py-1">
            {aboutCopy.badge}
          </Badge>
          <h2 className="text-2xl sm:text-3xl font-bold text-deep-forest tracking-tight">
            {aboutCopy.title}
          </h2>
          <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
            {aboutCopy.description}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-2">
          {PILLARS_CONFIG.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <Card
                key={idx}
                className="p-6 bg-warm-cream flex flex-col justify-between transition-colors hover:border-olive/40"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div
                      className={`w-11 h-11 rounded-lg ${pillar.badgeColor} flex items-center justify-center`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-semibold text-ink-muted uppercase tracking-widest tabular-nums">
                      0{idx + 1}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-deep-forest">{pillar.title}</h3>
                    <span className="text-xs font-semibold text-olive-text block mt-0.5">
                      {pillar.subtitle}
                    </span>
                  </div>

                  <p className="text-xs text-ink-muted leading-relaxed">{pillar.description}</p>
                </div>

                <div className="pt-4 mt-4 border-t border-border-subtle flex items-center gap-1.5 text-xs font-semibold text-deep-forest">
                  <span>Standard Kualitas Luvira</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-dusty-rose" aria-hidden="true" />
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};
