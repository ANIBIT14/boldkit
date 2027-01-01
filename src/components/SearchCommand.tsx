import { Fragment, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command'
import { FileText, Layout, Box, Search, LayoutGrid, Sparkles, type LucideIcon } from 'lucide-react'
import { componentDocRoutes } from '@/config/component-docs'
import { PAGE_META, COMPONENT_TITLES, BLOCK_TITLES, TEMPLATE_TITLES } from '@/config/routes-meta'

// Built from the route manifests so new pages/components show up without touching this file.
const titleCase = (slug: string) => slug.replace(/(^|-)(\w)/g, (_, d, c) => (d ? ' ' : '') + c.toUpperCase())

// SEO titles lead with counts ("71+ Neubrutalism Components"); search wants the plain name.
const HUB_NAMES: Record<string, string> = {
  '/': 'Home',
  '/components': 'Components',
  '/shapes': 'Shapes',
  '/charts': 'Charts',
  '/blocks': 'Blocks',
  '/templates': 'Templates',
}

const pages = Object.entries(PAGE_META).map(([path, m]) => ({
  path,
  name:
    HUB_NAMES[path] ??
    m.title.replace(/ \| BoldKit$/, '').replace(/ \(\d{4}\)/, '').split(/ [—-] /)[0],
}))

const components = componentDocRoutes.map(({ slug }) => ({
  path: `/components/${slug}`,
  name: COMPONENT_TITLES[slug] ?? titleCase(slug),
}))

const blocks = Object.entries(BLOCK_TITLES).map(([slug, name]) => ({ path: `/blocks/${slug}`, name }))

const templates = Object.entries(TEMPLATE_TITLES).map(([slug, name]) => ({ path: `/templates/${slug}`, name }))

// ponytail: hand list, the effect defs live inside the CanvasEffects page bundle.
const canvasEffects = [
  'Mesh Gradient', 'Swirl', 'God Rays', 'Pulsing Border', 'Dot Blob', 'Aurora', 'Dot Wave',
  'Matrix Rain', 'Particle Web', 'Mouse Ripple', 'Flow Field', 'Metaballs', 'Lissajous Grid',
  'Plasma Waves', 'Warp Speed', 'Gravity Wells', 'Topography', 'Lightning', 'Voronoi Pulse',
  'Dither', 'Halftone', 'CRT', 'Truchet',
].map((name) => ({
  name,
  path: `/canvas-effects#${name === 'Plasma Waves' ? 'plasma' : name.toLowerCase().replace(/ /g, '-')}`,
}))

const groups: { heading: string; icon: LucideIcon; items: { name: string; path: string }[] }[] = [
  { heading: 'Pages', icon: FileText, items: pages },
  { heading: 'Components', icon: Box, items: components },
  { heading: 'Blocks', icon: LayoutGrid, items: blocks },
  { heading: 'Templates', icon: Layout, items: templates },
  { heading: 'Canvas Effects', icon: Sparkles, items: canvasEffects },
]

export function SearchCommand() {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((open) => !open)
      }
    }

    document.addEventListener('keydown', down)
    return () => document.removeEventListener('keydown', down)
  }, [])

  const runCommand = (command: () => void) => {
    setOpen(false)
    command()
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 h-8 border-3 border-foreground bg-background px-2 sm:px-3 text-sm font-bold text-muted-foreground hover:bg-muted hover:text-foreground transition-colors duration-150 shrink-0"
        aria-label="Search (⌘K)"
      >
        <Search className="h-3.5 w-3.5 shrink-0" />
        <span className="hidden md:inline text-xs text-muted-foreground">Search...</span>
        <kbd aria-hidden="true" className="hidden sm:inline-flex h-5 items-center gap-0.5 border-2 border-foreground/30 bg-muted px-1.5 font-mono text-[10px] font-bold ml-1">
          <span className="text-xs">⌘</span>K
        </kbd>
      </button>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Type to search..." />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          {groups.map(({ heading, icon: Icon, items }, i) => (
            <Fragment key={heading}>
              {i > 0 && <CommandSeparator />}
              <CommandGroup heading={heading}>
                {items.map((item) => (
                  <CommandItem
                    key={item.path}
                    value={`${heading} ${item.name}`}
                    onSelect={() => runCommand(() => navigate(item.path))}
                  >
                    <Icon className="h-4 w-4 text-muted-foreground" />
                    <span>{item.name}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            </Fragment>
          ))}
        </CommandList>
      </CommandDialog>
    </>
  )
}
