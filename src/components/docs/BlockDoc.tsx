import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Home, LayoutGrid, Eye, Code } from 'lucide-react'
import { Github } from '@/components/icons/brand'
import { SEO } from '@/components/SEO'
import { FrameworkIcon, FrameworkToggle, ReactIcon, VueIcon, frameworkBadgeClasses, frameworkBadgeVariants, frameworkLabels, useFramework } from '@/hooks/use-framework'
import { CodeBlock } from './ComponentDoc'

interface BlockVariant {
  name: string
  description?: string
  preview: ReactNode
  reactCode: string
  vueCode: string
  svelteCode?: string
}

interface BlockDocProps {
  name: string
  description: string
  category: 'marketing' | 'application'
  variants: BlockVariant[]
  /**
   * Repo-relative paths to the React and Vue source files for this block.
   * Rendered as "View on GitHub" buttons so users can copy the full
   * implementation. Blocks are copy/paste-grade and not published to the
   * shadcn registry, so this is the authoritative source-of-truth link.
   */
  sourcePaths?: { react: string; vue: string }
}

const GITHUB_REPO = 'https://github.com/ANIBIT14/boldkit/blob/main'

export function BlockDoc({
  name,
  description,
  category,
  variants,
  sourcePaths,
}: BlockDocProps) {
  const { framework } = useFramework()
  const [activeVariant, setActiveVariant] = useState(0)

  return (
    <>
      <SEO
        title={`${name} Block - BoldKit`}
        description={description}
      />
      <div className="space-y-8">
        {/* Breadcrumbs */}
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/">
                  <Home className="h-4 w-4" />
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/blocks">Blocks</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{name}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        {/* Header */}
        <div>
          <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
            <div className="flex items-center gap-3">
              <Badge variant="secondary" className="gap-1.5">
                <LayoutGrid className="h-3.5 w-3.5" />
                {category === 'marketing' ? 'Marketing Block' : 'Application Block'}
              </Badge>
              <Badge variant={frameworkBadgeVariants[framework]} className={`gap-1.5 ${frameworkBadgeClasses[framework]}`}>
                <FrameworkIcon framework={framework} className="h-3.5 w-3.5" />
                {frameworkLabels[framework]}
              </Badge>
            </div>
            <FrameworkToggle size="sm" />
          </div>
          <h1 className="text-3xl font-black uppercase tracking-tight md:text-4xl">
            {name}
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            {description}
          </p>
          {sourcePaths && (
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                Full source
              </span>
              <Button variant="outline" size="sm" className="gap-2" asChild>
                <a
                  href={`${GITHUB_REPO}/${sourcePaths.react}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Github className="h-3.5 w-3.5" />
                  <ReactIcon className="h-3.5 w-3.5" />
                  React
                </a>
              </Button>
              <Button variant="outline" size="sm" className="gap-2" asChild>
                <a
                  href={`${GITHUB_REPO}/${sourcePaths.vue}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Github className="h-3.5 w-3.5" />
                  <VueIcon className="h-3.5 w-3.5" />
                  Vue
                </a>
              </Button>
            </div>
          )}
        </div>

        {/* Variants */}
        <div className="flex flex-wrap gap-2">
          {variants.map((variant, index) => (
            <Button
              key={variant.name}
              variant={activeVariant === index ? 'default' : 'outline'}
              size="sm"
              onClick={() => setActiveVariant(index)}
            >
              {variant.name}
            </Button>
          ))}
        </div>

        {/* Current Variant */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold uppercase">{variants[activeVariant].name}</h2>
              {variants[activeVariant].description && (
                <p className="text-muted-foreground mt-1">{variants[activeVariant].description}</p>
              )}
            </div>
          </div>

          <Tabs defaultValue="preview" className="w-full">
            <TabsList>
              <TabsTrigger value="preview" className="gap-2">
                <Eye className="h-4 w-4" />
                Preview
              </TabsTrigger>
              <TabsTrigger value="code" className="gap-2">
                <Code className="h-4 w-4" />
                Code
              </TabsTrigger>
            </TabsList>

            <TabsContent value="preview" className="mt-4">
              <Card className="overflow-hidden">
                <CardContent className="p-0">
                  <div className="bg-muted/30 min-h-[300px]">
                    {variants[activeVariant].preview}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="code" className="mt-4">
              <CodeBlock
                code={
                  framework === 'react'
                    ? variants[activeVariant].reactCode
                    : framework === 'vue'
                      ? variants[activeVariant].vueCode
                      : variants[activeVariant].svelteCode || '<!-- Svelte block example coming soon. -->'
                }
                language={framework === 'react' ? 'tsx' : framework === 'vue' ? 'vue' : 'svelte'}
              />
            </TabsContent>
          </Tabs>
        </div>

        {/* All Variants Quick Reference */}
        <section className="space-y-4">
          <h2 className="text-2xl font-bold uppercase">All Variants</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {variants.map((variant, index) => (
              <Card
                key={variant.name}
                className={`cursor-pointer transition hover:shadow-[6px_6px_0px_hsl(var(--shadow-color))] hover:translate-x-[-3px] hover:translate-y-[-3px] ${
                  activeVariant === index ? 'border-primary shadow-[4px_4px_0px_hsl(var(--primary))]' : ''
                }`}
                onClick={() => setActiveVariant(index)}
              >
                <CardHeader className="pb-2">
                  <CardTitle className="text-base uppercase">{variant.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {variant.description || `${variant.name} variant of ${name}`}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Usage Instructions */}
        <section className="space-y-4">
          <h2 className="text-2xl font-bold uppercase">Usage</h2>
          <div className="space-y-4">
            <p className="text-muted-foreground">
              Import the block from the blocks directory:
            </p>
            <CodeBlock
              code={
                framework === 'react'
                  ? `import { ${name.replace(/\s+/g, '')} } from '@/components/blocks/${category}'

// Use the ${variants[0].name} variant
<${name.replace(/\s+/g, '')}.${variants[0].name} {...props} />`
                  : framework === 'vue'
                    ? `<script setup lang="ts">
import { ${name.replace(/\s+/g, '')} } from '@/components/blocks/${category}'
</script>

<template>
  <${name.replace(/\s+/g, '')} variant="${variants[0].name.toLowerCase()}" v-bind="props" />
</template>`
                    : `<!-- Svelte block import examples are coming soon. -->`
              }
              language={framework === 'react' ? 'tsx' : framework === 'vue' ? 'vue' : 'svelte'}
            />
          </div>
        </section>
      </div>
    </>
  )
}

export default BlockDoc
