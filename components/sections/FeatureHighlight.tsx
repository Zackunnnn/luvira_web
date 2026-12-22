// FeatureHighlight.tsx — Dynamically showcases sock technology and material features.

'use client';

import React, { useState, useEffect } from 'react';
import { Footprints, Shield, Wind, Layers, CheckCircle2 } from 'lucide-react';
import { useContentStore } from '@/store/useContentStore';
import { DEFAULT_SITE_CONTENT } from '@/data/defaultContent';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

const FEATURE_ICONS = [Footprints, Shield, Wind, Layers, CheckCircle2];
const FEATURE_COLORS = [
  'bg-soft-sand text-deep-forest',
  'bg-teal/10 text-teal',
  'bg-olive/15 text-olive-text',
  'bg-dusty-rose/25 text-deep-forest',
];

export const FeatureHighlight: React.FC = () => {
  const { content } = useContentStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const featuresCopy = mounted ? content.features : DEFAULT_SITE_CONTENT.features;
  const items = Array.isArray(featuresCopy.items)
    ? featuresCopy.items
    : DEFAULT_SITE_CONTENT.features.items;

  return (
    <section id="features" className="scroll-mt-36 py-12 px-4 sm:px-6 lg:px-12 max-w-7xl mx-auto">
      <div className="text-center max-w-2xl mx-auto space-y-2.5 mb-8">
        <Badge variant="primary" className="uppercase tracking-widest px-3 py-1">
          {featuresCopy.badge}
        </Badge>
        <h2 className="text-2xl sm:text-3xl font-bold text-deep-forest tracking-tight">
          {featuresCopy.title}
        </h2>
        <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
          {featuresCopy.description}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {items.map((feature, idx) => {
          const Icon = FEATURE_ICONS[idx % FEATURE_ICONS.length];
          const colorClass = FEATURE_COLORS[idx % FEATURE_COLORS.length];

          return (
            <Card
              key={feature.id || idx}
              className="p-5 space-y-3 flex flex-col justify-between transition-colors hover:border-olive/40"
            >
              <div className="space-y-3">
                <div
                  className={`w-11 h-11 rounded-lg ${colorClass} flex items-center justify-center`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-deep-forest">{feature.title}</h3>
                  <span className="text-xs font-semibold text-olive-text block mt-0.5">
                    {feature.subtitle}
                  </span>
                </div>
                <p className="text-xs text-ink-muted leading-relaxed">{feature.description}</p>
              </div>

              <div className="pt-3 border-t border-border-subtle flex items-center justify-between text-xs text-ink-muted font-medium">
                <span>Fitur Keunggulan</span>
                <span className="w-1.5 h-1.5 rounded-full bg-dusty-rose" aria-hidden="true" />
              </div>
            </Card>
          );
        })}
      </div>
    </section>
  );
};
