import { useState, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { copyToClipboard } from '@/lib/clipboard'
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Slider } from '@/components/ui/slider'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Switch } from '@/components/ui/switch'
import { Checkbox } from '@/components/ui/checkbox'
import { Progress } from '@/components/ui/progress'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Copy, Check, AlertCircle, Palette, Sun, Moon, Download } from 'lucide-react'
import { themePresets, neutralPalette, type ThemePreset } from '@/config/theme-presets'
import { Layout } from '@/components/layout'
import { ReactIcon, SvelteIcon, VueIcon } from '@/hooks/use-framework'
import { circularReveal } from '@/hooks/use-theme'
import { SEO, pageSEO } from '@/components/SEO'

// Helper functions for color conversion
function hslToHex(h: number, s: number, l: number): string {
  s /= 100
  l /= 100
  const a = s * Math.min(l, 1 - l)
  const f = (n: number) => {
    const k = (n + h / 30) % 12
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1)
    return Math.round(255 * color).toString(16).padStart(2, '0')
  }
  return `#${f(0)}${f(8)}${f(4)}`
}

function hexToHsl(hex: string): { h: number; s: number; l: number } {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  if (!result) return { h: 0, s: 0, l: 0 }

  const r = parseInt(result[1], 16) / 255
  const g = parseInt(result[2], 16) / 255
  const b = parseInt(result[3], 16) / 255

  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  let h = 0
  let s = 0
  const l = (max + min) / 2

  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break
      case g: h = ((b - r) / d + 2) / 6; break
      case b: h = ((r - g) / d + 4) / 6; break
    }
  }

  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) }
}

function parseHsl(hslString: string): { h: number; s: number; l: number } {
  const parts = hslString.split(' ').map(p => parseFloat(p.replace('%', '')))
  return { h: parts[0] || 0, s: parts[1] || 0, l: parts[2] || 0 }
}

function formatHsl(h: number, s: number, l: number): string {
  return `${Math.round(h)} ${Math.round(s)}% ${Math.round(l)}%`
}

// WCAG relative luminance — accounts for perceptual differences by hue
function getRelativeLuminance(h: number, s: number, l: number): number {
  s /= 100; l /= 100
  const a = s * Math.min(l, 1 - l)
  const f = (n: number) => {
    const k = (n + h / 30) % 12
    const c = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1)
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  }
  return 0.2126 * f(0) + 0.7152 * f(8) + 0.0722 * f(4)
}

// Determine if a color is light or dark using WCAG luminance threshold
// threshold 0.179 = crossover where black and white text have equal contrast ratio
function isLightColor(hslString: string): boolean {
  const { h, s, l } = parseHsl(hslString)
  return getRelativeLuminance(h, s, l) > 0.179
}

// Get appropriate foreground color for a background
function getContrastForeground(bgHsl: string, lightFg: string, darkFg: string): string {
  return isLightColor(bgHsl) ? darkFg : lightFg
}

// Color Picker Component
function ColorPicker({
  label,
  value,
  onChange
}: {
  label: string
  value: string
  onChange: (value: string) => void
}) {
  const { h, s, l } = parseHsl(value)
  const hexValue = hslToHex(h, s, l)

  const handleHexChange = (hex: string) => {
    const { h, s, l } = hexToHsl(hex)
    onChange(formatHsl(h, s, l))
  }

  return (
    <div className="space-y-3">
      <Label className="block font-bold">{label}</Label>
      <div className="flex gap-3">
        <div className="relative">
          <input
            type="color"
            value={hexValue}
            onChange={(e) => handleHexChange(e.target.value)}
            className="h-12 w-12 cursor-pointer border-3 border-foreground bg-transparent p-0"
            style={{ colorScheme: 'normal' }}
          />
        </div>
        <div className="flex-1 space-y-2">
          <Input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="0 84% 71%"
            className="font-mono text-sm"
          />
          <div className="flex gap-2 text-xs text-muted-foreground">
            <span>H: {Math.round(h)}°</span>
            <span>S: {Math.round(s)}%</span>
            <span>L: {Math.round(l)}%</span>
          </div>
        </div>
      </div>
      <div
        className="h-8 border-3 border-foreground"
        style={{ backgroundColor: `hsl(${value})` }}
      />
    </div>
  )
}

const THEME_STORAGE_KEY = 'boldkit-theme-builder-colors'

const defaultColors = {
  // Light mode colors
  primary: '0 84% 71%',
  secondary: '174 62% 56%',
  accent: '49 100% 71%',
  background: '60 9% 98%',
  foreground: '240 10% 10%',
  muted: '60 5% 90%',
  mutedForeground: '240 4% 46%',
  // Dark mode colors
  darkPrimary: '0 84% 71%',
  darkSecondary: '174 62% 56%',
  darkAccent: '49 100% 71%',
  darkBackground: '240 10% 10%',
  darkForeground: '60 9% 98%',
  darkMuted: '240 10% 20%',
  darkMutedForeground: '60 5% 65%',
  // Effects
  shadowOffset: 4,
  borderWidth: 3,
}

function loadSavedColors() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY)
    if (saved) {
      return { ...defaultColors, ...JSON.parse(saved) }
    }
  } catch {
    // Ignore parse errors
  }
  return defaultColors
}

interface ThemeBuilderProps {
  /** When true, skip the Layout wrapper (use when inside DocsLayout) */
  embedded?: boolean
}

export function ThemeBuilder({ embedded = false }: ThemeBuilderProps) {
  const [copied, setCopied] = useState(false)
  const [colors, setColors] = useState(loadSavedColors)
  // Track the active color scheme so the live-preview overrides push the
  // matching (light vs dark) neutral values — otherwise the inline light
  // values would override the .dark class and break dark mode on this page.
  const [isDark, setIsDark] = useState(
    () => typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
  )
  useEffect(() => {
    const observer = new MutationObserver(() =>
      setIsDark(document.documentElement.classList.contains('dark'))
    )
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    return () => observer.disconnect()
  }, [])

  // Save colors to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(colors))
  }, [colors])

  // Apply colors to CSS variables — including auto-computed foregrounds for live preview
  useEffect(() => {
    const lightFg = '0 0% 100%'
    const darkFg = '240 10% 10%'
    const root = document.documentElement.style
    // Push the color set that matches the active scheme so inline overrides
    // never fight the .dark class.
    const primary = isDark ? colors.darkPrimary : colors.primary
    const secondary = isDark ? colors.darkSecondary : colors.secondary
    const accent = isDark ? colors.darkAccent : colors.accent

    root.setProperty('--primary', primary)
    root.setProperty('--primary-foreground', getContrastForeground(primary, lightFg, darkFg))
    root.setProperty('--secondary', secondary)
    root.setProperty('--secondary-foreground', getContrastForeground(secondary, lightFg, darkFg))
    root.setProperty('--accent', accent)
    root.setProperty('--accent-foreground', getContrastForeground(accent, lightFg, darkFg))
    // Neutral palette — mode-matched so presets preview their tinted surfaces
    // without overriding dark mode.
    root.setProperty('--background', isDark ? colors.darkBackground : colors.background)
    root.setProperty('--foreground', isDark ? colors.darkForeground : colors.foreground)
    root.setProperty('--muted', isDark ? colors.darkMuted : colors.muted)
    root.setProperty('--muted-foreground', isDark ? colors.darkMutedForeground : colors.mutedForeground)
    root.setProperty('--shadow-offset', `${colors.shadowOffset}px`)
    root.setProperty('--border-width', `${colors.borderWidth}px`)
  }, [colors, isDark])

  // Remove the live-preview overrides when leaving the builder so the chosen
  // colors / offsets don't bleed onto every other route for the session.
  useEffect(() => {
    return () => {
      const root = document.documentElement.style
      ;[
        '--primary',
        '--primary-foreground',
        '--secondary',
        '--secondary-foreground',
        '--accent',
        '--accent-foreground',
        '--background',
        '--foreground',
        '--muted',
        '--muted-foreground',
        '--shadow-offset',
        '--border-width',
      ].forEach((prop) => root.removeProperty(prop))
    }
  }, [])

  const applyPreset = (preset: ThemePreset) => {
    // Apply the brand hues AND the preset's derived neutral palette so the
    // live preview matches the shipped preset stylesheet.
    const n = neutralPalette(preset)
    setColors({
      ...colors,
      primary: preset.primary,
      secondary: preset.secondary,
      accent: preset.accent,
      background: n.light.background,
      foreground: n.light.foreground,
      muted: n.light.muted,
      mutedForeground: n.light.mutedForeground,
      darkPrimary: preset.primary,
      darkSecondary: preset.secondary,
      darkAccent: preset.accent,
      darkBackground: n.dark.background,
      darkForeground: n.dark.foreground,
      darkMuted: n.dark.muted,
      darkMutedForeground: n.dark.mutedForeground,
    })
  }

  const updateColor = useCallback((key: keyof typeof defaultColors, value: string | number) => {
    setColors((prev: typeof defaultColors) => ({ ...prev, [key]: value }))
  }, [])

  const generateCSS = () => {
    // Calculate contrast-aware foreground colors
    const lightFg = '0 0% 100%'  // white
    const darkFg = '240 10% 10%' // dark

    const primaryFg = getContrastForeground(colors.primary, lightFg, darkFg)
    const secondaryFg = getContrastForeground(colors.secondary, lightFg, darkFg)
    const accentFg = getContrastForeground(colors.accent, lightFg, darkFg)

    const darkPrimaryFg = getContrastForeground(colors.darkPrimary, lightFg, darkFg)
    const darkSecondaryFg = getContrastForeground(colors.darkSecondary, lightFg, darkFg)
    const darkAccentFg = getContrastForeground(colors.darkAccent, lightFg, darkFg)

    return `/* BoldKit Theme — Light & Dark Mode */
/* Works with Tailwind v4 + shadcn. Drop this into your globals.css. */

/* Tailwind v4 bridge: maps utility colors (bg-background, text-foreground, …)
   to the HSL channel variables below. Required — without it, classes like
   bg-background resolve to raw "60 9% 98%" and produce invalid CSS. */
@theme {
  --color-background: hsl(var(--background));
  --color-foreground: hsl(var(--foreground));
  --color-card: hsl(var(--card));
  --color-card-foreground: hsl(var(--card-foreground));
  --color-popover: hsl(var(--popover));
  --color-popover-foreground: hsl(var(--popover-foreground));
  --color-primary: hsl(var(--primary));
  --color-primary-foreground: hsl(var(--primary-foreground));
  --color-secondary: hsl(var(--secondary));
  --color-secondary-foreground: hsl(var(--secondary-foreground));
  --color-accent: hsl(var(--accent));
  --color-accent-foreground: hsl(var(--accent-foreground));
  --color-muted: hsl(var(--muted));
  --color-muted-foreground: hsl(var(--muted-foreground));
  --color-destructive: hsl(var(--destructive));
  --color-destructive-foreground: hsl(var(--destructive-foreground));
  --color-success: hsl(var(--success));
  --color-success-foreground: hsl(var(--success-foreground));
  --color-warning: hsl(var(--warning));
  --color-warning-foreground: hsl(var(--warning-foreground));
  --color-info: hsl(var(--info));
  --color-info-foreground: hsl(var(--info-foreground));
  --color-border: hsl(var(--border));
  --color-input: hsl(var(--input));
  --color-ring: hsl(var(--ring));
  --color-chart-1: hsl(var(--chart-1));
  --color-chart-2: hsl(var(--chart-2));
  --color-chart-3: hsl(var(--chart-3));
  --color-chart-4: hsl(var(--chart-4));
  --color-chart-5: hsl(var(--chart-5));
  --color-neon-pink: hsl(var(--neon-pink));
  --color-neon-green: hsl(var(--neon-green));
  --color-neon-blue: hsl(var(--neon-blue));
  --color-neon-orange: hsl(var(--neon-orange));
  --color-neon-purple: hsl(var(--neon-purple));
  --color-clash-1: hsl(var(--clash-1));
  --color-clash-2: hsl(var(--clash-2));
  --color-clash-3: hsl(var(--clash-3));
  --color-clash-4: hsl(var(--clash-4));
  --radius-sm: calc(var(--radius) - 4px);
  --radius-md: calc(var(--radius) - 2px);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) + 4px);
}

:root {
  /* Base Colors */
  --background: ${colors.background};
  --foreground: ${colors.foreground};

  /* Primary */
  --primary: ${colors.primary};
  --primary-foreground: ${primaryFg};

  /* Secondary */
  --secondary: ${colors.secondary};
  --secondary-foreground: ${secondaryFg};

  /* Accent */
  --accent: ${colors.accent};
  --accent-foreground: ${accentFg};

  /* Muted */
  --muted: ${colors.muted};
  --muted-foreground: ${colors.mutedForeground};

  /* Card & Popover */
  --card: 0 0% 100%;
  --card-foreground: ${colors.foreground};
  --popover: 0 0% 100%;
  --popover-foreground: ${colors.foreground};

  /* Destructive */
  --destructive: 0 84% 60%;
  --destructive-foreground: 0 0% 100%;

  /* Status — success / warning / info */
  --success: 152 69% 69%;
  --success-foreground: 240 10% 10%;
  --warning: 49 100% 60%;
  --warning-foreground: 240 10% 10%;
  --info: 212 100% 73%;
  --info-foreground: 240 10% 10%;

  /* Border & Input */
  --border: ${colors.foreground};
  --input: ${colors.foreground};
  --ring: ${colors.foreground};

  /* Radius - Minimal for neubrutalism */
  --radius: 0rem;

  /* BoldKit specific */
  --shadow-color: ${colors.foreground};
  --shadow-offset: ${colors.shadowOffset}px;
  --border-width: ${colors.borderWidth}px;

  /* Chart colors */
  --chart-1: 0 84% 71%;
  --chart-2: 174 62% 56%;
  --chart-3: 49 100% 71%;
  --chart-4: 271 76% 53%;
  --chart-5: 326 78% 60%;

  /* Neon colors */
  --neon-pink: 330 100% 65%;
  --neon-green: 120 100% 50%;
  --neon-blue: 195 100% 50%;
  --neon-orange: 25 100% 55%;
  --neon-purple: 280 100% 60%;

  /* Clash colors */
  --clash-1: 15 85% 60%;
  --clash-2: 280 70% 50%;
  --clash-3: 165 80% 45%;
  --clash-4: 45 95% 55%;
}

.dark {
  /* Base Colors */
  --background: ${colors.darkBackground};
  --foreground: ${colors.darkForeground};

  /* Primary */
  --primary: ${colors.darkPrimary};
  --primary-foreground: ${darkPrimaryFg};

  /* Secondary */
  --secondary: ${colors.darkSecondary};
  --secondary-foreground: ${darkSecondaryFg};

  /* Accent */
  --accent: ${colors.darkAccent};
  --accent-foreground: ${darkAccentFg};

  /* Muted */
  --muted: ${colors.darkMuted};
  --muted-foreground: ${colors.darkMutedForeground};

  /* Card & Popover */
  --card: 240 10% 14%;
  --card-foreground: ${colors.darkForeground};
  --popover: 240 10% 14%;
  --popover-foreground: ${colors.darkForeground};

  /* Destructive */
  --destructive: 0 84% 60%;
  --destructive-foreground: 0 0% 100%;

  /* Status — success / warning / info */
  --success: 152 69% 69%;
  --success-foreground: 240 10% 10%;
  --warning: 49 100% 60%;
  --warning-foreground: 240 10% 10%;
  --info: 212 100% 73%;
  --info-foreground: 240 10% 10%;

  /* Border & Input */
  --border: ${colors.darkForeground};
  --input: ${colors.darkForeground};
  --ring: ${colors.darkForeground};

  /* Shadow */
  --shadow-color: 0 0% 0%;

  /* Neon colors */
  --neon-pink: 330 100% 70%;
  --neon-green: 120 100% 55%;
  --neon-blue: 195 100% 55%;
  --neon-orange: 25 100% 60%;
  --neon-purple: 280 100% 65%;

  /* Clash colors */
  --clash-1: 15 85% 65%;
  --clash-2: 280 70% 55%;
  --clash-3: 165 80% 50%;
  --clash-4: 45 95% 60%;
}`
  }

  const copyCSS = async () => {
    if (!(await copyToClipboard(generateCSS()))) return
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const content = (
    <div className="overflow-x-hidden">
      <div className="relative border-b-3 border-foreground bg-warning/20 overflow-hidden">
        <div className="grid-pattern absolute inset-0 opacity-20" />
        <div className="container relative mx-auto px-3 md:px-4 py-10 md:py-14">
          <div className="flex items-center gap-2 mb-3 md:mb-4 flex-wrap">
            <Badge variant="accent">
              <Palette className="mr-1 h-3 w-3" /> Theme Builder
            </Badge>
            <Badge variant="secondary" className="gap-1">
              <ReactIcon className="h-3 w-3" /> React
            </Badge>
            <Badge variant="success" className="gap-1">
              <VueIcon className="h-3 w-3" /> Vue 3
            </Badge>
            <Badge variant="default" className="gap-1">
              <SvelteIcon className="h-3 w-3" /> Svelte
            </Badge>
          </div>
          <h1 className="text-2xl md:text-3xl font-black uppercase tracking-tight lg:text-4xl">
            Customize Your Theme
          </h1>
          <p className="mt-2 text-sm md:text-base text-muted-foreground max-w-xl">
            Adjust colors, shadows, and borders to match your brand. CSS variables work identically for React, Vue, and Svelte.
          </p>
        </div>
      </div>
      <div className="container mx-auto px-3 md:px-4 py-6 md:py-8">
        <div className="grid gap-6 md:gap-8 lg:grid-cols-[1fr_380px]">
          {/* Preview */}
          <div className="space-y-4 md:space-y-6">
            <Card className="overflow-hidden">
              <CardHeader className="bg-primary text-primary-foreground border-b-3 border-foreground py-3 md:py-4">
                <CardTitle className="text-lg md:text-xl">Live Preview</CardTitle>
              </CardHeader>
              <CardContent className="pt-4 md:pt-6 px-3 md:px-6 space-y-4 md:space-y-6">
                {/* Buttons */}
                <div>
                  <Label className="mb-3 block">Buttons</Label>
                  <div className="flex flex-wrap gap-3">
                    <Button>Primary</Button>
                    <Button variant="secondary">Secondary</Button>
                    <Button variant="accent">Accent</Button>
                    <Button variant="outline">Outline</Button>
                  </div>
                </div>

                {/* Badges */}
                <div>
                  <Label className="mb-3 block">Badges</Label>
                  <div className="flex flex-wrap gap-3">
                    <Badge>Primary</Badge>
                    <Badge variant="secondary">Secondary</Badge>
                    <Badge variant="accent">Accent</Badge>
                    <Badge variant="success">Success</Badge>
                  </div>
                </div>

                {/* Form Elements */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label className="mb-2 block">Input</Label>
                    <Input placeholder="Enter text..." />
                  </div>
                  <div>
                    <Label className="mb-2 block">Progress</Label>
                    <Progress value={66} className="mt-3" />
                  </div>
                </div>

                {/* Checkboxes & Switches */}
                <div className="flex flex-wrap gap-6">
                  <div className="flex items-center gap-2">
                    <Checkbox id="check1" defaultChecked />
                    <Label htmlFor="check1">Checkbox</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch id="switch1" defaultChecked />
                    <Label htmlFor="switch1">Switch</Label>
                  </div>
                </div>

                {/* Tabs */}
                <div>
                  <Label className="mb-3 block">Tabs</Label>
                  <Tabs defaultValue="tab1">
                    <TabsList>
                      <TabsTrigger value="tab1">Tab 1</TabsTrigger>
                      <TabsTrigger value="tab2">Tab 2</TabsTrigger>
                      <TabsTrigger value="tab3">Tab 3</TabsTrigger>
                    </TabsList>
                    <TabsContent value="tab1">Content for tab 1</TabsContent>
                    <TabsContent value="tab2">Content for tab 2</TabsContent>
                    <TabsContent value="tab3">Content for tab 3</TabsContent>
                  </Tabs>
                </div>

                {/* Alert */}
                <Alert variant="info">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Info Alert</AlertTitle>
                  <AlertDescription>
                    This is how alerts look with your current theme.
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>

            {/* Generated CSS */}
            <Card className="overflow-hidden">
              <CardHeader className="bg-accent text-accent-foreground border-b-3 border-foreground">
                <CardTitle className="text-lg md:text-xl">Generated CSS</CardTitle>
              </CardHeader>
              <CardContent className="pt-4 md:pt-6 px-3 md:px-6">
                <pre className="overflow-x-auto border-3 border-foreground bg-muted p-3 md:p-4 text-xs md:text-sm max-h-[300px] md:max-h-none">
                  <code>{generateCSS()}</code>
                </pre>
              </CardContent>
              <CardFooter className="px-3 md:px-6">
                <Button onClick={copyCSS} className="gap-2 w-full sm:w-auto">
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  {copied ? 'Copied!' : 'Copy CSS'}
                </Button>
              </CardFooter>
            </Card>
          </div>

          {/* Controls */}
          <div className="space-y-4 md:space-y-6">
            {/* Presets */}
            <Card>
              <CardHeader className="bg-accent text-accent-foreground py-3 md:py-4">
                <CardTitle className="text-lg md:text-xl">Presets</CardTitle>
              </CardHeader>
              <CardContent className="pt-4 md:pt-6 px-3 md:px-6">
                <div className="grid grid-cols-2 gap-2">
                  {themePresets.map((preset) => (
                    <div
                      key={preset.slug}
                      className="group relative flex flex-col border-2 border-foreground hover:shadow-[3px_3px_0px_hsl(var(--foreground))] hover:-translate-x-[1px] hover:-translate-y-[1px] transition duration-100 overflow-hidden"
                    >
                      <button
                        onClick={(e) => circularReveal(() => applyPreset(preset), e.currentTarget)}
                        className="flex flex-col text-left"
                      >
                        {/* Color strip */}
                        <div className="flex w-full h-5">
                          <div className="flex-1" style={{ backgroundColor: `hsl(${preset.primary})` }} />
                          <div className="flex-1" style={{ backgroundColor: `hsl(${preset.secondary})` }} />
                          <div className="flex-1" style={{ backgroundColor: `hsl(${preset.accent})` }} />
                        </div>
                        {/* Label */}
                        <div className="px-2 py-1.5">
                          <p className="text-[11px] font-black uppercase tracking-wide leading-none">{preset.name}</p>
                          <p className="text-[9px] text-muted-foreground mt-0.5 leading-none">{preset.tag}</p>
                        </div>
                      </button>
                      {/* Download the standalone CSS-vars swap for this preset */}
                      <a
                        href={`/themes/${preset.slug}.css`}
                        download={`boldkit-${preset.slug}.css`}
                        onClick={(e) => e.stopPropagation()}
                        title={`Download ${preset.name} theme CSS`}
                        className="absolute top-0 right-0 bg-background/90 border-l-2 border-b-2 border-foreground p-1 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-accent"
                        aria-label={`Download ${preset.name} theme CSS`}
                      >
                        <Download className="h-3 w-3" />
                      </a>
                    </div>
                  ))}
                </div>
                <p className="mt-4 text-xs text-muted-foreground">
                  Each preset also installs from the registry:{' '}
                  <code className="bg-muted px-1 border">npx shadcn@latest add @boldkit/theme-&lt;name&gt;</code>
                  {' '}(Vue: <code className="bg-muted px-1 border">npx shadcn-vue@latest add https://boldkit.dev/r/vue/theme-&lt;name&gt;.json</code>).
                  It merges the colours into your BoldKit stylesheet.
                </p>
              </CardContent>
            </Card>

            {/* Colors */}
            <Card>
              <CardHeader className="bg-secondary text-secondary-foreground py-3 md:py-4">
                <CardTitle className="text-lg md:text-xl">Colors</CardTitle>
              </CardHeader>
              <CardContent className="pt-4 md:pt-6 px-3 md:px-6">
                <Tabs defaultValue="light">
                  <TabsList className="w-full mb-3 md:mb-4">
                    <TabsTrigger value="light" className="flex-1 gap-2">
                      <Sun className="h-4 w-4" /> Light
                    </TabsTrigger>
                    <TabsTrigger value="dark" className="flex-1 gap-2">
                      <Moon className="h-4 w-4" /> Dark
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="light" className="space-y-4">
                    <ColorPicker
                      label="Primary"
                      value={colors.primary}
                      onChange={(v) => updateColor('primary', v)}
                    />
                    <ColorPicker
                      label="Secondary"
                      value={colors.secondary}
                      onChange={(v) => updateColor('secondary', v)}
                    />
                    <ColorPicker
                      label="Accent"
                      value={colors.accent}
                      onChange={(v) => updateColor('accent', v)}
                    />
                    <ColorPicker
                      label="Background"
                      value={colors.background}
                      onChange={(v) => updateColor('background', v)}
                    />
                    <ColorPicker
                      label="Foreground"
                      value={colors.foreground}
                      onChange={(v) => updateColor('foreground', v)}
                    />
                    <ColorPicker
                      label="Muted"
                      value={colors.muted}
                      onChange={(v) => updateColor('muted', v)}
                    />
                  </TabsContent>

                  <TabsContent value="dark" className="space-y-4">
                    <ColorPicker
                      label="Primary"
                      value={colors.darkPrimary}
                      onChange={(v) => updateColor('darkPrimary', v)}
                    />
                    <ColorPicker
                      label="Secondary"
                      value={colors.darkSecondary}
                      onChange={(v) => updateColor('darkSecondary', v)}
                    />
                    <ColorPicker
                      label="Accent"
                      value={colors.darkAccent}
                      onChange={(v) => updateColor('darkAccent', v)}
                    />
                    <ColorPicker
                      label="Background"
                      value={colors.darkBackground}
                      onChange={(v) => updateColor('darkBackground', v)}
                    />
                    <ColorPicker
                      label="Foreground"
                      value={colors.darkForeground}
                      onChange={(v) => updateColor('darkForeground', v)}
                    />
                    <ColorPicker
                      label="Muted"
                      value={colors.darkMuted}
                      onChange={(v) => updateColor('darkMuted', v)}
                    />
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>

            {/* Effects */}
            <Card>
              <CardHeader className="bg-primary text-primary-foreground py-3 md:py-4">
                <CardTitle className="text-lg md:text-xl">Effects</CardTitle>
              </CardHeader>
              <CardContent className="pt-4 md:pt-6 px-3 md:px-6 space-y-4 md:space-y-6">
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <Label>Shadow Offset</Label>
                    <span className="text-sm text-muted-foreground">{colors.shadowOffset}px</span>
                  </div>
                  <Slider
                    value={[colors.shadowOffset]}
                    onValueChange={(values: number[]) => updateColor('shadowOffset', values[0])}
                    max={12}
                    min={0}
                    step={1}
                  />
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <Label>Border Width</Label>
                    <span className="text-sm text-muted-foreground">{colors.borderWidth}px</span>
                  </div>
                  <Slider
                    value={[colors.borderWidth]}
                    onValueChange={(values: number[]) => updateColor('borderWidth', values[0])}
                    max={6}
                    min={1}
                    step={1}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )

  if (embedded) {
    return (
      <>
        <SEO {...pageSEO.themes} />
        {content}
      </>
    )
  }

  return (
    <>
      <SEO {...pageSEO.themes} />
      <Layout showFooter={false}>
        {content}
      </Layout>
    </>
  )
}
