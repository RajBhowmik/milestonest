import * as React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  BookOpen,
  Baby,
  Camera,
  Share2,
  RefreshCw,
  Heart,
  Clock,
  Shield,
  ArrowRight,
} from "lucide-react";

const features = [
  {
    icon: Clock,
    title: "Corrected-Age Milestones",
    description: "Automatically adjusts milestone timelines based on your baby's due date and medical conditions. No more generic prompts that don't fit your journey.",
  },
  {
    icon: Camera,
    title: "AI Photo Curation",
    description: "Our AI selects the best photos from your collection in under 60 seconds, matching them to your baby's unique milestones.",
  },
  {
    icon: BookOpen,
    title: "Three-Chapter Layout",
    description: "Pre-structured around your story: NICU Journey, Growth & Milestones, and Looking Forward — so the book practically builds itself.",
  },
  {
    icon: Share2,
    title: "Private Share Links",
    description: "Share your book securely with your care team, grandparents, and family — with expiring links and role-based access.",
  },
  {
    icon: RefreshCw,
    title: "One-Click Annual Update",
    description: "Each year, create a new edition with one click. Your story grows alongside your child.",
  },
  {
    icon: Shield,
    title: "Built for NICU Families",
    description: "Created by and for families who know that milestones look different when your journey starts in the NICU.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[var(--color-bg)]">
      {/* Nav */}
      <header className="border-b border-[var(--color-border)] bg-[var(--color-surface)]">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <BookOpen className="h-6 w-6 text-[var(--color-primary)]" />
            <span className="text-lg font-bold text-[var(--color-fg)]" style={{ fontFamily: "var(--font-heading)" }}>
              MilestoNest
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login">
              <Button variant="ghost" size="sm">Sign In</Button>
            </Link>
            <Link to="/register">
              <Button size="sm">Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="px-4 py-16 md:py-24">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-1.5 text-sm text-[var(--color-fg-muted)]">
            <Heart className="h-4 w-4 text-[var(--color-primary)]" />
            For NICU &amp; medically complex families
          </div>
          <h1
            className="text-4xl font-bold tracking-tight text-[var(--color-fg)] md:text-5xl lg:text-6xl"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            The photo book your
            <br />
            <span className="text-[var(--color-primary)]">NICU baby</span> deserves
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-[var(--color-fg-muted)]">
            Milestone-aware photo books that use corrected age, understand your medical journey,
            and help you finally finish the book you&apos;ve been meaning to make.
          </p>
          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <Link to="/register">
              <Button size="lg" className="gap-2">
                Start Your Book <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/login">
              <Button variant="secondary" size="lg">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-t border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-16 md:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-[var(--color-fg)]" style={{ fontFamily: "var(--font-heading)" }}>
              Built for journeys that start differently
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-[var(--color-fg-muted)]">
              Every feature designed around the unique needs of NICU and medically complex families.
            </p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <Card key={feature.title} className="hover:shadow-[var(--shadow-md)] transition-shadow">
                  <CardContent className="p-6">
                    <div className="mb-4 inline-flex rounded-[var(--radius-button)] bg-[var(--color-surface-alt)] p-2.5">
                      <Icon className="h-5 w-5 text-[var(--color-primary)]" />
                    </div>
                    <h3 className="text-base font-semibold text-[var(--color-fg)]">{feature.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--color-fg-muted)]">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="px-4 py-16 md:py-24">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-center text-3xl font-bold text-[var(--color-fg)]" style={{ fontFamily: "var(--font-heading)" }}>
            Three simple steps
          </h2>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {[
              { step: "1", title: "Add Your Child", desc: "Enter birth date, due date, and conditions. We calculate corrected-age milestones automatically.", icon: Baby },
              { step: "2", title: "Upload Photos", desc: "Add your photos and let our AI curate the best ones for each milestone in under 60 seconds.", icon: Camera },
              { step: "3", title: "Build & Share", desc: "Your three-chapter book is pre-structured and ready. Share privately or order a printed copy.", icon: BookOpen },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="text-center">
                  <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-primary)] text-lg font-bold text-[var(--color-primary-fg)]">
                    {item.step}
                  </div>
                  <h3 className="text-lg font-semibold text-[var(--color-fg)]">{item.title}</h3>
                  <p className="mt-2 text-sm text-[var(--color-fg-muted)]">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-16">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-bold text-[var(--color-fg)]" style={{ fontFamily: "var(--font-heading)" }}>
            Start preserving your family&apos;s story today
          </h2>
          <p className="mt-3 text-[var(--color-fg-muted)]">
            Free to create. Your memories, your milestones, your way.
          </p>
          <Link to="/register">
            <Button size="lg" className="mt-6 gap-2">
              Create Your Free Account <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-[var(--color-fg-muted)]">
            <BookOpen className="h-4 w-4" />
            MilestoNest
          </div>
          <p className="text-xs text-[var(--color-fg-subtle)]">
            Made with love for NICU families
          </p>
        </div>
      </footer>
    </div>
  );
}