'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Zap, BarChart3, Trophy, Target, Sparkles } from 'lucide-react';
import { APP_NAME, APP_TAGLINE, FAQ_ITEMS, PRICING_PLANS } from '@typeverse/shared';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';
import { AnimatedKeyboard } from '@/components/landing/animated-keyboard';

const features = [
  { icon: Zap, title: 'Real-time Analytics', description: 'Track WPM, accuracy, consistency, and typing rhythm with AI-powered insights.' },
  { icon: BarChart3, title: 'Advanced Dashboard', description: 'Visualize progress with charts, heatmaps, and performance trends over time.' },
  { icon: Trophy, title: 'Global Leaderboards', description: 'Compete worldwide with weekly, monthly, and friends leaderboards.' },
  { icon: Target, title: 'Daily Challenges', description: 'Complete daily challenges to earn XP, coins, and exclusive badges.' },
  { icon: Sparkles, title: 'Gamification', description: 'Level up from 1-100, unlock achievements, and customize with the store.' },
];

const steps = [
  { step: '01', title: 'Create Account', description: 'Sign up free with email or Google in seconds.' },
  { step: '02', title: 'Take Tests', description: 'Choose from time, words, quotes, code, or custom text modes.' },
  { step: '03', title: 'Analyze & Improve', description: 'Review insights, heatmaps, and replays to level up your skills.' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="container mx-auto px-4 py-20 md:py-32">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
              <span className="gradient-text">{APP_NAME}</span>
              <br />
              {APP_TAGLINE}
            </h1>
            <p className="mt-6 text-lg text-muted-foreground max-w-lg">
              The ultimate gamified typing platform. Test your speed, analyze your technique,
              compete globally, and level up your skills.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Button size="lg" asChild>
                <Link href="/signup">
                  Start Typing Free <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/test">Try Demo</Link>
              </Button>
            </div>
            <div className="mt-8 flex gap-8 text-sm">
              <div><span className="text-2xl font-bold gradient-text">50K+</span><p className="text-muted-foreground">Tests Daily</p></div>
              <div><span className="text-2xl font-bold gradient-text">10K+</span><p className="text-muted-foreground">Active Users</p></div>
              <div><span className="text-2xl font-bold gradient-text">120</span><p className="text-muted-foreground">Avg WPM Top</p></div>
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.2 }}>
            <AnimatedKeyboard />
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="container mx-auto px-4 py-20">
        <h2 className="text-3xl font-bold text-center mb-4">Everything You Need to Excel</h2>
        <p className="text-muted-foreground text-center mb-12 max-w-2xl mx-auto">
          A complete typing platform with analytics, gamification, and social features.
        </p>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
            >
              <Card className="h-full hover:border-primary/50 transition-colors">
                <CardHeader>
                  <feature.icon className="h-8 w-8 text-primary mb-2" />
                  <CardTitle>{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="container mx-auto px-4 py-20">
        <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {steps.map((item, i) => (
            <motion.div
              key={item.step}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.15 }}
              viewport={{ once: true }}
              className="text-center"
            >
              <div className="text-5xl font-bold gradient-text mb-4">{item.step}</div>
              <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
              <p className="text-muted-foreground">{item.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Gamification */}
      <section className="container mx-auto px-4 py-20">
        <div className="glass rounded-2xl p-8 md:p-12 text-center">
          <h2 className="text-3xl font-bold mb-4">Level Up Your Skills</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto mb-8">
            Earn XP, unlock badges, maintain streaks, and climb from Level 1 to 100.
            Complete daily challenges for bonus rewards.
          </p>
          <Button size="lg" asChild>
            <Link href="/signup">Join the Adventure</Link>
          </Button>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="container mx-auto px-4 py-20">
        <h2 className="text-3xl font-bold text-center mb-12">Simple Pricing</h2>
        {PRICING_PLANS.map((plan) => (
          <Card key={plan.name} className="max-w-md mx-auto border-primary/50">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl">{plan.name}</CardTitle>
              <p className="text-4xl font-bold gradient-text">${plan.price}<span className="text-sm text-muted-foreground">/{plan.period}</span></p>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm">
                    <span className="text-success">✓</span> {f}
                  </li>
                ))}
              </ul>
              <Button className="w-full mt-6" asChild>
                <Link href="/signup">Get Started</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </section>

      {/* FAQ */}
      <section id="faq" className="container mx-auto px-4 py-20 max-w-3xl">
        <h2 className="text-3xl font-bold text-center mb-12">Frequently Asked Questions</h2>
        <div className="space-y-4">
          {FAQ_ITEMS.map((item) => (
            <Card key={item.question} className="p-6">
              <h3 className="font-semibold mb-2">{item.question}</h3>
              <p className="text-sm text-muted-foreground">{item.answer}</p>
            </Card>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
}
